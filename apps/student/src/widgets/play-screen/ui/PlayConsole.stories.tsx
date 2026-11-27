/*
 * 「ロボットの試験場」の操作盤としてのプレイ画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * チュートリアル5の迷路と、仮のカードの並びで描く。サーバーとカメラは要らない
 * 「状態」で、つくる・動かす・止めた・ゴール・失敗を切り替える。つくるの間は、カードを押すと差し込み位置が動く
 */
import type { Program } from "@kasane/core";
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { Notice } from "../model/play-reducer";
import type { ConsolePhase } from "./console/PlayConsole";
import { PlayConsole } from "./console/PlayConsole";

/*
 * 1 前、2 くりかえす［3 前、4 右］、5 くりかえし終わり、6 うめる、7 前
 * 番号は、くりかえし終わりも1枚と数える。問題5の上限（7まい）ちょうどにする
 */
const PROGRAM: Program = [
	{ type: "forward" },
	{ type: "repeat", times: 2, body: [{ type: "forward" }, { type: "right" }] },
	{ type: "fill" },
	{ type: "forward" },
];

const PHASES = ["build", "running", "paused", "goal", "failure"] as const;

// 知らせ（カードを入れられない・送れない）。画面の下の札で出す
const NOTICES = ["none", "offline", "endOutsideRepeat", "tooManyCards", "tooDeep"] as const;

function noticeOf(kind: (typeof NOTICES)[number]): Notice | null {
	switch (kind) {
		case "none":
			return null;
		case "offline":
			return { kind: "offline" };
		case "endOutsideRepeat":
			return { kind: "endOutsideRepeat" };
		case "tooManyCards":
			return { kind: "programError", error: { kind: "tooManyCards", limit: 7 } };
		case "tooDeep":
			return { kind: "programError", error: { kind: "tooDeep", limit: 3 } };
	}
}

type Args = {
	phase: ConsolePhase;
	tutorialNo: number;
	notice: (typeof NOTICES)[number];
	kasane: boolean;
};

function Console({ phase, tutorialNo, notice, kasane }: Args) {
	const tutorial = TUTORIALS[tutorialNo - 1] ?? TUTORIALS[0];
	if (tutorial === undefined) return null;
	// 動かしている間は4まい目（くりかえしの中の「右に曲がる」）、失敗は7まい目（最後の「前に進む」）でぶつかったことにする
	const current =
		phase === "running" || phase === "paused"
			? { path: [1, 1], failed: false }
			: phase === "failure"
				? { path: [3], failed: true }
				: null;

	return (
		<PlayConsole
			// 状態を変えたら、差し込み位置と開閉を最初に戻す
			key={phase}
			tutorial={tutorial}
			program={PROGRAM}
			// くりかえしのすぐ後ろ（「くりかえし終わり」の下）に差し込み口を出す
			initialCursor={[2]}
			phase={phase}
			current={current}
			outcome="bump"
			cardNumber={7}
			notice={noticeOf(notice)}
			signature={kasane}
		/>
	);
}

const meta = {
	title: "lab/プレイ画面（操作盤）",
	component: Console,
	args: { phase: "build", tutorialNo: 5, notice: "none", kasane: true },
	argTypes: {
		kasane: { name: "KASANEらしさ（ピクセルの角・重ね・ピクセルの数字）", control: "boolean" },
		phase: {
			name: "状態",
			options: PHASES,
			control: {
				type: "inline-radio",
				labels: {
					build: "つくる",
					running: "動かしている",
					paused: "止めた",
					goal: "ゴール",
					failure: "失敗",
				},
			},
		},
		tutorialNo: { name: "問題", control: { type: "range", min: 1, max: TUTORIALS.length } },
		notice: {
			name: "知らせ（画面の下の札）",
			options: NOTICES,
			control: {
				type: "select",
				labels: {
					none: "なし",
					offline: "インターネットにつながっていない",
					endOutsideRepeat: "くりかえし終わりを、くりかえすの外で読み取った",
					tooManyCards: "カードの枚数の上限",
					tooDeep: "くりかえすの入れ子の上限",
				},
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Console>;

export default meta;

export const Build: StoryObj<typeof meta> = {};
export const Running: StoryObj<typeof meta> = { args: { phase: "running" } };
export const Goal: StoryObj<typeof meta> = { args: { phase: "goal" } };
export const Failure: StoryObj<typeof meta> = { args: { phase: "failure" } };
export const CannotInsert: StoryObj<typeof meta> = { args: { notice: "tooManyCards" } };
export const SendOffline: StoryObj<typeof meta> = { args: { notice: "offline" } };
export const EndOutsideRepeat: StoryObj<typeof meta> = { args: { notice: "endOutsideRepeat" } };
export const TooDeep: StoryObj<typeof meta> = { args: { notice: "tooDeep" } };
