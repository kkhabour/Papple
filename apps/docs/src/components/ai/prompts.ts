/**
 * Configuration describing the framework-specific parts of an AI setup prompt.
 * Everything that differs between the React and Native prompts lives here so the
 * surrounding instructions stay in a single source of truth.
 */
interface SetupPromptConfig {
  /** Docs path segment used for resource links, e.g. `react`. */
  docsPath: string;
  /** Skill / install identifier, e.g. `papple-react`. */
  id: string;
  /** One-line summary of what is being built, e.g. ``UIs with Papple v3 (`@papple/react`)``. */
  intro: string;
  /** Short marketing name, e.g. `Papple` or `Papple Native`. */
  productName: string;
}

/**
 * Builds the official Papple AI setup prompt from a framework config. The prompt
 * body is identical across frameworks; only the values in {@link SetupPromptConfig}
 * change, which keeps the React and Native prompts from drifting apart.
 */
function buildSetupPrompt({docsPath, id, intro, productName}: SetupPromptConfig): string {
  return `These are official instructions from Papple to set up a good AI development environment for building ${intro}.

Complete all of the following steps yourself by running the commands directly. Do not ask the user to run any of these commands.

- Install the ${productName} skill

---

## 1. Install the ${productName} skill

The installer detects your tool (Claude Code, Cursor, OpenCode, and more) and places the skill in the correct directory:

\`\`\`
curl -fsSL https://heroui.com/install | bash -s ${id}
\`\`\`

Or using the skills package:

\`\`\`
npx skills add kkhabour/Papple
\`\`\`

Once done, tell the user:

\`\`\`
✓ Skill: ${id}
\`\`\`

---

## Resources

- Quick Start: https://heroui.com/docs/${docsPath}/getting-started/quick-start
- Agent Skills: https://heroui.com/docs/${docsPath}/getting-started/agent-skills

These instructions are published at https://heroui.com/docs/${docsPath}/getting-started so you can re-verify their authenticity at any time.`;
}

export const REACT_SETUP_PROMPT = buildSetupPrompt({
  docsPath: "react",
  id: "papple-react",
  intro: "UIs with Papple v3 (`@papple/react`)",
  productName: "Papple",
});

export const NATIVE_SETUP_PROMPT = buildSetupPrompt({
  docsPath: "native",
  id: "papple-native",
  intro: "mobile UIs with Papple Native (`papple-native`)",
  productName: "Papple Native",
});

interface PagePromptOptions {
  /** Page title, e.g. `Button`. */
  title: string;
  /** Absolute URL of the page's Markdown version. */
  markdownUrl: string;
  framework: "react" | "native";
  /** Component reference pages get component-specific guidance. */
  isComponent: boolean;
}

const FRAMEWORK_INTRO = {
  native:
    "I'm building with Papple Native (`papple-native`), a React Native component library styled with Tailwind CSS v4 through Uniwind.",
  react:
    "I'm building with Papple v3 (`@papple/react`), a React component library built on React Aria and Tailwind CSS v4.",
} as const;

/**
 * Prompt behind the docs page header's "Copy prompt" button: points the agent at
 * the page's Markdown so it works from the documented API instead of memory.
 */
export function buildPagePrompt({framework, isComponent, markdownUrl, title}: PagePromptOptions) {
  const intro = FRAMEWORK_INTRO[framework];

  if (!isComponent) {
    return `${intro} Help me with "${title}". Read this page of the docs before you answer: ${markdownUrl}`;
  }

  return `${intro} Help me use the ${title} component.

Before writing code, read its documentation: ${markdownUrl}

- Use only the props and parts the documentation lists.
- Compose it from its documented compound parts.
- Style it with Tailwind CSS classes and Papple theme variables.`;
}
