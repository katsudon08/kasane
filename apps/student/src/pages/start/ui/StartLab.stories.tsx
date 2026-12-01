/*
 * 「ロボットの試験場」の入口の画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 画面は移らない。「ヒーローエリア」で案を、「パソコンで開いた」で右上のダウンロードのボタンを出すかを切り替える
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { StartLab } from "./lab/StartLab";

const meta = {
	title: "lab/入口",
	component: StartLab,
	args: { hero: "dash", motion: true, desktop: true, choiceTone: "go", signature: true },
	argTypes: {
		hero: {
			name: "ヒーローエリア",
			options: ["dash", "steps", "maze", "stack", "facility"],
			control: {
				type: "inline-radio",
				labels: {
					dash: "ダッシュ",
					steps: "こま送り",
					maze: "めいろ",
					stack: "つみあげる",
					facility: "3Dの背景（前の案）",
				},
			},
		},
		motion: { name: "動かす（こま送りだけ）", control: "boolean" },
		signature: { name: "KASANEらしさ（ピクセルの角・ピクセルのアイコン）", control: "boolean" },
		desktop: { name: "パソコン（WindowsかMac）で開いた", control: "boolean" },
		choiceTone: {
			name: "二つのボタンの色",
			options: ["go", "plain"],
			control: {
				type: "inline-radio",
				labels: { go: "緑（進む）", plain: "白（副ボタンと同じ）" },
			},
		},
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof StartLab>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Dash: Story = {};

export const Steps: Story = { args: { hero: "steps" } };

export const StepsStill: Story = { args: { hero: "steps", motion: false } };

export const Maze: Story = { args: { hero: "maze" } };

export const Stack: Story = { args: { hero: "stack" } };

export const Facility: Story = { args: { hero: "facility" } };

export const Tablet: Story = { args: { desktop: false } };
