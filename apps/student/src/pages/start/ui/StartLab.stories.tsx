/*
 * 「ロボットの試験場」の入口の画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 画面は移らない。「パソコンで開いた」で、右上のダウンロードのボタンを出すかを切り替える
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { StartLab } from "./lab/StartLab";

const meta = {
	title: "lab/入口",
	component: StartLab,
	args: { desktop: true, choiceTone: "go", signature: true },
	argTypes: {
		signature: { name: "KASANEらしさ（ピクセルの角・ピクセルのアイコン）", control: "boolean" },
		desktop: { name: "パソコン（WindowsかMac）で開いた", control: "boolean" },
		choiceTone: {
			name: "二つのボタンの色",
			options: ["go", "plain"],
			control: {
				type: "inline-radio",
				labels: { go: "緑（進む）", plain: "白（副ボタンと同じ）" },
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof StartLab>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Tablet: Story = { args: { desktop: false } };
