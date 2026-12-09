import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration for Weiser's Obsidian Vault
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Weiser Notes",
    pageTitleSuffix: " · Weiser Notes",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "zh-CN",
    baseUrl: "weisertelysta.github.io/ObsedianVaultWeiser",
    ignorePatterns: ["private", "templates", ".obsidian", "**/*.epub"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        title: { name: "Cormorant Garamond", weights: [500, 600], includeItalic: false },
        header: { name: "Noto Serif SC", weights: [500, 600], includeItalic: false },
        body: { name: "Inter", weights: [400, 500, 600], includeItalic: true },
        code: { name: "JetBrains Mono", weights: [400, 500], includeItalic: false },
      },
      colors: {
        lightMode: {
          light: "#faf8f5",
          lightgray: "#e8e3dc",
          gray: "#a69e94",
          darkgray: "#453e38",
          dark: "#26211d",
          secondary: "#7d2c28",
          tertiary: "#9c6b4e",
          highlight: "rgba(125, 44, 40, 0.08)",
          textHighlight: "#f3e3b088",
        },
        darkMode: {
          light: "#171615",
          lightgray: "#332f2c",
          gray: "#766e66",
          darkgray: "#d6d0c8",
          dark: "#f0ebe4",
          secondary: "#d1827c",
          tertiary: "#b89074",
          highlight: "rgba(209, 130, 124, 0.14)",
          textHighlight: "#8a6d2088",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
