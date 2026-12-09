import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const ROOT = process.cwd()
const OUTPUT_DIR = path.join(ROOT, ".quartz-public")

const CONTENT_SECTIONS = [
  {
    dir: "01 Projects 项目",
    label: "项目",
    desc: "进行中的开发实践、环境配置、约稿整理与专题阅读。",
  },
  {
    dir: "02 Areas 长期领域",
    label: "长期领域",
    desc: "长期维护的个人观察与日常记录。",
  },
  {
    dir: "03 Resources 知识资源",
    label: "知识资源",
    desc: "历史学、语言学、社会学、文学、哲学、编程与养花等系统笔记。",
  },
  {
    dir: "04 Archive 归档",
    label: "归档",
    desc: "按年份归档的历史笔记与旧日草稿。",
  },
]

const ATTACHMENTS_SOURCE = path.join(ROOT, "00 System 系统", "01 Attachments")

const IGNORED_NAMES = new Set([".DS_Store", ".obsidian", ".git", ".stfolder", "node_modules"])
const IGNORED_EXTS = new Set([".epub", ".pdf", ".zip", ".rar", ".7z"])

function collectGitMtimes() {
  const mtimes = new Map()
  try {
    const out = execFileSync(
      "git",
      ["-c", "core.quotepath=false", "log", "--format=__COMMIT__%ct", "--name-only"],
      { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
    )
    let currentTs = null
    for (const rawLine of out.split("\n")) {
      const line = rawLine.trim()
      if (!line) continue
      if (line.startsWith("__COMMIT__")) {
        const parsed = Number(line.slice("__COMMIT__".length))
        currentTs = Number.isFinite(parsed) ? parsed : null
      } else if (currentTs !== null && !mtimes.has(line)) {
        mtimes.set(line, currentTs)
      }
    }
  } catch {
    // Fallback silently to filesystem timestamps when git history is unavailable
  }
  return mtimes
}

function copyDirectoryFiltered(srcDir, destDir, relPrefix, gitMtimes, stats) {
  if (!fs.existsSync(srcDir)) return 0
  const entries = fs.readdirSync(srcDir, { withFileTypes: true })
  let copiedMd = 0

  for (const entry of entries) {
    if (IGNORED_NAMES.has(entry.name) || entry.name.startsWith(".")) continue
    const srcPath = path.join(srcDir, entry.name)
    const destPath = path.join(destDir, entry.name)
    const relPosix = relPrefix ? `${relPrefix}/${entry.name}` : entry.name

    if (entry.isDirectory()) {
      copiedMd += copyDirectoryFiltered(srcPath, destPath, relPosix, gitMtimes, stats)
      continue
    }

    if (!entry.isFile()) continue
    const ext = path.extname(entry.name).toLowerCase()
    if (IGNORED_EXTS.has(ext)) continue

    fs.mkdirSync(destDir, { recursive: true })
    fs.copyFileSync(srcPath, destPath)

    const gitTs = gitMtimes.get(relPosix)
    if (gitTs) {
      const dt = new Date(gitTs * 1000)
      fs.utimesSync(destPath, dt, dt)
    } else {
      const st = fs.statSync(srcPath)
      fs.utimesSync(destPath, st.atime, st.mtime)
    }

    if (ext === ".md") {
      copiedMd += 1
      stats.mdCount += 1
    } else {
      stats.assetCount += 1
    }
  }

  return copiedMd
}

function copyAttachments(srcDir, destDir, stats) {
  if (!fs.existsSync(srcDir)) return
  const entries = fs.readdirSync(srcDir, { withFileTypes: true })
  for (const entry of entries) {
    if (IGNORED_NAMES.has(entry.name) || entry.name.startsWith(".")) continue
    const srcPath = path.join(srcDir, entry.name)
    const destPath = path.join(destDir, entry.name)
    if (entry.isDirectory()) {
      copyAttachments(srcPath, destPath, stats)
      continue
    }
    if (!entry.isFile()) continue
    const ext = path.extname(entry.name).toLowerCase()
    if (IGNORED_EXTS.has(ext) || ext === ".md") continue

    fs.mkdirSync(destDir, { recursive: true })
    fs.copyFileSync(srcPath, destPath)
    stats.assetCount += 1
  }
}

function buildIndexMarkdown(sectionCounts, totalNotes) {
  const sectionLines = sectionCounts
    .map((s) => `- **[[${s.dir}/|${s.dir}]]**（${s.count} 篇）— ${s.desc}`)
    .join("\n")

  return `---
title: Weiser Notes
---

这里是 Weiser 的公开 Obsidian 知识库，共收录 **${totalNotes}** 篇笔记，按 PARA 方法组织。可直接从左侧多级文件树展开任意目录，或使用顶部搜索与右侧关系图谱浏览。

## 知识库目录

${sectionLines}

## 常用索引（MOC）

- [[历史学-MOC]] · [[军事-MOC]]
- [[语言学-MOC]] · [[伟大的字母]]
- [[社会学-MOC]] · [[《文心》阅读笔记]]
- [[花卉养殖的知识-MOA]] · [[项目-MOA]]
- [[编程技能学习]] · [[AGENT搭建]]

---

返回主站：[Telysta](https://telysta.com/)
`
}

function main() {
  const extraArgs = process.argv.slice(2)
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "weiser-quartz-content-"))

  try {
    const gitMtimes = collectGitMtimes()
    const stats = { mdCount: 0, assetCount: 0 }
    const sectionCounts = []

    for (const section of CONTENT_SECTIONS) {
      const srcDir = path.join(ROOT, section.dir)
      const destDir = path.join(stagingDir, section.dir)
      const count = copyDirectoryFiltered(srcDir, destDir, section.dir, gitMtimes, stats)
      sectionCounts.push({ ...section, count })
    }

    copyAttachments(ATTACHMENTS_SOURCE, path.join(stagingDir, "attachments"), stats)

    const indexContent = buildIndexMarkdown(sectionCounts, stats.mdCount)
    fs.writeFileSync(path.join(stagingDir, "index.md"), indexContent, "utf8")

    console.log(
      `Prepared Quartz content: ${stats.mdCount} markdown notes + ${stats.assetCount} assets staged in ${stagingDir}`,
    )

    const result = spawnSync(
      process.execPath,
      [
        path.join(ROOT, "quartz", "bootstrap-cli.mjs"),
        "build",
        "-d",
        stagingDir,
        "-o",
        OUTPUT_DIR,
        ...extraArgs,
      ],
      { cwd: ROOT, stdio: "inherit" },
    )

    if (result.status !== 0) {
      process.exit(result.status ?? 1)
    }
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true })
  }
}

main()
