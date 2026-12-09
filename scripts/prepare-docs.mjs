import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VAULT_ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(VAULT_ROOT, '.vitepress-docs');
const VP_SRC_DIR = path.join(__dirname, 'vitepress');

const EXCLUDED_DIRS = new Set([
	'.git',
	'.github',
	'.obsidian',
	'.stfolder',
	'.vitepress-docs',
	'node_modules',
	'scripts',
	'00 System 系统',
]);

const SECTION_META = [
	{
		dirName: '03 Resources 知识资源',
		slug: 'resources',
		title: '知识资源',
		short: '知识资源',
		summary: '编程开发、历史考据、语言文字、社会学、哲学与日常专题知识沉淀。',
	},
	{
		dirName: '01 Projects 项目',
		slug: 'projects',
		title: '项目记录',
		short: '项目',
		summary: '正在推进的阅读计划、技术实验、装机配置与创作筹备记录。',
	},
	{
		dirName: '02 Areas 长期领域',
		slug: 'areas',
		title: '长期领域',
		short: '长期领域',
		summary: '持续记录的日常日记、个人观察与长期维护主题。',
	},
	{
		dirName: '04 Archive 归档',
		slug: 'archive',
		title: '历年归档',
		short: '归档',
		summary: '2024–2026 年过往课程笔记、编程实战项目与阶段性总结归档。',
	},
];

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif']);
const collator = new Intl.Collator('zh-Hans', { numeric: true, sensitivity: 'base' });

function sanitizeSegment(raw) {
	const cleaned = raw
		.normalize('NFKC')
		.replace(/[\s%&?#\[\](){}@`'"<>\\:*|+,;!~^$]+/g, '-')
		.replace(/\.+/g, '.')
		.replace(/^-+|-+$/g, '')
		.replace(/^\.+|\.+$/g, '');
	if (cleaned) return cleaned;
	return 'item-' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 8);
}

async function walk(dir, results = [], skipRootExclusions = true) {
	const entries = await fs.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		if (entry.name.startsWith('.stfolder') || entry.name === '.DS_Store') continue;
		const full = path.join(dir, entry.name);
		const rel = path.relative(VAULT_ROOT, full);
		if (entry.isDirectory()) {
			if (skipRootExclusions && (EXCLUDED_DIRS.has(entry.name) || entry.name.startsWith('.'))) continue;
			await walk(full, results, skipRootExclusions);
		} else if (entry.isFile()) {
			results.push({ full, rel, name: entry.name });
		}
	}
	return results;
}

async function collectAttachments() {
	const map = new Map();
	async function scan(dir) {
		const entries = await fs.readdir(dir, { withFileTypes: true });
		for (const entry of entries) {
			if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.vitepress-docs' || entry.name === '.obsidian') continue;
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				await scan(full);
			} else if (entry.isFile()) {
				const ext = path.extname(entry.name).toLowerCase();
				if (IMAGE_EXTS.has(ext)) {
					const rel = path.relative(VAULT_ROOT, full).replace(/\\/g, '/');
					const key = entry.name.toLowerCase();
					if (!map.has(key)) map.set(key, full);
					map.set(rel.toLowerCase(), full);
				}
			}
		}
	}
	await scan(VAULT_ROOT);
	return map;
}

function stripAndParseFrontmatter(raw) {
	const normalized = raw.replace(/\r\n/g, '\n');
	if (!normalized.startsWith('---\n')) return { body: normalized };
	const endIdx = normalized.indexOf('\n---\n', 4);
	if (endIdx === -1) return { body: normalized };
	// Strip Obsidian-specific YAML frontmatter (often contains unescaped colons, tags, or aliases that break VitePress)
	return { body: normalized.slice(endIdx + 5) };
}

function escapeVueInInline(text) {
	// Split by inline code spans `...` so code stays untouched
	const parts = text.split(/(`+[^`]*`+)/g);
	for (let i = 0; i < parts.length; i += 2) {
		let seg = parts[i];
		// Escape Mustache {{ }} outside code
		seg = seg.replace(/\{\{/g, '&#123;&#123;').replace(/\}\}/g, '&#125;&#125;');
		// Escape raw HTML/generic-looking tags like <T>, <int>, <script>, <div ...> outside code
		// Keep markdown autolinks <https://...> intact
		seg = seg.replace(/<(?!https?:\/\/)([A-Za-z/!?][^>\n]{0,120})>/g, '&lt;$1&gt;');
		parts[i] = seg;
	}
	return parts.join('');
}

function convertCallouts(lines) {
	const out = [];
	let inCallout = false;
	let inFence = false;
	let fenceChar = '';

	const typeMap = {
		note: 'info',
		info: 'info',
		abstract: 'info',
		summary: 'info',
		todo: 'info',
		tip: 'tip',
		hint: 'tip',
		success: 'tip',
		check: 'tip',
		done: 'tip',
		warning: 'warning',
		caution: 'warning',
		attention: 'warning',
		question: 'warning',
		faq: 'warning',
		danger: 'danger',
		error: 'danger',
		failure: 'danger',
		bug: 'danger',
		example: 'details',
		quote: 'info',
	};

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
		if (fenceMatch) {
			if (!inFence) {
				inFence = true;
				fenceChar = fenceMatch[1][0];
			} else if (fenceMatch[1][0] === fenceChar) {
				inFence = false;
				fenceChar = '';
			}
			out.push(line);
			continue;
		}
		if (inFence) {
			out.push(line);
			continue;
		}

		const calloutMatch = /^>\s*\[!([a-zA-Z0-9_-]+)\][+-]?\s*(.*)$/.exec(line);
		if (calloutMatch && !inCallout) {
			const kind = typeMap[calloutMatch[1].toLowerCase()] || 'info';
			const title = calloutMatch[2].trim();
			out.push(title ? `::: ${kind} ${title}` : `::: ${kind}`);
			inCallout = true;
			continue;
		}

		if (inCallout) {
			if (/^>\s?/.test(line)) {
				out.push(line.replace(/^>\s?/, ''));
				continue;
			} else {
				out.push(':::');
				out.push('');
				inCallout = false;
			}
		}

		out.push(line);
	}

	if (inCallout) out.push(':::');
	return out;
}

function transformMarkdown(raw, noteTitle, noteLookup, attachmentLookup, copiedAttachments) {
	const { body } = stripAndParseFrontmatter(raw);
	const lines = convertCallouts(body.split('\n'));
	const out = [];
	let inFence = false;
	let fenceChar = '';
	const firstContentLine = lines.find((l) => l.trim().length > 0) || '';
	const hasH1 = /^#\s+/.test(firstContentLine);

	const resolveAttachment = (target) => {
		const cleanTarget = target.split('|')[0].trim().replace(/\\/g, '/');
		const base = path.basename(cleanTarget).toLowerCase();
		const fullPath = attachmentLookup.get(cleanTarget.toLowerCase()) || attachmentLookup.get(base);
		if (!fullPath) return null;
		if (!copiedAttachments.has(fullPath)) {
			const ext = path.extname(fullPath).toLowerCase();
			const hash = crypto.createHash('sha1').update(fullPath).digest('hex').slice(0, 12);
			copiedAttachments.set(fullPath, `${hash}${ext}`);
		}
		return `/attachments/${copiedAttachments.get(fullPath)}`;
	};

	const resolveWikiLink = (inner) => {
		const [targetPart, aliasPart] = inner.split('|');
		const [pageRaw, headingRaw] = targetPart.split('#');
		const pageKey = pageRaw.trim();
		const label = (aliasPart || pageKey || headingRaw || '').trim();
		if (!pageKey) return label;
		const normalized = pageKey.replace(/\.md$/i, '').replace(/\\/g, '/').toLowerCase();
		const route = noteLookup.get(normalized) || noteLookup.get(path.basename(normalized));
		if (!route) return label;
		const encodedRoute = route
			.split('/')
			.map((seg) => encodeURIComponent(seg))
			.join('/');
		const hash = headingRaw ? `#${encodeURIComponent(headingRaw.trim().toLowerCase().replace(/\s+/g, '-'))}` : '';
		return `[${label}](${encodedRoute}${hash})`;
	};

	for (const line of lines) {
		const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
		if (fenceMatch) {
			if (!inFence) {
				inFence = true;
				fenceChar = fenceMatch[1][0];
			} else if (fenceMatch[1][0] === fenceChar) {
				inFence = false;
				fenceChar = '';
			}
			out.push(line);
			continue;
		}
		if (inFence) {
			out.push(line);
			continue;
		}

		// Process inline embeds ![[...]] and wikilinks [[...]] outside inline code spans
		const segments = line.split(/(`+[^`]*`+)/g);
		for (let i = 0; i < segments.length; i += 2) {
			let seg = segments[i];
			// Image embeds ![[file.png|width]]
			seg = seg.replace(/!\[\[([^\]]+)\]\]/g, (_, inner) => {
				const src = resolveAttachment(inner);
				if (src) {
					const alt = path.basename(inner.split('|')[0].trim(), path.extname(inner.split('|')[0].trim()));
					return `![${alt}](${src})`;
				}
				// Note transclusion fallback -> link
				return resolveWikiLink(inner);
			});
			// Standard markdown images pointing to attachments
			seg = seg.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (full, alt, href) => {
				if (/^https?:\/\//i.test(href) || href.startsWith('/attachments/')) return full;
				const decoded = (() => {
					try { return decodeURIComponent(href); } catch { return href; }
				})();
				const src = resolveAttachment(decoded);
				return src ? `![${alt}](${src})` : full;
			});
			// Wikilinks [[Note|Alias]]
			seg = seg.replace(/\[\[([^\]]+)\]\]/g, (_, inner) => resolveWikiLink(inner));
			segments[i] = escapeVueInInline(seg);
		}
		out.push(segments.join(''));
	}

	const header = hasH1 ? '' : `# ${noteTitle}\n\n`;
	const safeTitleYaml = JSON.stringify(noteTitle);
	return `---\ntitle: ${safeTitleYaml}\n---\n\n${header}${out.join('\n')}\n`;
}

function insertTreeNode(root, segments, item) {
	let current = root;
	for (const seg of segments) {
		let child = current.children.get(seg);
		if (!child) {
			child = { name: seg, children: new Map(), items: [] };
			current.children.set(seg, child);
		}
		current = child;
	}
	current.items.push(item);
}

function buildSidebarItems(node, depth = 0) {
	const items = [...node.items].sort((a, b) => {
		const aMoc = /(?:moc|moa|index|目录|总览)$/i.test(a.text) ? 0 : 1;
		const bMoc = /(?:moc|moa|index|目录|总览)$/i.test(b.text) ? 0 : 1;
		if (aMoc !== bMoc) return aMoc - bMoc;
		return collator.compare(a.text, b.text);
	});

	const groups = [...node.children.values()]
		.sort((a, b) => collator.compare(a.name, b.name))
		.map((child) => ({
			text: child.name,
			collapsed: depth >= 1,
			items: buildSidebarItems(child, depth + 1),
		}))
		.filter((group) => group.items.length > 0);

	return [...items, ...groups];
}

async function copyDir(src, dest) {
	await fs.mkdir(dest, { recursive: true });
	const entries = await fs.readdir(src, { withFileTypes: true });
	for (const entry of entries) {
		const s = path.join(src, entry.name);
		const d = path.join(dest, entry.name);
		if (entry.isDirectory()) await copyDir(s, d);
		else await fs.copyFile(s, d);
	}
}

async function main() {
	await fs.rm(OUT_ROOT, { recursive: true, force: true });
	await fs.mkdir(OUT_ROOT, { recursive: true });

	const allFiles = await walk(VAULT_ROOT);
	const mdFiles = allFiles.filter((f) => f.name.toLowerCase().endsWith('.md'));
	const attachmentLookup = await collectAttachments();

	const sectionByDir = new Map(SECTION_META.map((s) => [s.dirName, s]));
	const usedRoutes = new Set();
	const noteEntries = [];
	const noteLookup = new Map();

	for (const file of mdFiles) {
		const relUnix = file.rel.replace(/\\/g, '/');
		const parts = relUnix.split('/');
		const topDir = parts[0];
		const section = sectionByDir.get(topDir);
		if (!section) continue;

		const rawStem = path.basename(file.name, path.extname(file.name));
		const subDirs = parts.slice(1, -1);
		const safeSubDirs = subDirs.map(sanitizeSegment);
		let safeStem = sanitizeSegment(rawStem);
		if (safeStem.toLowerCase() === 'index') safeStem = 'note-index';

		let relOut = [section.slug, ...safeSubDirs, `${safeStem}.md`].join('/');
		let n = 2;
		while (usedRoutes.has(relOut.toLowerCase())) {
			relOut = [section.slug, ...safeSubDirs, `${safeStem}-${n}.md`].join('/');
			n++;
		}
		usedRoutes.add(relOut.toLowerCase());

		const route = '/' + relOut.replace(/\.md$/, '');
		const entry = {
			sourceFull: file.full,
			relUnix,
			section,
			subDirs,
			title: rawStem,
			relOut,
			route,
		};
		noteEntries.push(entry);

		const noExt = relUnix.replace(/\.md$/i, '').toLowerCase();
		noteLookup.set(noExt, route);
		if (!noteLookup.has(rawStem.toLowerCase())) {
			noteLookup.set(rawStem.toLowerCase(), route);
		}
	}

	const copiedAttachments = new Map();
	const sectionTrees = new Map(SECTION_META.map((s) => [s.slug, { name: s.title, children: new Map(), items: [] }]));
	const sectionCounts = new Map(SECTION_META.map((s) => [s.slug, 0]));

	for (const entry of noteEntries) {
		const raw = await fs.readFile(entry.sourceFull, 'utf8');
		const converted = transformMarkdown(raw, entry.title, noteLookup, attachmentLookup, copiedAttachments);
		const targetPath = path.join(OUT_ROOT, entry.relOut);
		await fs.mkdir(path.dirname(targetPath), { recursive: true });
		await fs.writeFile(targetPath, converted, 'utf8');

		insertTreeNode(sectionTrees.get(entry.section.slug), entry.subDirs, {
			text: entry.title,
			link: entry.route,
		});
		sectionCounts.set(entry.section.slug, (sectionCounts.get(entry.section.slug) || 0) + 1);
	}

	// Copy only referenced image attachments
	if (copiedAttachments.size > 0) {
		const attachOut = path.join(OUT_ROOT, 'public', 'attachments');
		await fs.mkdir(attachOut, { recursive: true });
		for (const [srcPath, safeFile] of copiedAttachments.entries()) {
			await fs.copyFile(srcPath, path.join(attachOut, safeFile));
		}
	}

	// Build sidebar & first-link map per section
	const sidebar = {};
	const sectionFirstLink = new Map();

	function findFirstLink(items) {
		for (const item of items) {
			if (item.link) return item.link;
			if (item.items?.length) {
				const found = findFirstLink(item.items);
				if (found) return found;
			}
		}
		return '/';
	}

	for (const section of SECTION_META) {
		const built = buildSidebarItems(sectionTrees.get(section.slug), 0);
		sidebar[`/${section.slug}/`] = [
			{
				text: section.title,
				items: built,
			},
		];
		sectionFirstLink.set(section.slug, findFirstLink(built));
	}

	const nav = [
		...SECTION_META.map((s) => ({
			text: s.short,
			link: sectionFirstLink.get(s.slug),
			activeMatch: `^/${s.slug}/`,
		})),
		{
			text: 'Telysta 主站',
			link: 'https://telysta.com/',
		},
	];

	// Copy VitePress config & theme
	await copyDir(VP_SRC_DIR, path.join(OUT_ROOT, '.vitepress'));
	await fs.writeFile(
		path.join(OUT_ROOT, '.vitepress', 'generated.json'),
		JSON.stringify({ nav, sidebar }, null, 2),
		'utf8',
	);

	// Generate Vue-docs-style homepage
	const totalNotes = noteEntries.length;
	const featuresYaml = SECTION_META.map((s) => {
		const count = sectionCounts.get(s.slug) || 0;
		const link = sectionFirstLink.get(s.slug);
		return [
			`  - title: ${JSON.stringify(`${s.title} · ${count} 篇`)}`,
			`    details: ${JSON.stringify(s.summary)}`,
			`    link: ${JSON.stringify(link)}`,
			`    linkText: "浏览目录"`,
		].join('\n');
	}).join('\n');

	const homeMd = `---
layout: home
title: Weiser 笔记馆
hero:
  name: Weiser Notes
  text: 个人知识库与读书笔记
  tagline: 收录 ${totalNotes} 篇公开 Obsidian 笔记，涵盖编程开发、历史考据、语言文字与日常记录。
  actions:
    - theme: brand
      text: 进入知识资源
      link: ${JSON.stringify(sectionFirstLink.get('resources'))}
    - theme: alt
      text: 返回 Telysta 主站
      link: https://telysta.com/
features:
${featuresYaml}
---
`;
	await fs.writeFile(path.join(OUT_ROOT, 'index.md'), homeMd, 'utf8');

	console.log(`Prepared ${totalNotes} notes and ${copiedAttachments.size} referenced attachments into .vitepress-docs/`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
