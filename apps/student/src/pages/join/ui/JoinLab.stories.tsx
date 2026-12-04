/*
 * 「ロボットの試験場」の授業に参加する画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * カメラとサーバーにはつながない。「段階」で、QRを読み取る・名前を入れるを切り替え、「失敗」で失敗の文言を出す
 * 名前は入れられるが、「この名前で始める」を押しても何もしない
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import type { JoinStep, NameFailure, ScanFailure } from "./lab/JoinLab";
import { JoinLab } from "./lab/JoinLab";

type Failure = Exclude<ScanFailure | NameFailure, "none"> | "none";

const FAILURES = [
	"none",
	"invalidLesson",
	"cameraUnavailable",
	"lessonEnded",
	"lessonFull",
	"offline",
] as const satisfies readonly Failure[];

type Args = { step: JoinStep; failure: Failure; name: string };

const SCAN_FAILURES: readonly Failure[] = ["invalidLesson", "cameraUnavailable"];

function Join({ step, failure, name }: Args) {
	// 失敗は、その段階で起きるものだけを出す
	const scanFailure: ScanFailure =
		failure === "invalidLesson" || failure === "cameraUnavailable" ? failure : "none";
	const nameFailure: NameFailure =
		failure === "lessonEnded" || failure === "lessonFull" || failure === "offline"
			? failure
			: "none";
	return (
		<JoinScreen
			// 状態を変えたら、入れた名前を最初に戻す
			key={`${step}-${failure}-${name}`}
			step={SCAN_FAILURES.includes(failure) ? "scan" : step}
			scanFailure={scanFailure}
			nameFailure={nameFailure}
			initialName={name}
		/>
	);
}

function JoinScreen({
	step,
	scanFailure,
	nameFailure,
	initialName,
}: {
	step: JoinStep;
	scanFailure: ScanFailure;
	nameFailure: NameFailure;
	initialName: string;
}) {
	const [name, setName] = useState(initialName);
	return (
		<JoinLab
			step={step}
			scanFailure={scanFailure}
			nameFailure={nameFailure}
			name={name}
			onNameChange={setName}
		/>
	);
}

const meta = {
	title: "lab/授業に参加する",
	component: Join,
	args: { step: "scan", failure: "none", name: "" },
	argTypes: {
		step: {
			name: "段階",
			options: ["scan", "name"],
			control: {
				type: "inline-radio",
				labels: { scan: "QRを読み取る", name: "名前を入れる" },
			},
		},
		failure: {
			name: "失敗",
			options: FAILURES,
			control: {
				type: "select",
				labels: {
					none: "なし",
					invalidLesson: "このQRコードでは参加できない（QRを読み取る）",
					cameraUnavailable: "カメラが使えない（QRを読み取る）",
					lessonEnded: "授業が終わっている（名前を入れる）",
					lessonFull: "これ以上参加できない（名前を入れる）",
					offline: "インターネットにつながっていない（名前を入れる）",
				},
			},
		},
		name: { name: "最初に入っている名前" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Join>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Scan: Story = {};

export const InvalidQr: Story = { args: { failure: "invalidLesson" } };

export const Name: Story = { args: { step: "name", name: "たろう" } };

export const EmptyName: Story = { args: { step: "name" } };

export const Offline: Story = { args: { step: "name", name: "たろう", failure: "offline" } };

export const CameraUnavailable: Story = { args: { failure: "cameraUnavailable" } };

export const LessonEnded: Story = {
	args: { step: "name", name: "たろう", failure: "lessonEnded" },
};

export const LessonFull: Story = { args: { step: "name", name: "たろう", failure: "lessonFull" } };
