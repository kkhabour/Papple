import { PNG } from "pngjs";
import { AxeBuilder } from "@axe-core/playwright";
import { arm, finish } from "./motion.mjs";
import { contracts } from "./contracts.mjs";

export function partsFor(name, state) {
  if (name === "Drawer" && state === "activated") return ["dialog", "close"];
  if (name === "Tabs") return ["whole", "track", "selected"];
  if (["Switch", "Checkbox", "TextField"].includes(name))
    return ["whole", "control"];
  return ["whole"];
}

export async function session(browser, url, side, name, spec) {
  const { mobile, theme, reduced, viewport } = spec;
  const context = await browser.newContext({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: 1,
    locale: "en-US",
    timezoneId: "UTC",
    colorScheme: theme,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  const issues = [],
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => {
    if (!r.failure()?.errorText.includes("ABORTED")) errors.push(r.url());
  });
  page.setDefaultTimeout(4000);
  const subject = page.locator("#subject");
  const target = subject.getByRole(contracts[name].role).first();
  const toggle = ["Switch", "Checkbox"].includes(name);
  const press = toggle
    ? subject.locator("label").first()
    : name === "Tabs"
      ? subject.getByRole("tab").nth(1)
      : target;
  const dialog = page.getByRole("dialog");
  async function load(disabled = false) {
    await page.goto(
      url +
        "/" +
        side +
        ".html?" +
        new URLSearchParams({
          component: name,
          theme,
          disabled: disabled ? "1" : "0",
        }),
    );
    await subject.waitFor();
    await target.waitFor({ state: "attached" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (
        ![...document.fonts].some(
          (f) => f.family.includes("Inter") && f.status === "loaded",
        )
      )
        throw Error("Inter failed to load");
    });
    await page.waitForTimeout(120);
  }
  function check(value, msg) {
    if (!value) issues.push(msg);
  }
  async function act(state) {
    if (state === "rest" || state === "disabled")
      await load(state === "disabled");
    if (state === "hover") {
      await page.evaluate(() => document.activeElement?.blur());
      await page.waitForTimeout(360);
    }
    if (!["rest", "disabled"].includes(state)) await arm(page);
    switch (state) {
      case "focus":
        await page.keyboard.press("Tab");
        break;
      case "hover":
        await press.hover();
        break;
      case "press":
        await page.mouse.down();
        break;
      case "activated":
        if (mobile) await press.tap();
        else if (name === "Button") await page.mouse.up();
        else await press.click();
        if (name === "TextField") await page.keyboard.type("sam@example.com");
        break;
      case "keyboard":
        await page.keyboard.press(
          name === "Tabs"
            ? "ArrowLeft"
            : name === "Drawer"
              ? "Escape"
              : "Space",
        );
        break;
    }
    const monitor = state !== "rest" && state !== "disabled";
    await page.waitForTimeout(monitor ? 510 : 140);
    const motion = monitor ? await finish(page) : [];
    if (state === "disabled")
      check(await target.isDisabled(), "Disabled input was interactive");
    if (state === "focus" || state === "keyboard")
      check(
        await target.evaluate((e) => e === document.activeElement),
        "Keyboard focus missed the expected control",
      );
    if (toggle)
      check(
        (await target.isChecked()) === (state === "activated"),
        "Wrong checked state",
      );
    if (name === "Tabs") {
      const selected = subject.getByRole("tab", { selected: true });
      check(
        (await selected.count()) === 1,
        "Expected exactly one selected tab",
      );
      check(
        (await selected.first().innerText()).trim() ===
          (state === "activated" ? "Analytics" : "Overview"),
        "Wrong selected tab",
      );
      check(
        (await subject.getByRole("tabpanel").innerText()).trim() ===
          (state === "activated"
            ? "View your usage data."
            : "View your project overview."),
        "Wrong panel content",
      );
    }
    if (state === "activated") {
      if (name === "Button")
        check(
          (await subject.getAttribute("data-count")) === "1",
          "Button must fire exactly once",
        );
      if (name === "TextField")
        check(
          (await target.inputValue()) === "sam@example.com",
          "Incorrect field value",
        );
      if (name === "Drawer")
        check(
          await dialog.evaluate((e) => e.contains(document.activeElement)),
          "Drawer failed to receive focus",
        );
    }
    if (name === "Drawer" && state === "keyboard")
      check(!(await dialog.isVisible()), "Escape left drawer open");
    const boxes = await page.evaluate(
      ({ name, state }) => {
        const root = document.getElementById("subject");
        const ctx = document
          .createElement("canvas")
          .getContext("2d", { willReadFrequently: true });
        function rgba(css) {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          return (
            "#" +
            Array.from(ctx.getImageData(0, 0, 1, 1).data, (channel) =>
              channel.toString(16).padStart(2, "0"),
            ).join("")
          );
        }
        function box(e, typography = true) {
          if (!e) throw Error("Missing comparison target");
          const { x, y, width, height } = e.getBoundingClientRect();
          const {
            fontFamily,
            fontSize,
            fontWeight,
            lineHeight,
            color,
            backgroundColor,
          } = getComputedStyle(e);
          return {
            x,
            y,
            width,
            height,
            foreground: rgba(color),
            background: rgba(backgroundColor),
            ...(typography
              ? { fontFamily, fontSize, fontWeight, lineHeight }
              : {}),
          };
        }
        const find = (s) => root.querySelector(s);
        if (name === "Drawer" && state === "activated") {
          const pane = document.querySelector("dialog[open],[role=dialog]");
          const close = [...pane.querySelectorAll("button")].find(
            (b) => b.textContent.trim() === "Close",
          );
          return { dialog: box(pane, false), close: box(close) };
        }
        const boxes = { whole: box(root, false) };
        if (name === "Tabs") {
          boxes.track = box(find("[role=tablist]"), false);
          boxes.selected = box(find("[role=tab][aria-selected=true]"));
        } else if (["Switch", "Checkbox"].includes(name)) {
          boxes.whole = box(find("label"));
          // Compare the painted control, not a visually hidden form input.
          // The full viewport and the label stay independently verified.
          const painted = find(
            "[data-slot=" + name.toLowerCase() + "-control]",
          );
          boxes.control = box(painted ?? find("input"), false);
        } else if (name === "TextField") boxes.control = box(find("input"));
        else boxes.whole = box(find("button"));
        return boxes;
      },
      { name, state },
    );
    for (const [id, box] of Object.entries(boxes)) {
      check(
        box.x >= -0.5 &&
          box.y >= -0.5 &&
          box.x + box.width <= viewport.width + 0.5 &&
          box.y + box.height <= viewport.height + 0.5,
        id + " outside viewport",
      );
    }
    return { boxes, motion, issues: issues.splice(0) };
  }
  async function verify(state) {
    if (state === "disabled") {
      await page.keyboard.press("Tab");
      check(
        !(await target.evaluate((el) => el === document.activeElement)),
        "Disabled control received keyboard focus",
      );
    }
    if (name === "Button" && state === "activated" && !mobile) {
      await target.focus();
      await page.keyboard.press("Enter");
      check(
        (await subject.getAttribute("data-count")) === "2",
        "Enter should fire exactly once",
      );
      await page.keyboard.press("Space");
      check(
        (await subject.getAttribute("data-count")) === "3",
        "Enter and Space should each activate the button once",
      );
    }
    if (name === "Drawer" && state === "activated" && mobile) {
      await dialog.getByRole("button", { name: "Close", exact: true }).tap();
      await page.waitForTimeout(520);
      check(!(await dialog.isVisible()), "Close left mobile drawer open");
    }
    if (name === "TextField" && state === "activated") {
      await page.keyboard.press("Backspace");
      check(
        (await target.inputValue()) === "sam@example.co",
        "Backspace did not edit the field",
      );
    }
    return issues.splice(0);
  }
  async function shoot(clip) {
    return PNG.sync.read(
      await page.screenshot({
        clip,
        caret: "hide",
        animations: "allow",
        scale: "css",
        type: "png",
      }),
    );
  }
  async function axe() {
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    const findings = [];
    for (const v of audit.violations) {
      for (const node of v.nodes) {
        const selector = node.target.join(" > ");
        const data = node.any.find((c) => c.data?.contrastRatio != null)?.data;
        let target;
        if (
          data &&
          node.target.length === 1 &&
          typeof node.target[0] === "string"
        ) {
          const locator = page.locator(node.target[0]);
          if ((await locator.count()) === 1)
            target = await locator.evaluate((e) => {
              const r = e.getBoundingClientRect();
              return {
                role: e.getAttribute("role") || e.localName,
                text: e.textContent.trim(),
                box: [r.x, r.y, r.width, r.height],
              };
            });
        }
        const ratio = data
          ? " " +
            data.contrastRatio +
            ":1 (required " +
            data.expectedContrastRatio +
            ")"
          : "";
        findings.push({
          rule: v.id,
          impact: v.impact,
          selector,
          target,
          ratio: data?.contrastRatio,
          required: data?.expectedContrastRatio,
          foreground: data?.fgColor,
          background: data?.bgColor,
          fontSize: data?.fontSize,
          fontWeight: data?.fontWeight,
          message:
            "axe " +
            v.id +
            " (" +
            v.impact +
            ") · " +
            (target?.text || selector) +
            ratio,
        });
      }
    }
    return findings;
  }
  return { act, verify, shoot, axe, errors, close: () => context.close() };
}
