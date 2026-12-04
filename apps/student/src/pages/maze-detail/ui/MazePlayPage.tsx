/*
 * じぶんのめいろのプレイ（仕様書README.mdの「プレイ」の/mazes/$mazeId/play）
 * 見出しはしょうさい画面と同じ迷路の名前。左の「もどる」の矢印で、しょうさいへ戻る
 * 自分の迷路には枚数の上限がない（domain.mdの「プログラムの正しさ」）
 */
import { Navigate } from "@tanstack/react-router";

import { pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { LabOfflineScreen } from "../../../shared/ui/lab";
import { PlayScreen } from "../../../widgets/play-screen";
import { useMyMaze } from "../model/use-my-maze";

type Props = {
	// URLの$mazeIdの値
	mazeId: string;
};

export function MazePlayPage({ mazeId }: Props) {
	const access = useMyMaze(mazeId);
	const mode = useStudentMode();

	if (access.kind === "home") return <Navigate {...pathsOf(mode).home()} replace />;
	if (access.kind === "hidden") return null;
	if (access.kind === "offline") return <LabOfflineScreen mode={mode} onRetry={access.retry} />;

	const { maze } = access;
	return (
		<PlayScreen maze={maze.data} title={{ kind: "maze", mazeId: maze.mazeId, name: maze.name }} />
	);
}
