/*
 * 「ロボットの試験場」の授業がおわりましたの画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * サーバーにはつながない。この画面には送るものがないので、失敗の場面はない
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { EndedLab } from "./lab/EndedLab";

const meta = {
	title: "lab/授業がおわりました",
	component: EndedLab,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof EndedLab>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ended: Story = {};
