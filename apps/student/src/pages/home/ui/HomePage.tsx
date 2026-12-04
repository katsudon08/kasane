/*
 * ホーム（仕様書README.mdの「ホーム」）
 * 上部に名前、「問題」にチュートリアルのカードと「問題を飛ばす」、「自分の迷路」に自分が作った迷路を出す
 * チュートリアルはpackages/coreの定数なので通信せず、クリア数だけをGET /meから取る
 * 自分の迷路は、チュートリアルを全部クリアしてから取りに行く（canCreateMazeが真になってからGET /me/mazes）
 * 自由モードの違い（仕様書free-mode.mdの「画面ごとの違い」）
 * - クリア数と自分の迷路をlocalStorageから読み、名前は出さない
 * - 名前の代わりに入口へもどる「＜」を出す（デスクトップアプリには入口がないので出さない）
 * - 問題を飛ばすは、先生に確認する段を出さず、すぐに始める問題を選ぶ
 * - 「問題を飛ばす」の右に「問題をリセットする」を出す（クリア数が0のときは出さない）。自分の迷路は消さない
 * 見た目は「試験場」の画面（HomeLab）。ここでは、記録の読み書きと板の開け閉めをつなぐ
 */
import { canCreateMaze } from "@kasane/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { freeRecords } from "../../../entities/free-record";
import { mazeQueries } from "../../../entities/maze";
import { meQueries } from "../../../entities/student";
import { StudentAccessLost } from "../../../shared/api";
import { isDesktop } from "../../../shared/lib/desktop";
import { networkModeOf, useStudentMode } from "../../../shared/lib/student-mode";
import { skipTutorials } from "../api/skip-tutorials";
import type { SkipStep } from "./lab/HomeLab";
import { HomeLab } from "./lab/HomeLab";

export function HomePage() {
	const mode = useStudentMode();
	const queryClient = useQueryClient();
	const me = useQuery(meQueries.me(mode));
	const unlocked = me.data !== undefined && canCreateMaze(me.data.clearedCount);
	const mazes = useQuery({ ...mazeQueries.list(mode), enabled: unlocked });
	const [skipStep, setSkipStep] = useState<SkipStep>("closed");
	const [resetting, setResetting] = useState(false);

	const skip = useMutation({
		mutationFn: (to: number) => skipTutorials(mode, to),
		networkMode: networkModeOf(mode),
		onSuccess: async (result) => {
			if (!result.ok) return;
			// クリア数が変わったので取り直してから閉じる（問題の並びと自分の迷路が描き直される）
			await queryClient.invalidateQueries({ queryKey: meQueries.me(mode).queryKey });
			setSkipStep("closed");
		},
		// 授業を続けられないとき（401・410）は/joinか/endedへ移る。それ以外の想定外はエラーバウンダリーで受け止める
		throwOnError: (error) => !(error instanceof StudentAccessLost),
	});
	const reset = useMutation({
		mutationFn: freeRecords.resetTutorials,
		networkMode: networkModeOf("free"),
		onSuccess: async () => {
			// クリア数が変わったので取り直してから閉じる（問題の並びと自分の迷路が描き直される）
			await queryClient.invalidateQueries({ queryKey: meQueries.me("free").queryKey });
			setResetting(false);
		},
		// 書けないときは、うまく動かなかったときの受け止めに任せる
		throwOnError: true,
	});

	// 授業を続けられないとき（401・410）は、/joinか/endedへ移るので何も出さない
	if (me.error instanceof StudentAccessLost || mazes.error instanceof StudentAccessLost)
		return null;
	// 読み込み中は何も出さない（児童画面の動きを3か所に絞るため、回る印も出さない）
	if (me.isPending || (unlocked && mazes.isPending)) return null;

	const clearedCount = me.data?.clearedCount ?? 0;
	return (
		<HomeLab
			mode={mode}
			name={me.data?.name ?? null}
			backToStart={mode === "free" && !isDesktop()}
			clearedCount={clearedCount}
			mazes={mazes.data ?? []}
			loadFailed={me.isError || mazes.isError}
			onRetry={() => {
				void me.refetch();
				if (unlocked) void mazes.refetch();
			}}
			skip={{
				step: skipStep,
				pending: skip.isPending,
				failed: skip.data?.ok === false,
				onOpen: () => {
					// 前に送れなかったときの知らせを、開き直した板に残さない
					skip.reset();
					// 自由モードは先生に確認する段を出さず、すぐに始める問題を選ぶ（仕様書free-mode.mdの「問題を飛ばす」）
					setSkipStep(mode === "free" ? "choose" : "ask");
				},
				onConfirmed: () => setSkipStep("choose"),
				onClose: () => setSkipStep("closed"),
				// 選び直したら、前に送れなかったときの知らせは消す
				onSelect: () => skip.reset(),
				onSkip: (to) => {
					if (!skip.isPending) skip.mutate(to);
				},
			}}
			reset={
				mode === "free" && clearedCount > 0
					? {
							confirming: resetting,
							onOpen: () => setResetting(true),
							onConfirm: () => {
								if (!reset.isPending) reset.mutate();
							},
							onClose: () => setResetting(false),
						}
					: null
			}
		/>
	);
}
