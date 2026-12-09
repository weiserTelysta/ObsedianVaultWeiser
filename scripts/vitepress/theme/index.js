import { h } from 'vue';
import { VPTheme } from '@vue/theme';
import './custom.css';

export default {
	...VPTheme,
	Layout() {
		return h(VPTheme.Layout, null, {
			'navbar-title': () =>
				h('span', { class: 'weiser-brand' }, 'Weiser Notes'),
		});
	},
};
