/*
 * めいろを変える（仕様書README.mdの「めいろをつくる / 変える」の/mazes/$mazeId/edit）
 * 迷路はGET /me/mazesのキャッシュからmazeIdで探す（use-my-maze）。大きさは変えない
 */
import { Navigate } from "@tanstack/react-router";

import { pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { LabOfflineScreen } from "../../../shared/ui/lab";
import { MazeEditor } from "../../../widgets/maze-editor";
import { useMyMaze } from "../model/use-my-maze";

type Props = {
	// URLの$mazeIdの値
	mazeId: string;
};

export function MazeEditPage({ mazeId }: Props) {
	const access = useMyMaze(mazeId);
	const mode = useStudentMode();

	if (access.kind === "home") return <Navigate {...pathsOf(mode).home()} replace />;
	if (access.kind === "hidden") return null;
	if (access.kind === "offline") return <LabOfflineScreen mode={mode} onRetry={access.retry} />;

	const { maze } = access;
	return (
		<MazeEditor
			target={{ kind: "edit", mazeId: maze.mazeId }}
			initialName={maze.name}
			initialMaze={maze.data}
		/>
	);
}
