/*
 * めいろをもらう（仕様書README.mdの「めいろをもらう（/mazes/import）」）
 * カメラで友だちの迷路のQRを読み取り、すぐにPOST /me/mazesで自分の迷路として保存して、しょうさい画面へ移る
 * - 確かめる画面は挟まない（間違えてもらった迷路は、しょうさい画面から消せる）
 * - 保存を送っている間は、次の読み取りを受け付けない（同じQRで2つできないようにする）
 * - 読み取れないときは保存せず、画面の下の札で3秒ほど理由を出す（モーダルにしない）
 * - チュートリアルを全部クリアするまでは、ホームへ移る（サーバーも403 mazeLockedで断る）
 * 見た目は「試験場」の画面（ImportView）。ここでは、カメラ・保存の送信・画面の移り方をつなぐ
 */
import { canCreateMaze } from "@kasane/core";
import type { Maze } from "@kasane/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { mazeQueries } from "../../../entities/maze";
import { meQueries } from "../../../entities/student";
import { decodeMazeQr } from "../../../features/share-maze";
import { StudentAccessLost } from "../../../shared/api";
import { networkModeOf, pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { QrScanner } from "../../../shared/ui/qr-scanner";
import { saveMaze } from "../../../widgets/maze-editor";
import type { ImportFailure } from "./ImportFailureText";
import { ImportView } from "./ImportView";

// 読み取れない理由を出しておく時間（モーダルにせず、しばらくしたら消す）
const FAILURE_DURATION_MS = 3000;

export function MazeImportPage() {
	const mode = useStudentMode();
	const me = useQuery(meQueries.me(mode));

	// 読み込み中・授業を続けられないとき（/joinか/endedへ移る）は何も出さない
	if (me.error instanceof StudentAccessLost) return null;
	if (me.data === undefined) {
		return me.isError ? (
			<ImportView mode={mode} failure="none" loadFailed onRetry={() => void me.refetch()} />
		) : null;
	}
	if (!canCreateMaze(me.data.clearedCount)) return <Navigate {...pathsOf(mode).home()} replace />;

	return <MazeScanner />;
}

function MazeScanner() {
	const [failure, setFailure] = useState<ImportFailure | null>(null);
	const [cameraUnavailable, setCameraUnavailable] = useState(false);

	// 読み取れない理由は、しばらくしたら消す。出し直したら時間を数え直す
	useEffect(() => {
		if (failure === null) return;
		const timer = setTimeout(() => setFailure(null), FAILURE_DURATION_MS);
		return () => clearTimeout(timer);
	}, [failure]);

	const mode = useStudentMode();
	const paths = pathsOf(mode);
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const save = useMutation({
		mutationFn: (content: { name: string; data: Maze }) => saveMaze(mode, { kind: "new" }, content),
		networkMode: networkModeOf(mode),
		onSuccess: async (result) => {
			if (!result.ok) {
				setFailure(result.reason);
				return;
			}
			/*
			 * しょうさい画面は一覧のキャッシュから迷路を探すので、取り直してから移る
			 * この画面は一覧を使っていないので、使われていないキャッシュも取り直す
			 */
			await queryClient.invalidateQueries({
				queryKey: mazeQueries.list(mode).queryKey,
				refetchType: "all",
			});
			// 戻ったときに、この画面ではなくホームへ戻るよう、履歴を置き換える
			await navigate({ ...paths.maze(result.mazeId), replace: true });
		},
		// 授業を続けられないとき（401・410）は/joinか/endedへ移る。それ以外の想定外はエラーバウンダリーで受け止める
		throwOnError: (error) => !(error instanceof StudentAccessLost),
	});

	const handleScan = (rawValue: string) => {
		// 保存を送っている間と、保存できて移る間は、次の読み取りを受け付けない
		if (save.isPending || save.data?.ok === true) return;

		const decoded = decodeMazeQr(rawValue);
		if (!decoded.ok) {
			setFailure(decoded.reason);
			return;
		}
		setFailure(null);
		save.mutate({ name: decoded.name, data: decoded.maze });
	};

	return (
		<ImportView
			mode={mode}
			// カメラが使えないときは読み取れないので、そちらを先に知らせる
			failure={cameraUnavailable ? "cameraUnavailable" : (failure ?? "none")}
			loadFailed={false}
			camera={<QrScanner onScan={handleScan} onError={() => setCameraUnavailable(true)} />}
		/>
	);
}
