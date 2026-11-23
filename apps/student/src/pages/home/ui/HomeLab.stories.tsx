/*
 * 「ロボットの試験場」のホームの試作（UI設計の先行作業。仕様書の見た目とは別）
 * 「状態」で、問題の途中・全部クリアした直後・自分の迷路があるときを切り替える。サーバーは要らない
 * 自分の迷路は、チュートリアルの迷路に児童が付けたような名前を付けて仮に並べる
 */
import { TUTORIALS } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { LabMaze } from "./lab/HomeLab";
import { HomeLab } from "./lab/HomeLab";

const STATES = ["midway", "justCleared", "withMazes"] as const;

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

type Args = { state: (typeof STATES)[number]; kasane: boolean; name: string };

function Home({ state, kasane, name }: Args) {
	return (
		<HomeLab
			signature={kasane}
			name={name}
			clearedCount={state === "midway" ? 3 : TUTORIALS.length}
			mazes={state === "withMazes" ? MAZES : []}
		/>
	);
}

const meta = {
	title: "lab/ホーム画面",
	component: Home,
	args: { state: "midway", kasane: true, name: "たろう" },
	argTypes: {
		kasane: { name: "KASANEらしさ（ピクセルの角・重ね・ピクセルの数字）", control: "boolean" },
		state: {
			name: "状態",
			options: STATES,
			control: {
				type: "inline-radio",
				labels: {
					midway: "問題の途中",
					justCleared: "全部クリアした直後",
					withMazes: "自分の迷路がある",
				},
			},
		},
		name: { name: "ニックネーム" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Home>;

export default meta;

export const Midway: StoryObj<typeof meta> = {};
export const JustCleared: StoryObj<typeof meta> = { args: { state: "justCleared" } };
export const WithMazes: StoryObj<typeof meta> = { args: { state: "withMazes" } };
