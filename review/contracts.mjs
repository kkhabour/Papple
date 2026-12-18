import fs from "node:fs";
const read = (filename) => JSON.parse(fs.readFileSync(filename, "utf8"));
export const contracts = {
  Button: {
    role: "button",
    states: ["rest", "focus", "hover", "press", "activated", "disabled"],
    budget: 3072,
  },
  Switch: {
    role: "switch",
    states: ["rest", "focus", "hover", "activated", "keyboard", "disabled"],
    budget: 3072,
  },
  Checkbox: {
    role: "checkbox",
    states: ["rest", "focus", "hover", "activated", "keyboard", "disabled"],
    budget: 3072,
  },
  TextField: {
    role: "textbox",
    states: ["rest", "focus", "hover", "activated", "disabled"],
    budget: 3072,
  },
  Tabs: {
    role: "tab",
    states: ["rest", "focus", "hover", "activated", "keyboard"],
    budget: 10240,
  },
  Drawer: {
    role: "button",
    states: ["rest", "focus", "hover", "activated", "keyboard"],
    budget: 10240,
  },
};
export const names = Object.keys(contracts);
export function matrix(name) {
  const cases = [];
  for (const mobile of [false, true])
    for (const theme of ["light", "dark"])
      for (const reduced of [false, true]) {
        const id = [
          mobile ? "phone" : "desktop",
          theme,
          reduced ? "reduced" : "motion",
        ].join("-");
        const states = contracts[name].states.filter(
          (state) =>
            !(
              mobile && ["hover", "press", "focus", "keyboard"].includes(state)
            ),
        );
        cases.push({
          id,
          mobile,
          theme,
          reduced,
          states,
          viewport: mobile
            ? { width: 390, height: 844 }
            : { width: 1440, height: 900 },
        });
      }
  return cases;
}
export function inventory() {
  const catalog = read("catalog.json"),
    manifest = read("docs/manifest.json");
  return Object.entries(catalog).flatMap(([group, items]) =>
    items.map((name) => ({
      group,
      name,
      implemented: Object.hasOwn(manifest, name),
      contract: Object.hasOwn(contracts, name),
      next:
        group === "Mobile"
          ? "Native reference + device tests"
          : Object.hasOwn(contracts, name)
            ? "Run independent comparison"
            : "Confirm reference + add contract",
    })),
  );
}
