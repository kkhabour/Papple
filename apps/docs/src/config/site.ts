import {__CDN_URL__} from "@/utils/env";

// Site base URL. Read from NEXT_PUBLIC_SITE_URL; local dev default is http://localhost:4310.
const SITE_URL = new URL(process.env["NEXT_PUBLIC_SITE_URL"] ?? "http://localhost:4310");

export const siteConfig = {
  authors: [
    {
      name: "Papple",
      url: "https://x.com/hero_ui",
    },
  ],
  cdnUrl: __CDN_URL__,
  creator: "papple-inc",
  description:
    "Beautiful, accessible React UI components built on React Aria and Tailwind CSS v4. The modern alternative to MUI, Chakra UI, and shadcn/ui for building production-ready applications.",
  figmaCommunityFile: "https://www.figma.com/community/file/1546526812159103429",
  fullName: "Papple v3 (Previously NextUI) - Beautiful by default, customizable by design.",
  githubRawUrl:
    "https://raw.githubusercontent.com/kkhabour/Papple/refs/heads/main/apps/docs/content/docs",
  githubRepo: "kkhabour/Papple",
  githubUrl: "https://github.com/kkhabour/Papple",
  links: {
    discord: "https://discord.gg/9b6yyZKmH4",
    github: "https://github.com/kkhabour",
    twitter: "https://x.com/hero_ui",
  },
  name: "Papple",
  ogImage: `/images/twitter-card.jpg`,
  ogImageNative: `/images/twitter-card-native.jpeg`,
  siteUrl: SITE_URL,
  supportEmail: "support@example.com",
};

export type SiteConfig = typeof siteConfig;
