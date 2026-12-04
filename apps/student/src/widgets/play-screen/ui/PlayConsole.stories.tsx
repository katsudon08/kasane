/*
 * 「ロボットの試験場」の操作盤としてのプレイ画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * チュートリアル5の迷路と、仮のカードの並びで描く。サーバーとカメラは要らない
 * 「状態」で、つくる・動かす・止めた・ゴール・失敗を切り替える。つくるの間は、カードを押すと差し込み位置が動く
 */
import type { Command, Program } from "@kasane/core";
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { FacilityScene, startLayer } from "../../../entities/maze";
import type { Cursor } from "../../../features/edit-program";
import type { Notice } from "../model/play-reducer";
import type { ConsoleControls, ConsoleResult } from "./console/PlayConsole";
import { PlayConsole } from "./console/PlayConsole";

import classes from "./console/PlayConsole.module.css";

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

// つくる・動かす・止めた・ゴール・失敗
const PHASES = ["build", "running", "paused", "goal", "failure"] as const;
type Phase = (typeof PHASES)[number];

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
	phase: Phase;
	tutorialNo: number;
	notice: (typeof NOTICES)[number];
};

function Console(args: Args) {
	// 状態を変えたら、差し込み位置と開閉を最初に戻す
	return <ConsoleScreen key={`${args.phase}-${args.tutorialNo}`} {...args} />;
}

/*
 * 差し込み位置・くりかえしの開閉・回数の板・全部消す確認は、押して切り替えられる
 * サーバーとカメラにはつながないので、「ロボットを動かす」などを押しても状態は変わらない
 */
function ConsoleScreen({ phase, tutorialNo, notice }: Args) {
	// くりかえしのすぐ後ろ（「くりかえし終わり」の下）に差し込み口を出す
	const [cursor, setCursor] = useState<Cursor>([2]);
	const [collapsed, setCollapsed] = useState<ReadonlySet<Command>>(new Set());
	const [timesPath, setTimesPath] = useState<number[] | null>(null);
	const [clearing, setClearing] = useState(false);
	const tutorial = TUTORIALS[tutorialNo - 1] ?? TUTORIALS[0];
	if (tutorial === undefined) return null;

	const toggle = (path: number[]) => {
		let command: Command | undefined = PROGRAM[path[0] ?? 0];
		for (const index of path.slice(1)) {
			command = command?.type === "repeat" ? command.body[index] : undefined;
		}
		if (command === undefined) return;
		const next = new Set(collapsed);
		if (!next.delete(command)) next.add(command);
		setCollapsed(next);
	};

	// 動かしている間は4まい目（くりかえしの中の「右に曲がる」）、失敗は7まい目（最後の「前に進む」）でぶつかったことにする
	const current =
		phase === "running" || phase === "paused"
			? { path: [1, 1], failed: false }
			: phase === "failure"
				? { path: [3], failed: true }
				: null;
	const controls: ConsoleControls =
		phase === "running" || phase === "paused"
			? { kind: "run", playback: phase === "paused" ? "paused" : "playing", atStart: false }
			: { kind: "build", hasCards: true, onClear: () => setClearing(true) };
	const result: ConsoleResult | null =
		phase === "goal"
			? {
					outcome: "goal",
					cardNumber: null,
					afterGoal: { kind: "nextTutorial", no: tutorial.no + 1 },
				}
			: phase === "failure"
				? { outcome: "bump", cardNumber: 7, afterGoal: { kind: "home" } }
				: null;

	return (
		<PlayConsole
			mode="lesson"
			title={{
				kind: "tutorial",
				no: tutorial.no,
				name: tutorial.name,
				maxCards: tutorial.maxCards,
			}}
			scene={<FacilityScene maze={tutorial.maze} holeStyle="pit" className={classes.scene} />}
			map={{ maze: tutorial.maze, layer: startLayer(tutorial.maze) }}
			program={PROGRAM}
			cursor={cursor}
			collapsed={collapsed}
			current={current}
			arrived={null}
			onCursor={setCursor}
			onToggle={toggle}
			onTimes={setTimesPath}
			controls={controls}
			result={result}
			notice={noticeOf(notice)}
			cameraUnavailable={false}
			times={timesPath === null ? null : { value: 2, onClose: () => setTimesPath(null) }}
			clearConfirm={
				clearing ? { onClear: () => setClearing(false), onCancel: () => setClearing(false) } : null
			}
		/>
	);
}

const meta = {
	title: "lab/プレイ画面（操作盤）",
	component: Console,
	args: { phase: "build", tutorialNo: 5, notice: "none" },
	argTypes: {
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
