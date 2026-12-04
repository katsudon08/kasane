/*
 * めいろをつくる / 作り変える（仕様書README.mdの「めいろをつくる / 変える」）
 * 編集中の迷路は端末のメモリだけに持ち、名前を決めて「できあがり」を押すまでサーバーへ送らない
 * 作っている途中で画面を離れようとしたら、やめる確認を出す（大きさを選ぶ間は、まだ何も作っていないので出さない）
 * 見た目は「試験場」の画面（EditorLab）。ここでは、段階・離れるときの確認・保存の送信をつなぐ
 */
import type { Maze } from "@kasane/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { mazeQueries } from "../../../entities/maze";
import { StudentAccessLost } from "../../../shared/api";
import { networkModeOf, pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { saveMaze } from "../api/save-maze";
import type { SaveTarget } from "../api/save-maze";
import type { EditorPhase } from "./lab/EditorLab";
import { EditorLab } from "./lab/EditorLab";

type Props = {
	target: SaveTarget;
	initialName: string;
	initialMaze: Maze;
};

export function MazeEditor({ target, initialName, initialMaze }: Props) {
	const mode = useStudentMode();
	// 新しく作るときは大きさを選ぶところから、作り変えるときは大きさを変えないので作るところから
	const [phase, setPhase] = useState<EditorPhase>(target.kind === "new" ? "size" : "edit");

	/*
	 * 保存した後の移動は、確認せずに通す
	 * 授業を続けられないとき（/joinと/endedへの移動）は、移る側がignoreBlockerで確認を飛ばす
	 */
	const saved = useRef(false);
	const blocker = useBlocker({
		shouldBlockFn: () => !saved.current && phase !== "size",
		// 再読み込みやタブを閉じるときは、ブラウザーの確認を出す（文言はブラウザーが決める）
		enableBeforeUnload: () => !saved.current && phase !== "size",
		withResolver: true,
	});

	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const save = useMutation({
		mutationFn: (content: { name: string; data: Maze }) => saveMaze(mode, target, content),
		networkMode: networkModeOf(mode),
		onSuccess: async (result) => {
			if (!result.ok) return;
			saved.current = true;
			// しょうさい画面は一覧のキャッシュから迷路を探すので、取り直してから移る
			await queryClient.invalidateQueries({ queryKey: mazeQueries.list(mode).queryKey });
			// 戻ったときに、作り終えたエディタではなくホームへ戻るよう、履歴を置き換える
			await navigate({ ...pathsOf(mode).maze(result.mazeId), replace: true });
		},
		// 授業を続けられないとき（401・410）は/joinか/endedへ移る。それ以外の想定外はエラーバウンダリーで受け止める
		throwOnError: (failure) => !(failure instanceof StudentAccessLost),
	});

	return (
		<EditorLab
			mode={mode}
			target={target}
			phase={phase}
			onPhaseChange={(next) => {
				// 名前を決める板を開き直したら、前に送れなかったときの知らせは消す
				if (next === "name") save.reset();
				setPhase(next);
			}}
			initialName={initialName}
			initialMaze={initialMaze}
			leaving={blocker.status === "blocked"}
			onLeave={() => blocker.proceed?.()}
			onStay={() => blocker.reset?.()}
			// 送っている間に押しても、もう一度は送らない
			onSave={(content) => {
				if (!save.isPending) save.mutate(content);
			}}
			saving={save.isPending}
			saveFailed={save.data?.ok === false}
		/>
	);
}
