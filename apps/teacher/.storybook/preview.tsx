import "../src/app/styles/base.css";
// アプリと同じフォント（BIZ UDPGothic）で描く
import "../src/app/styles/fonts.css";
import type { Preview } from "@storybook/react-vite";
import {
	RouterProvider,
	createMemoryHistory,
	createRootRoute,
	createRouter,
} from "@tanstack/react-router";

const preview: Preview = {
	decorators: [
		/*
		 * 画面の中のリンク（TanStack RouterのLink）が描けるよう、ストーリーをルーターの中で描く
		 * ルートはストーリーを描く一つだけ。リンクを押しても移り先はない
		 * 引数を変えたときに描き直されるよう、描くたびにルーターを作り直す
		 */
		(Story) => {
			const router = createRouter({
				history: createMemoryHistory({ initialEntries: ["/"] }),
				routeTree: createRootRoute({ component: Story }),
			});
			return <RouterProvider router={router} />;
		},
	],
};

export default preview;
