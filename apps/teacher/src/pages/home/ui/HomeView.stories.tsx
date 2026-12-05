/*
 * 「管制室」の教師のホーム
 * サーバーにはつながない。「開いている授業」で一覧を、「読み込めなかった」「授業を始められなかった」で場面を切り替える
 */
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { HomeLesson } from "./HomeView";
import { HomeView } from "./HomeView";

type Roster = "one" | "several" | "justStarted" | "empty" | "loading";

type Args = {
	roster: Roster;
	loadFailed: boolean;
	startFailed: boolean;
};

// 授業は作成から5時間で終わるので、開いている授業はどれも同じ日の、5時間のうちに始めたもの
function lesson(id: string, time: string, studentCount: number): HomeLesson {
	return { lessonId: id, createdAt: new Date(`2026-11-30T${time}:00+09:00`), studentCount };
}

// 新しい順
const ROSTERS: Record<Roster, readonly HomeLesson[] | null> = {
	// 授業の途中で、ホームに戻ってきたとき
	one: [lesson("lesson-3", "10:40", 28)],
	// 午前の4コマを、それぞれ別の授業として始めたとき（終え忘れ）
	several: [
		lesson("lesson-4", "11:35", 31),
		lesson("lesson-3", "10:40", 28),
		lesson("lesson-2", "09:45", 29),
		lesson("lesson-1", "08:50", 30),
	],
	// 始めた直後で、まだ誰も参加していない授業がある
	justStarted: [lesson("lesson-4", "11:35", 0), lesson("lesson-3", "10:40", 28)],
	empty: [],
	loading: null,
};

function Home({ roster, loadFailed, startFailed }: Args) {
	return <HomeView lessons={ROSTERS[roster]} loadFailed={loadFailed} startFailed={startFailed} />;
}

const meta = {
	title: "pages/ホーム（管制室）",
	component: Home,
	args: {
		roster: "one",
		loadFailed: false,
		startFailed: false,
	},
	argTypes: {
		roster: {
			name: "開いている授業",
			options: ["one", "several", "justStarted", "empty", "loading"],
			control: {
				type: "select",
				labels: {
					one: "1件",
					several: "4件",
					justStarted: "始めた直後（0人）を含む",
					empty: "ない",
					loading: "まだ読み込んでいる",
				},
			},
		},
		loadFailed: { name: "開いている授業を読み込めなかった", control: "boolean" },
		startFailed: { name: "授業を始められなかった", control: "boolean" },
	},
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Home>;

export default meta;

type Story = StoryObj<typeof meta>;

export const One: Story = {};

export const Several: Story = { args: { roster: "several" } };

export const JustStarted: Story = { args: { roster: "justStarted" } };

export const Empty: Story = { args: { roster: "empty" } };

export const Loading: Story = { args: { roster: "loading" } };

export const LoadFailed: Story = { args: { loadFailed: true } };

export const StartFailed: Story = { args: { startFailed: true } };
