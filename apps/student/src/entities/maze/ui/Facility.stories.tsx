/*
 * 「ロボットの試験場」の見た目の試作（UI設計の先行作業。仕様書の「迷路の3D」の表とは別の見た目）
 * 「8種のマス」と同じ迷路を、試験場の見た目で描く。サーバーとDBは要らない
 * 穴は、落とし穴とブラックホールを切り替えて比べる
 */
import type { Direction, Maze } from "@kasane/core";
import { FLOOR, GOAL, HOLE, KEY, START, TELEPORT_DOWN, TELEPORT_UP, WALL } from "@kasane/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { FacilityScene } from "./facility-3d/FacilityScene";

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
const HOLES = ["pit", "blackHole"] as const;

type Args = {
	hole: (typeof HOLES)[number];
	startDirection: Direction;
};

function Facility({ hole, startDirection }: Args) {
	const maze: Maze = { layers: LAYERS, startDirection };
	return <FacilityScene maze={maze} holeStyle={hole} />;
}

const meta = {
	title: "lab/ロボットの試験場",
	component: Facility,
	args: { hole: "pit", startDirection: "east" },
	argTypes: {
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
