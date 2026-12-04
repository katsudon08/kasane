/*
 * 「ロボットの試験場」のめいろをもらう画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * カメラとサーバーにはつながない。「失敗」で、画面の下の札を切り替える
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { ImportLabFailure } from "./lab/ImportLab";
import { ImportLab } from "./lab/ImportLab";

const FAILURES = [
	"none",
	"notMazeQr",
	"brokenMaze",
	"offline",
	"cameraUnavailable",
] as const satisfies readonly ImportLabFailure[];

type Args = { failure: (typeof FAILURES)[number]; loadFailed: boolean };

function Import({ failure, loadFailed }: Args) {
	return <ImportLab mode="lesson" failure={failure} loadFailed={loadFailed} />;
}

const meta = {
	title: "lab/めいろをもらう",
	component: Import,
	args: { failure: "none", loadFailed: false },
	argTypes: {
		failure: {
			name: "失敗（画面の下の札）",
			options: FAILURES,
			control: {
				type: "select",
				labels: {
					none: "なし",
					notMazeQr: "迷路のQRコードではない",
					brokenMaze: "QRコードの迷路が読みこめない",
					offline: "読み取った迷路を送れない（つながらない）",
					cameraUnavailable: "カメラが使えない",
				},
			},
		},
		loadFailed: { name: "読み込めない（つながらない）", control: "boolean" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Import>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Scan: Story = {};

export const NotMazeQr: Story = { args: { failure: "notMazeQr" } };

export const BrokenMaze: Story = { args: { failure: "brokenMaze" } };

export const SendOffline: Story = { args: { failure: "offline" } };

export const CameraUnavailable: Story = { args: { failure: "cameraUnavailable" } };

export const LoadFailed: Story = { args: { loadFailed: true } };
