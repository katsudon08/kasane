/*
 * 「ロボットの試験場」のホームの試作（UI設計の先行作業。仕様書の見た目とは別）
 * 「状態」で、一つもクリアしていない・問題の途中・全部クリアした直後・自分の迷路があるときを切り替える。サーバーは要らない
 * 自分の迷路は、チュートリアルの迷路に児童が付けたような名前を付けて仮に並べる
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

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

const SKIPS = ["closed", "ask", "choose", "chooseOffline"] as const satisfies readonly SkipStep[];

type Args = {
	state: (typeof STATES)[number];
	skip: (typeof SKIPS)[number];
	kasane: boolean;
	name: string;
};

function Home({ state, skip, kasane, name }: Args) {
	return (
		<HomeLab
			signature={kasane}
			name={name}
			clearedCount={clearedCountOf(state)}
			mazes={state === "withMazes" ? MAZES : []}
			loadFailed={state === "loadFailed"}
			// 全部クリアした後は、問題を飛ばすを選んでもHomeLabが閉じたままにする
			initialSkip={skip}
			// 段階を変えたら、選んだ問題を最初に戻す
			key={`${state}-${skip}`}
		/>
	);
}

const meta = {
	title: "lab/ホーム画面",
	component: Home,
	args: { state: "midway", skip: "closed", kasane: true, name: "たろう" },
	argTypes: {
		kasane: { name: "KASANEらしさ（ピクセルの角・重ね・ピクセルの数字）", control: "boolean" },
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
		name: { name: "名前" },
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
// 全部クリアしていると飛ばす先がないので、問題を飛ばすのボタンも板も札も出ない
export const SkipOfflineAllCleared: StoryObj<typeof meta> = {
	args: { state: "justCleared", skip: "chooseOffline" },
};
