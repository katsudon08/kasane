/*
 * 「ロボットの試験場」のめいろをつくる / 変える画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 編集は本物の処理を使うので、マスをタップして塗れる。サーバーには送らない
 * 「画面」で、新しく作る（5×5・1階・すべてゆか）と、変える（問題5の迷路・2階）を切り替える
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { createMaze } from "../../../features/edit-maze";
import type { EditError } from "../../../features/edit-maze";
import { EditorLab } from "./lab/EditorLab";

const ERRORS = [
	"none",
	"startCannotBeOverwritten",
	"noLayerAbove",
	"teleportTargetBlocked",
	"layerIsTeleportTarget",
] as const;

type Args = {
	kind: "new" | "edit";
	leaving: boolean;
	error: (typeof ERRORS)[number];
	kasane: boolean;
};

function Editor({ kind, leaving, error, kasane }: Args) {
	const maze = kind === "new" ? createMaze(5) : (TUTORIALS[4]?.maze ?? createMaze(5));
	const pinnedError: EditError | null = error === "none" ? null : error;
	return (
		<EditorLab
			// 状態を変えたら、最初の形に戻す
			key={`${kind}-${String(leaving)}-${error}`}
			kind={kind}
			initialName={kind === "new" ? "めいろ1" : "ぐるぐるめいろ"}
			initialMaze={maze}
			leaving={leaving}
			pinnedError={pinnedError}
			signature={kasane}
		/>
	);
}

const meta = {
	title: "lab/めいろをつくる",
	component: Editor,
	args: { kind: "new", leaving: false, error: "none", kasane: true },
	argTypes: {
		kasane: { name: "KASANEらしさ（ピクセルの角・重ね・ピクセルの字）", control: "boolean" },
		kind: {
			name: "画面",
			options: ["new", "edit"],
			control: {
				type: "inline-radio",
				labels: { new: "めいろをつくる", edit: "めいろを変える" },
			},
		},
		leaving: { name: "やめる確認を開く", control: "boolean" },
		error: {
			name: "置けない理由を出したままにする",
			options: ERRORS,
			control: {
				type: "select",
				labels: {
					none: "出さない",
					startCannotBeOverwritten: "スタートは動かせない",
					noLayerAbove: "上の階がない",
					teleportTargetBlocked: "テレポートの先がふさがっている",
					layerIsTeleportTarget: "テレポートの先の階は減らせない",
				},
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

export const New: Story = {};

export const Edit: Story = { args: { kind: "edit" } };

export const CannotPlace: Story = { args: { kind: "edit", error: "teleportTargetBlocked" } };

export const Leaving: Story = { args: { leaving: true } };
