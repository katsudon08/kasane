/*
 * じぶんのめいろのしょうさい（仕様書README.mdの「もんだいのしょうさい / じぶんのめいろのしょうさい」）
 * 迷路はGET /me/mazesのキャッシュからmazeIdで探す（use-my-maze）
 * QRコードで見せるは、板にQRを出す（サーバーは呼ばない）
 * 消すは確認を出してからDELETE /me/mazes/:mazeIdを呼び、ホームへ戻る（一覧は無効化して取り直す）
 * 見た目は「試験場」の画面（DetailView）。ここでは、迷路の読み込み・消す送信・板の開け閉めをつなぐ
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { mazeQueries } from "../../../entities/maze";
import { StudentAccessLost } from "../../../shared/api";
import { networkModeOf, pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { OfflineScreen } from "../../../shared/ui/offline";
import { DetailView } from "../../../widgets/detail-screen";
import type { DetailOverlay } from "../../../widgets/detail-screen";
import { deleteMaze } from "../api/delete-maze";
import { useMyMaze } from "../model/use-my-maze";

type Props = {
	// URLの$mazeIdの値
	mazeId: string;
};

export function MazeDetailPage({ mazeId }: Props) {
	const access = useMyMaze(mazeId);
	const [overlay, setOverlay] = useState<DetailOverlay>("none");

	const mode = useStudentMode();
	const paths = pathsOf(mode);
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const remove = useMutation({
		mutationFn: () => deleteMaze(mode, mazeId),
		networkMode: networkModeOf(mode),
		onSuccess: async (result) => {
			if (!result.ok) return;
			// 先にホームへ移ってから一覧を取り直す（この画面で、消えた迷路を探しに行かない）
			await navigate({ ...paths.home(), replace: true });
			await queryClient.invalidateQueries({ queryKey: mazeQueries.list(mode).queryKey });
		},
		// 授業を続けられないとき（401・410）は/joinか/endedへ移る。それ以外の想定外はエラーバウンダリーで受け止める
		throwOnError: (error) => !(error instanceof StudentAccessLost),
	});

	if (access.kind === "home") return <Navigate {...paths.home()} replace />;
	if (access.kind === "hidden") return null;
	if (access.kind === "offline") return <OfflineScreen mode={mode} onRetry={access.retry} />;

	const { maze } = access;
	return (
		<DetailView
			mode={mode}
			target={{ kind: "maze", mazeId: maze.mazeId, name: maze.name, maze: maze.data }}
			overlay={overlay}
			deleteFailed={remove.data?.ok === false}
			deleting={remove.isPending}
			onShowQr={() => setOverlay("qr")}
			onAskDelete={() => {
				// 前に送れなかったときの知らせを、開き直した確認に残さない
				remove.reset();
				setOverlay("delete");
			}}
			onDelete={() => remove.mutate()}
			onClose={() => setOverlay("none")}
		/>
	);
}
