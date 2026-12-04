/*
 * 「管制室」の進み具合の試作（UI設計の先行作業。仕様書の見た目とは別）
 * サーバーにはつながない。「参加している児童」で並びを、「重ねて出すもの」「注意の札」で場面を切り替える
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import type { StudentStatus } from "../../../entities/lesson";
import { ProgressLab } from "./lab/ProgressLab";

// 重ねて出すもの（授業を終える確認・終えられなかった）
type Overlay = "none" | "confirmClose" | "closeFailed";

type Roster = "class" | "few" | "longNames" | "empty" | "loading";

type Args = {
	roster: Roster;
	overlay: Overlay;
	disconnected: boolean;
	ended: boolean;
};

const LAST = TUTORIALS.length;

// 30人の授業の途中。多くはLv.3〜5にいて、Lv.1〜2に残っている児童と、全問クリアした児童が少しいる
const CLASS: readonly [string, number, StudentStatus["lastResult"]][] = [
	["たろう", 3, "failed"],
	["はなこ", 4, "notSent"],
	["ゆうと", 2, "notSent"],
	["さくら", 5, "failed"],
	["そうた", 3, "notSent"],
	["ひなた", LAST, "succeeded"],
	["はると", 0, "failed"],
	["めい", 4, "notSent"],
	["りく", 3, "failed"],
	["あおい", 4, "failed"],
	["けんた", 2, "failed"],
	["ゆい", 5, "notSent"],
	["そら", 3, "notSent"],
	["こはる", 6, "notSent"],
	["だいき", 1, "notSent"],
	["みお", 4, "notSent"],
	["れん", 3, "failed"],
	["ゆな", LAST, "notSent"],
	["かいと", 4, "notSent"],
	["ほのか", 3, "notSent"],
	["しょう", 2, "notSent"],
	["あかり", 4, "failed"],
	["たくみ", 5, "notSent"],
	["にこ", 3, "notSent"],
	["ゆうき", 4, "notSent"],
	["りん", 2, "failed"],
	["こうき", 3, "notSent"],
	["まお", 4, "notSent"],
	["はやと", 5, "failed"],
	["ちひろ", 3, "notSent"],
];

// 名前の長さの上限（20字）の児童。かなだけの名前と、折り返す所のない英数字だけの名前
const LONG_NAMES: readonly [string, number, StudentStatus["lastResult"]][] = [
	["ながいながいなまえのロボットはかせだよね", 3, "failed"],
	["RobotMaster2026Kaito", 4, "notSent"],
	["たろう", 2, "notSent"],
	["スーパーめいろクリエイターはなこ", LAST, "succeeded"],
	["ゆい", 5, "failed"],
];

function studentsOf(rows: readonly [string, number, StudentStatus["lastResult"]][]) {
	return rows.map(([name, clearedCount, lastResult], index) => ({
		studentId: `student-${index}`,
		name,
		clearedCount,
		lastResult,
	}));
}

const ROSTERS: Record<Roster, readonly StudentStatus[] | null> = {
	class: studentsOf(CLASS),
	few: studentsOf(CLASS.slice(0, 4)),
	longNames: studentsOf(LONG_NAMES),
	empty: [],
	loading: null,
};

function Progress({ roster, overlay, disconnected, ended }: Args) {
	// 場面を変えたら、開いておくものを最初に戻す
	return (
		<ProgressScreen
			key={`${overlay}-${roster}`}
			roster={roster}
			overlay={overlay}
			disconnected={disconnected}
			ended={ended}
		/>
	);
}

/*
 * 確認の板は押して開け閉めできるようにする。サーバーにはつながないので、確認の板の「授業を終える」を押すと、
 * いつも終えられなかったことにする
 */
function ProgressScreen({ roster, overlay: initialOverlay, disconnected, ended }: Args) {
	const [overlay, setOverlay] = useState(initialOverlay);
	return (
		<ProgressLab
			students={ROSTERS[roster]}
			disconnected={disconnected}
			ended={ended}
			confirmingClose={overlay !== "none"}
			closeFailed={overlay === "closeFailed"}
			onAskClose={() => setOverlay("confirmClose")}
			onClose={() => setOverlay("closeFailed")}
			onContinue={() => setOverlay("none")}
		/>
	);
}

const meta = {
	title: "lab/進み具合（管制室）",
	component: Progress,
	args: {
		roster: "class",
		overlay: "none",
		disconnected: false,
		ended: false,
	},
	argTypes: {
		roster: {
			name: "参加している児童",
			options: ["class", "few", "longNames", "empty", "loading"],
			control: {
				type: "select",
				labels: {
					class: "30人（授業の途中）",
					few: "4人",
					longNames: "長い名前（20字）",
					empty: "まだいない",
					loading: "まだ受け取っていない",
				},
			},
		},
		overlay: {
			name: "重ねて出すもの",
			options: ["none", "confirmClose", "closeFailed"],
			control: {
				type: "select",
				labels: {
					none: "なし",
					confirmClose: "授業を終える確認",
					closeFailed: "授業を終えられなかった",
				},
			},
		},
		disconnected: { name: "つながっていない（5秒以上）", control: "boolean" },
		ended: { name: "授業が終わっている", control: "boolean" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Progress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Class: Story = {};

export const Few: Story = { args: { roster: "few" } };

export const LongNames: Story = { args: { roster: "longNames" } };

export const Empty: Story = { args: { roster: "empty" } };

export const Loading: Story = { args: { roster: "loading" } };

export const ConfirmClose: Story = { args: { overlay: "confirmClose" } };

export const CloseFailed: Story = { args: { overlay: "closeFailed" } };

export const Disconnected: Story = { args: { disconnected: true } };

export const Ended: Story = { args: { ended: true } };
