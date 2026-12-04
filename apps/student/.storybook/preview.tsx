import "@mantine/core/styles.css";
import "../src/app/styles/fonts.css";
// アプリと同じく、日本語の文を文節の切れ目で折り返す
import "../src/app/styles/text.css";
import { MantineProvider } from "@mantine/core";
import type { Preview } from "@storybook/react-vite";
import {
	RouterProvider,
	createMemoryHistory,
	createRootRoute,
	createRouter,
} from "@tanstack/react-router";

import { theme } from "../src/app/theme";

// 画面と同じ見た目の基準（文字の大きさ・ボタンの高さ・フォント）で描く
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
		(Story) => (
			<MantineProvider theme={theme}>
				<Story />
			</MantineProvider>
		),
	],
};

export default preview;
