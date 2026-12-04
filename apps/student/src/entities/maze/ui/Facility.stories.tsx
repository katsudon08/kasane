/*
 * 「ロボットの試験場」の見た目の迷路の3D（仕様書の「迷路の3D」の表とは別の見た目）
 * 「8種のマス」と同じ迷路を、試験場の見た目で描く。サーバーとDBは要らない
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

type Args = { startDirection: Direction };

function Facility({ startDirection }: Args) {
	const maze: Maze = { layers: LAYERS, startDirection };
	return <FacilityScene maze={maze} />;
}

const meta = {
	title: "entities/maze/ロボットの試験場",
	component: Facility,
	args: { startDirection: "east" },
	argTypes: {
		startDirection: { control: "inline-radio", options: ["north", "east", "south", "west"] },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Facility>;

export default meta;

export const TestFacility: StoryObj<typeof meta> = {};
