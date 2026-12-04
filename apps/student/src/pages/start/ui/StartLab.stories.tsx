/*
 * 「ロボットの試験場」の入口の画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 「パソコンで開いた」で、右上のダウンロードのボタンを出すかを切り替える。ボタンを押しても画面は移らない
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { StartLab } from "./lab/StartLab";

type Args = { desktop: boolean };

function Start({ desktop }: Args) {
	return (
		<StartLab
			downloadUrl={
				desktop ? "https://github.com/katsudon08/kasane/releases/latest/download/KASANE.dmg" : null
			}
		/>
	);
}

const meta = {
	title: "lab/入口",
	component: Start,
	args: { desktop: true },
	argTypes: {
		desktop: { name: "パソコン（WindowsかMac）で開いた", control: "boolean" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Start>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Tablet: Story = { args: { desktop: false } };
