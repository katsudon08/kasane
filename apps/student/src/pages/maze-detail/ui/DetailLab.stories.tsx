/*
 * 「ロボットの試験場」のしょうさい画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 「画面」で、もんだいのしょうさいとじぶんのめいろのしょうさいを切り替える。サーバーは要らない
 * じぶんのめいろは、チュートリアルの迷路に児童が付けたような名前を付けて仮に描く
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { DetailOverlay, DetailTarget } from "./lab/DetailLab";
import { DetailLab } from "./lab/DetailLab";

const OVERLAYS = ["none", "qr", "delete"] as const;

type Args = {
	kind: DetailTarget["kind"];
	tutorialNo: number;
	mazeName: string;
	overlay: DetailOverlay;
	kasane: boolean;
};

function Detail({ kind, tutorialNo, mazeName, overlay, kasane }: Args) {
	const tutorial = TUTORIALS[tutorialNo - 1] ?? TUTORIALS[0];
	if (tutorial === undefined) return null;
	const target: DetailTarget =
		kind === "tutorial"
			? { kind, no: tutorial.no, name: tutorial.name, maze: tutorial.maze }
			: { kind, name: mazeName, maze: tutorial.maze };
	return (
		<DetailLab
			// 開いておくものを変えたら、最初の状態に戻す
			key={`${kind}-${overlay}`}
			target={target}
			initialOverlay={kind === "maze" ? overlay : "none"}
			signature={kasane}
		/>
	);
}

const meta = {
	title: "lab/しょうさい画面",
	component: Detail,
	args: {
		kind: "tutorial",
		tutorialNo: 5,
		mazeName: "ぐるぐるめいろ",
		overlay: "none",
		kasane: true,
	},
	argTypes: {
		kasane: { name: "KASANEらしさ（ピクセルの角・重ね・ピクセルの字）", control: "boolean" },
		kind: {
			name: "画面",
			options: ["tutorial", "maze"],
			control: {
				type: "inline-radio",
				labels: { tutorial: "もんだいのしょうさい", maze: "じぶんのめいろのしょうさい" },
			},
		},
		tutorialNo: {
			name: "迷路（問題の番号）",
			control: { type: "range", min: 1, max: TUTORIALS.length },
		},
		mazeName: { name: "迷路の名前（じぶんのめいろ）" },
		overlay: {
			name: "開いているもの（じぶんのめいろ）",
			options: OVERLAYS,
			control: {
				type: "inline-radio",
				labels: { none: "なし", qr: "QRコードで見せる", delete: "消す確認" },
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Detail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Tutorial: Story = {};

export const MyMaze: Story = { args: { kind: "maze" } };

export const ShowQr: Story = { args: { kind: "maze", overlay: "qr" } };

export const ConfirmDelete: Story = { args: { kind: "maze", overlay: "delete" } };
