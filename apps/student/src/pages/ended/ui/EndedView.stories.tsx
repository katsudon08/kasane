/*
 * 「ロボットの試験場」の授業がおわりましたの画面
 * サーバーにはつながない。この画面には送るものがないので、失敗の場面はない
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { EndedView } from "./EndedView";

const meta = {
	title: "pages/授業がおわりました",
	component: EndedView,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof EndedView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ended: Story = {};
