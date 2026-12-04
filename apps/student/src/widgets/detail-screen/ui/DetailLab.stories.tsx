/*
 * 「ロボットの試験場」のしょうさい画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 「画面」で、もんだいのしょうさいとじぶんのめいろのしょうさいを切り替える。サーバーは要らない
 * じぶんのめいろは、チュートリアルの迷路に児童が付けたような名前を付けて仮に描く
 * QRコード・消す確認は押して開け閉めできる。サーバーにはつながないので、消すを押しても何もしない
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { LabOfflineScreen } from "../../../shared/ui/lab";
import type { DetailOverlay, DetailTarget } from "./lab/DetailLab";
import { DetailLab } from "./lab/DetailLab";

// 最初に開いておくもの。deleteOfflineは、消す確認で「迷路を消す」を押したが、送れなかった後
const OVERLAYS = ["none", "qr", "delete", "deleteOffline"] as const;

type Args = {
	kind: DetailTarget["kind"];
	tutorialNo: number;
	mazeName: string;
	overlay: (typeof OVERLAYS)[number];
	loadFailed: boolean;
};

function Detail(args: Args) {
	if (args.loadFailed) return <LabOfflineScreen mode="lesson" />;
	// 開いておくものを変えたら、最初の状態に戻す
	return <DetailScreen key={`${args.kind}-${args.overlay}`} {...args} />;
}

function DetailScreen({ kind, tutorialNo, mazeName, overlay: initialOverlay }: Args) {
	const start = kind === "maze" ? initialOverlay : "none";
	const [overlay, setOverlay] = useState<DetailOverlay>(
		start === "deleteOffline" ? "delete" : start,
	);
	const tutorial = TUTORIALS[tutorialNo - 1] ?? TUTORIALS[0];
	if (tutorial === undefined) return null;
	const target: DetailTarget =
		kind === "tutorial"
			? { kind, no: tutorial.no, name: tutorial.name, maze: tutorial.maze }
			: { kind, mazeId: "maze-1", name: mazeName, maze: tutorial.maze };
	return (
		<DetailLab
			mode="lesson"
			target={target}
			overlay={overlay}
			deleteFailed={start === "deleteOffline"}
			deleting={false}
			onShowQr={() => setOverlay("qr")}
			onAskDelete={() => setOverlay("delete")}
			onClose={() => setOverlay("none")}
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
		loadFailed: false,
	},
	argTypes: {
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
		loadFailed: { name: "読み込めない（つながらない）", control: "boolean" },
		overlay: {
			name: "開いているもの（じぶんのめいろ）",
			options: OVERLAYS,
			control: {
				type: "inline-radio",
				labels: {
					none: "なし",
					qr: "QRコードで見せる",
					delete: "消す確認",
					deleteOffline: "消す確認で、送れなかった",
				},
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

export const LoadFailed: Story = { args: { loadFailed: true } };

export const DeleteOffline: Story = { args: { kind: "maze", overlay: "deleteOffline" } };
