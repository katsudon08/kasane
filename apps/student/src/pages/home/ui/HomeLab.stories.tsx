/*
 * 「ロボットの試験場」のホームの試作（UI設計の先行作業。仕様書の見た目とは別）
 * 「状態」で、一つもクリアしていない・問題の途中・全部クリアした直後・自分の迷路があるときを切り替える。サーバーは要らない
 * 自分の迷路は、チュートリアルの迷路に児童が付けたような名前を付けて仮に並べる
 * 「モード」で自由モードの違い（名前の代わりのもどる・問題をリセットする）を見る
 * 板（問題を飛ばす・問題をリセットするの確認）は押して開け閉めできる。サーバーにはつながないので、送っても何もしない
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import type { StudentMode } from "../../../shared/lib/student-mode";
import { skipTargets } from "../lib/skip-targets";
import type { LabMaze, SkipStep } from "./lab/HomeLab";
import { HomeLab } from "./lab/HomeLab";

const STATES = ["noneCleared", "midway", "justCleared", "withMazes", "loadFailed"] as const;

// 状態ごとのクリア数。問題の途中は3問、全部クリアした後は全部
function clearedCountOf(state: (typeof STATES)[number]): number {
	if (state === "noneCleared") return 0;
	if (state === "midway") return 3;
	return TUTORIALS.length;
}

// 長い名前を「…」で省略するのを見るため、長い名前も一つ入れる
const MAZE_NAMES = [
	"ぐるぐるめいろ",
	"かぎあつめ",
	"空中ルート",
	"ぜったいにクリアできないむずかしいめいろ",
	"ながいみち",
];

const MAZES: LabMaze[] = MAZE_NAMES.flatMap((name, index) => {
	const tutorial = TUTORIALS[(index + 2) % TUTORIALS.length];
	return tutorial === undefined ? [] : [{ mazeId: `maze-${index}`, name, data: tutorial.maze }];
});

// 問題を飛ばすの、最初に開いておく段階。chooseOfflineは、最初の問題を選んで送れなかった後
const SKIPS = ["closed", "ask", "choose", "chooseOffline"] as const;

type Args = {
	mode: StudentMode;
	desktop: boolean;
	state: (typeof STATES)[number];
	skip: (typeof SKIPS)[number];
	resetConfirm: boolean;
	name: string;
};

function Home(args: Args) {
	// 段階を変えたら、開いておく板と選んだ問題を最初に戻す
	const { mode, state, skip, resetConfirm } = args;
	return <HomeScreen key={`${mode}-${state}-${skip}-${String(resetConfirm)}`} {...args} />;
}

function HomeScreen({ mode, desktop, state, skip: initialSkip, resetConfirm, name }: Args) {
	const clearedCount = clearedCountOf(state);
	const [skip, setSkip] = useState<SkipStep>(
		initialSkip === "chooseOffline" ? "choose" : initialSkip,
	);
	const [skipFailed, setSkipFailed] = useState(initialSkip === "chooseOffline");
	const [resetting, setResetting] = useState(resetConfirm);
	return (
		<HomeLab
			mode={mode}
			name={mode === "free" ? null : name}
			backToStart={mode === "free" && !desktop}
			clearedCount={clearedCount}
			mazes={state === "withMazes" ? MAZES : []}
			loadFailed={state === "loadFailed"}
			skip={{
				step: skip,
				pending: false,
				failed: skipFailed,
				initialTo: initialSkip === "chooseOffline" ? (skipTargets(clearedCount)[0] ?? null) : null,
				// 自由モードは先生に確認する段を出さず、すぐに始める問題を選ぶ
				onOpen: () => setSkip(mode === "free" ? "choose" : "ask"),
				onConfirmed: () => setSkip("choose"),
				onClose: () => setSkip("closed"),
				onSelect: () => setSkipFailed(false),
			}}
			reset={
				mode === "free" && clearedCount > 0
					? {
							confirming: resetting,
							onOpen: () => setResetting(true),
							onClose: () => setResetting(false),
						}
					: null
			}
		/>
	);
}

const meta = {
	title: "lab/ホーム画面",
	component: Home,
	args: {
		mode: "lesson",
		desktop: false,
		state: "midway",
		skip: "closed",
		resetConfirm: false,
		name: "たろう",
	},
	argTypes: {
		mode: {
			name: "モード",
			options: ["lesson", "free"],
			control: { type: "inline-radio", labels: { lesson: "授業で使う", free: "自由モード" } },
		},
		desktop: { name: "デスクトップアプリ（自由モードのとき）", control: "boolean" },
		state: {
			name: "状態",
			options: STATES,
			control: {
				type: "inline-radio",
				labels: {
					noneCleared: "一つもクリアしていない",
					midway: "問題の途中",
					justCleared: "全部クリアした直後",
					withMazes: "自分の迷路がある",
					loadFailed: "読み込めない（つながらない）",
				},
			},
		},
		skip: {
			name: "問題を飛ばす（問題が残っているとき）",
			options: SKIPS,
			control: {
				type: "inline-radio",
				labels: {
					closed: "閉じている",
					ask: "先生に確認したか",
					choose: "始める問題を選ぶ",
					chooseOffline: "選んで、送れなかった",
				},
			},
		},
		resetConfirm: {
			name: "問題をリセットするの確認（自由モードで、1問以上クリアしているとき）",
			control: "boolean",
		},
		name: { name: "名前（授業で使うモードのとき）" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Home>;

export default meta;

export const Midway: StoryObj<typeof meta> = {};
export const JustCleared: StoryObj<typeof meta> = { args: { state: "justCleared" } };
export const WithMazes: StoryObj<typeof meta> = { args: { state: "withMazes" } };

export const LoadFailed: StoryObj<typeof meta> = { args: { state: "loadFailed" } };
export const SkipAsk: StoryObj<typeof meta> = { args: { skip: "ask" } };
export const SkipChoose: StoryObj<typeof meta> = { args: { skip: "choose" } };
// 一つもクリアしていないと、2問目から先と「全部の問題を飛ばす」が並ぶ
export const SkipChooseNoneCleared: StoryObj<typeof meta> = {
	args: { state: "noneCleared", skip: "choose" },
};
// 全部クリアしていると飛ばす先がないので、問題を飛ばすのボタンも板も出ない
export const SkipChooseAllCleared: StoryObj<typeof meta> = {
	args: { state: "justCleared", skip: "choose" },
};
export const SkipOffline: StoryObj<typeof meta> = { args: { skip: "chooseOffline" } };
// 一つもクリアしていないと、2問目から先と「全部の問題を飛ばす」が並ぶ
export const SkipOfflineNoneCleared: StoryObj<typeof meta> = {
	args: { state: "noneCleared", skip: "chooseOffline" },
};

// 自由モード: 名前の代わりに、入口へもどる「＜」。問題を飛ばすの右に、問題をリセットする
export const Free: StoryObj<typeof meta> = { args: { mode: "free" } };
export const FreeResetConfirm: StoryObj<typeof meta> = {
	args: { mode: "free", resetConfirm: true },
};
// デスクトップアプリには入口がないので、もどるを出さない
export const FreeDesktop: StoryObj<typeof meta> = { args: { mode: "free", desktop: true } };
// 一つもクリアしていないと、問題をリセットするは出さない
export const FreeNoneCleared: StoryObj<typeof meta> = {
	args: { mode: "free", state: "noneCleared" },
};
