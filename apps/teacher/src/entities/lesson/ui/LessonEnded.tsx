/*
 * 終わった授業（他人の授業・存在しない授業も含む）を開いたときの表示（仕様書README.mdの「QRコードを見せる」「進み具合」）
 * 見た目は「管制室」の画面（LessonEndedLab）。「ホームへ戻る」でホームへ移る
 */
import { useNavigate } from "@tanstack/react-router";

import { LessonEndedLab } from "./lab/LessonEndedLab";

export function LessonEnded() {
	const navigate = useNavigate();
	return <LessonEndedLab onHome={() => void navigate({ to: "/" })} />;
}
