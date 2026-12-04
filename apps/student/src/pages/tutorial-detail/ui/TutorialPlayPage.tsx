/*
 * もんだいのプレイ（仕様書README.mdの「プレイ」の/tutorials/$no/play）
 * 見出しはしょうさい画面と同じ「Lv.{番号}」と名前。左の「もどる」の矢印で、しょうさいへ戻る
 * 遊んでよい問題かは、しょうさいと同じ決まりで確かめる
 */
import { Navigate } from "@tanstack/react-router";

import { pathsOf, useStudentMode } from "../../../shared/lib/student-mode";
import { LabOfflineScreen } from "../../../shared/ui/lab";
import { PlayScreen } from "../../../widgets/play-screen";
import { useTutorial } from "../model/use-tutorial";

type Props = {
	// URLの$noの値
	noParam: string;
};

export function TutorialPlayPage({ noParam }: Props) {
	const access = useTutorial(noParam);
	const mode = useStudentMode();

	if (access.kind === "home") return <Navigate {...pathsOf(mode).home()} replace />;
	if (access.kind === "hidden") return null;
	if (access.kind === "offline") return <LabOfflineScreen mode={mode} onRetry={access.retry} />;

	const { tutorial } = access;
	return (
		<PlayScreen
			maze={tutorial.maze}
			title={{
				kind: "tutorial",
				no: tutorial.no,
				name: tutorial.name,
				maxCards: tutorial.maxCards,
			}}
		/>
	);
}
