/*
 * 「管制室」のQRコードを見せる画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * サーバーにはつながない。参加した児童の数・つながっているか・授業が終わっているかを、外から切り替える
 * 「参加が続く」では、児童が少しずつ参加して、表示器の数字が弾む様子を見る
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";

import type { Room } from "./lab/InviteLab";
import { InviteLab } from "./lab/InviteLab";

// 児童の画面の/joinに、授業のID（UUID）を付けたURL。QRのマスの細かさが本物と同じくらいになる長さ
const JOIN_URL = "https://student.example/join?lesson=3f8a2c1e-9b7d-4e6a-8c5f-1d2e3b4a5c6d";

type Args = {
	room: Room;
	studentCount: number;
	synced: boolean;
	disconnected: boolean;
	ended: boolean;
	joining: boolean;
};

// 児童が参加していく様子。数秒ごとに1〜3人ずつ増やす（30人まで）
function useJoining(enabled: boolean, initial: number): number {
	const [count, setCount] = useState(initial);
	useEffect(() => {
		if (!enabled) return;
		const timer = setInterval(() => {
			setCount((current) => Math.min(30, current + 1 + Math.floor(Math.random() * 3)));
		}, 1800);
		return () => clearInterval(timer);
	}, [enabled]);
	return enabled ? count : initial;
}

function Invite({ room, studentCount, synced, disconnected, ended, joining }: Args) {
	const count = useJoining(joining, studentCount);
	return (
		<InviteLab
			room={room}
			joinUrl={JOIN_URL}
			studentCount={synced ? count : null}
			disconnected={disconnected}
			ended={ended}
		/>
	);
}

const meta = {
	title: "lab/QRコードを見せる",
	component: Invite,
	args: {
		room: "navy",
		studentCount: 0,
		synced: true,
		disconnected: false,
		ended: false,
		joining: false,
	},
	argTypes: {
		room: {
			name: "部屋の地の色",
			options: ["navy", "light"],
			control: { type: "inline-radio", labels: { navy: "紺", light: "明るい" } },
		},
		studentCount: { name: "参加した児童", control: { type: "number", min: 0, max: 40 } },
		synced: { name: "参加した児童の数が届いている", control: "boolean" },
		disconnected: { name: "つながっていない", control: "boolean" },
		ended: { name: "授業が終わっている", control: "boolean" },
		joining: { name: "参加が続く（数秒ごとに増える）", control: "boolean" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Invite>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Joined: Story = { args: { studentCount: 24 } };

export const Joining: Story = { args: { joining: true } };

export const Syncing: Story = { args: { synced: false } };

export const Disconnected: Story = { args: { studentCount: 24, disconnected: true } };

export const Ended: Story = { args: { ended: true } };

export const LightRoom: Story = { args: { room: "light", studentCount: 24 } };
