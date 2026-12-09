import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfigWithTheme } from 'vitepress';
import baseConfig from '@vue/theme/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const generated = JSON.parse(fs.readFileSync(path.join(__dirname, 'generated.json'), 'utf8'));

export default defineConfigWithTheme({
	extends: baseConfig,
	lang: 'zh-CN',
	title: 'Weiser Notes',
	description: 'Weiser 的公开 Obsidian 知识库与读书笔记',
	base: '/ObsedianVaultWeiser/',
	cleanUrls: true,
	ignoreDeadLinks: true,
	head: [],
	themeConfig: {
		nav: generated.nav,
		sidebar: generated.sidebar,
		i18n: {
			toc: '本页目录',
			menu: '目录',
			returnToTop: '回到顶部',
			appearance: '外观',
			previous: '上一篇',
			next: '下一篇',
			pageNotFound: '页面未找到',
		},
		socialLinks: [
			{ icon: 'github', link: 'https://github.com/weiserTelysta/ObsedianVaultWeiser' },
		],
	},
});
