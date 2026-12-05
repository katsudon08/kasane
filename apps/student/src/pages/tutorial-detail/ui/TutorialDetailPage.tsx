/*
 * もんだいのしょうさい（仕様書README.mdの「もんだいのしょうさい / じぶんのめいろのしょうさい」）
 * 番号が正しくない・まだ解けない問題（isTutorialUnlockedが偽）なら、ホームへ移る。チュートリアルは定数なので通信しない
 * 見た目は「試験場」の画面（DetailView）。迷路の3Dの下に、主ボタン「この迷路で遊ぶ」
 */
import { Navigate } from "@tanstack/react-router";

import { pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { OfflineScreen } from "../../../shared/ui/offline";
import { DetailView } from "../../../widgets/detail-screen";
import { useTutorial } from "../model/use-tutorial";

type Props = {
	// URLの$noの値
	noParam: string;
};

export function TutorialDetailPage({ noParam }: Props) {
	const access = useTutorial(noParam);
	const mode = useStudentMode();

	if (access.kind === "home") return <Navigate {...pathsOf(mode).home()} replace />;
	if (access.kind === "hidden") return null;
	if (access.kind === "offline") return <OfflineScreen mode={mode} onRetry={access.retry} />;

	const { tutorial } = access;
	return (
		<DetailView
			mode={mode}
			target={{ kind: "tutorial", no: tutorial.no, name: tutorial.name, maze: tutorial.maze }}
			overlay="none"
			deleteFailed={false}
			deleting={false}
		/>
	);
}
