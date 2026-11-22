/*
 * 「ロボットの試験場」の見た目の試作（UI設計の先行作業。仕様書の「迷路の3D」の表とは別の見た目）
 * 「8種のマス」と同じ迷路を、試験場の見た目と今の見た目で切り替えて比べる。サーバーとDBは要らない
 * 穴は、落とし穴と今のブラックホールを切り替えて比べる
 */
import type { Direction, Maze } from "@kasane/core";
import { FLOOR, GOAL, HOLE, KEY, START, TELEPORT_DOWN, TELEPORT_UP, WALL } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { FacilityScene } from "./facility-3d/FacilityScene";
import { LazyMazeScene } from "./maze-3d/LazyMazeScene";

const F = FLOOR;
const W = WALL;

// 1階: スタート・床・壁・穴・鍵・上へテレポート、2階: 下へテレポート・鍵・穴・ゴール
const LAYERS: Maze["layers"] = [
	[
		[START, F, F, W, HOLE, F],
		[F, W, KEY, F, F, F],
		[F, HOLE, F, W, W, F],
		[F, F, F, TELEPORT_UP, F, F],
		[W, W, F, F, KEY, W],
		[F, F, F, W, F, F],
	],
	[
		[W, W, W, W, W, W],
		[W, F, F, F, F, W],
		[W, F, KEY, HOLE, F, W],
		[W, F, F, F, F, W],
		[W, F, TELEPORT_DOWN, W, GOAL, W],
		[W, W, W, W, W, W],
	],
];

// URLで切り替えられるよう、値は英字にして、画面には日本語の名前を出す
const LOOKS = ["facility", "current"] as const;
const HOLES = ["pit", "blackHole"] as const;

type Args = {
	look: (typeof LOOKS)[number];
	hole: (typeof HOLES)[number];
	startDirection: Direction;
};

function Facility({ look, hole, startDirection }: Args) {
	const maze: Maze = { layers: LAYERS, startDirection };
	return look === "facility" ? (
		<FacilityScene maze={maze} holeStyle={hole} />
	) : (
		<LazyMazeScene maze={maze} />
	);
}

const meta = {
	title: "lab/ロボットの試験場",
	component: Facility,
	args: { look: "facility", hole: "pit", startDirection: "east" },
	argTypes: {
		look: {
			name: "見た目",
			options: LOOKS,
			control: { type: "inline-radio", labels: { facility: "試験場", current: "今の見た目" } },
		},
		hole: {
			name: "穴",
			options: HOLES,
			control: { type: "inline-radio", labels: { pit: "落とし穴", blackHole: "ブラックホール" } },
		},
		startDirection: { control: "inline-radio", options: ["north", "east", "south", "west"] },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Facility>;

export default meta;

export const TestFacility: StoryObj<typeof meta> = {};
