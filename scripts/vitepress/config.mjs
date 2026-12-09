import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const generated = JSON.parse(fs.readFileSync(path.join(__dirname, 'generated.json'), 'utf8'));

export default defineConfig({
	lang: 'zh-CN',
	title: 'Weiser Notes',
	description: 'Weiser 的公开 Obsidian 知识库与读书笔记',
	base: '/ObsedianVaultWeiser/',
	cleanUrls: true,
	ignoreDeadLinks: true,
	lastUpdated: false,
	markdown: {
		lineNumbers: false,
	},
	themeConfig: {
		siteTitle: 'Weiser Notes',
		nav: generated.nav,
		sidebar: generated.sidebar,
		outline: {
			level: [2, 3],
			label: '本页目录',
		},
		search: {
			provider: 'local',
			options: {
				translations: {
					button: {
						buttonText: '搜索笔记',
						buttonAriaLabel: '搜索笔记',
					},
					modal: {
						noResultsText: '未找到相关笔记',
						resetButtonTitle: '清空查询',
						footer: {
							selectText: '选择',
							navigateText: '切换',
							closeText: '关闭',
						},
					},
				},
			},
		},
		docFooter: {
			prev: '上一篇',
			next: '下一篇',
		},
		darkModeSwitchLabel: '外观',
		lightModeSwitchTitle: '切换浅色模式',
		darkModeSwitchTitle: '切换深色模式',
		sidebarMenuLabel: '目录',
		returnToTopLabel: '回到顶部',
		socialLinks: [
			{ icon: 'github', link: 'https://github.com/weiserTelysta/ObsedianVaultWeiser' },
		],
		footer: {
			message: '由 Obsidian 笔记库自动构建发布 · 关联主站 <a href="https://telysta.com/">Telysta</a>',
			copyright: 'Weiser Notes',
		},
	},
});
