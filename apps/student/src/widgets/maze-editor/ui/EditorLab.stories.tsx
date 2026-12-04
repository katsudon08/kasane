/*
 * 「ロボットの試験場」のめいろをつくる / 変える画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 編集は本物の処理を使うので、マスをタップして塗れる。サーバーには送らない
 * 「画面」で、新しく作る（5×5・1階・すべてゆかから）と、変える（問題5の迷路・2階）を切り替える
 * 「段階」で、作る流れのどこから見るか（大きさを選ぶ・作っている間・名前を決める）を選ぶ
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { createMaze } from "../../../features/edit-maze";
import type { EditError } from "../../../features/edit-maze";
import type { EditorPhase } from "./lab/EditorLab";
import { EditorLab } from "./lab/EditorLab";

const PHASES = ["size", "edit", "name"] as const;

const ERRORS = [
	"none",
	"startCannotBeOverwritten",
	"noLayerAbove",
	"teleportTargetBlocked",
	"layerIsTeleportTarget",
] as const;

type Args = {
	kind: "new" | "edit";
	phase: EditorPhase;
	leaving: boolean;
	error: (typeof ERRORS)[number];
	saveFailed: boolean;
};

function Editor(args: Args) {
	const { kind, phase, leaving, error } = args;
	// 状態を変えたら、最初の形に戻す
	return <EditorScreen key={`${kind}-${phase}-${String(leaving)}-${error}`} {...args} />;
}

// 段階とやめる確認は押して切り替えられる。サーバーにはつながないので、「できあがり」を押しても何もしない
function EditorScreen({
	kind,
	phase: initialPhase,
	leaving: initialLeaving,
	error,
	saveFailed,
}: Args) {
	const maze = kind === "new" ? createMaze(5) : (TUTORIALS[4]?.maze ?? createMaze(5));
	const pinnedError: EditError | null = error === "none" ? null : error;
	// 変えるときは大きさを選ばないので、大きさの段階からは始めない
	const [phase, setPhase] = useState<EditorPhase>(
		kind === "edit" && initialPhase === "size" ? "edit" : initialPhase,
	);
	const [leaving, setLeaving] = useState(initialLeaving);
	return (
		<EditorLab
			mode="lesson"
			target={kind === "new" ? { kind: "new" } : { kind: "edit", mazeId: "maze-1" }}
			phase={phase}
			onPhaseChange={setPhase}
			initialName={kind === "new" ? "めいろ1" : "ぐるぐるめいろ"}
			initialMaze={maze}
			leaving={leaving}
			onStay={() => setLeaving(false)}
			pinnedError={pinnedError}
			saving={false}
			saveFailed={saveFailed}
		/>
	);
}

const meta = {
	title: "lab/めいろをつくる",
	component: Editor,
	args: {
		kind: "new",
		phase: "size",
		leaving: false,
		error: "none",
		saveFailed: false,
	},
	argTypes: {
		kind: {
			name: "画面",
			options: ["new", "edit"],
			control: {
				type: "inline-radio",
				labels: { new: "めいろをつくる", edit: "めいろをつくりかえる" },
			},
		},
		phase: {
			name: "段階",
			options: PHASES,
			control: {
				type: "inline-radio",
				labels: { size: "大きさを選ぶ", edit: "作っている間", name: "名前を決める" },
			},
		},
		leaving: { name: "やめる確認を開く", control: "boolean" },
		saveFailed: { name: "名前を決めて、送れなかった（名前を決める）", control: "boolean" },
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

export const ChooseSize: Story = {};

export const New: Story = { args: { phase: "edit" } };

export const Naming: Story = { args: { phase: "name" } };

export const SaveFailed: Story = { args: { phase: "name", saveFailed: true } };

export const Edit: Story = { args: { kind: "edit", phase: "edit" } };

export const CannotPlace: Story = {
	args: { kind: "edit", phase: "edit", error: "teleportTargetBlocked" },
};

export const Leaving: Story = { args: { phase: "edit", leaving: true } };
