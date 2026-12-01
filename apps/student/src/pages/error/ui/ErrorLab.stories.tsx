/*
 * 「ロボットの試験場」のうまく動かなかったの画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * サーバーにはつながない。試作では「もう一度開く」を押しても読み込み直さない（Storybookの画面ごと読み込み直してしまうので）
 * 「起きた画面」で、ホームにもどるを出すかを切り替える
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { ErrorLab } from "./lab/ErrorLab";

type Where = "beyondHome" | "home";

type Args = { where: Where; kasane: boolean };

function ErrorScreen({ where, kasane }: Args) {
	return <ErrorLab signature={kasane} canGoHome={where === "beyondHome"} />;
}

const meta = {
	title: "lab/うまく動かなかった",
	component: ErrorScreen,
	args: { where: "beyondHome", kasane: true },
	argTypes: {
		kasane: { name: "KASANEらしさ（ピクセルの角・重ね・ピクセルの字）", control: "boolean" },
		where: {
			name: "起きた画面",
			options: ["beyondHome", "home"],
			control: {
				type: "inline-radio",
				labels: {
					beyondHome: "ホームより先（しょうさい・プレイなど）",
					home: "ホーム・授業に参加する・授業がおわりました",
				},
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ErrorScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

// ホームより先の画面で起きた（ホームにもどるを出す）
export const Stopped: Story = {};

// ホームか、ホームより前の画面で起きた（もう一度開くだけ）
export const StoppedAtHome: Story = { args: { where: "home" } };
