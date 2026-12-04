/*
 * 終わった授業（他人の授業・存在しない授業も含む）を開いたときの表示（仕様書README.mdの「QRコードを見せる」「進み具合」）
 * 見た目は「管制室」の画面（LessonEndedView）。「ホームへ戻る」でホームへ移る
 */
import { useNavigate } from "@tanstack/react-router";

import { LessonEndedView } from "./LessonEndedView";

export function LessonEnded() {
	const navigate = useNavigate();
	return <LessonEndedView onHome={() => void navigate({ to: "/" })} />;
}
