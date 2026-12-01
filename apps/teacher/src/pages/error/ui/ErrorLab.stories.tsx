/*
 * 「管制室」のうまく動かなかった画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * サーバーにはつながない。「起きた画面」で、ホームへ戻るを出すかを切り替える
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { ErrorLab } from "./lab/ErrorLab";

const meta = {
	title: "lab/うまく動かなかった（管制室）",
	component: ErrorLab,
	args: {
		where: "lesson",
	},
	argTypes: {
		where: {
			name: "起きた画面",
			options: ["lesson", "home"],
			control: {
				type: "select",
				labels: {
					lesson: "授業の画面（QRコードを見せる・進み具合）",
					home: "ホーム",
				},
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ErrorLab>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InLesson: Story = {};

export const AtHome: Story = { args: { where: "home" } };
