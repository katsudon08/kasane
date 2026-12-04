/*
 * QRコードを見せる（仕様書README.mdの「教師の画面」のQRコードを見せる）
 * プロジェクターや大型テレビに映す前提で、授業QRを画面いっぱいに出す
 * サーバーと通信するのは教師用のSSEだけで、参加した児童の数を数える。QRの中身は画面側だけで作る
 * 見た目は「管制室」の画面（InviteLab）。ここでは、授業の知らせと画面の移り方をつなぐ
 */
import { useNavigate } from "@tanstack/react-router";

import { useLessonEvents } from "../../../entities/lesson";
import { env } from "../../../shared/config";
import { InviteEndedLab, InviteLab } from "./lab/InviteLab";

type Props = { lessonId: string };

export function LessonInvitePage({ lessonId }: Props) {
	const navigate = useNavigate();
	const { students, synced, ended, disconnectedLong } = useLessonEvents(lessonId);

	const joinUrl = new URL("/join", env.VITE_STUDENT_ORIGIN);
	joinUrl.searchParams.set("lesson", lessonId);

	return (
		<InviteLab
			joinUrl={joinUrl.href}
			// 全児童の状態が届く前は、まだいないのか分からないので、数を出さない
			studentCount={synced ? students.size : null}
			disconnected={disconnectedLong}
			ended={ended}
			onProgress={() => void navigate({ to: "/lessons/$lessonId", params: { lessonId } })}
			onHome={() => void navigate({ to: "/" })}
		/>
	);
}

// 授業のIDの形が正しくないとき（他人の授業・存在しない授業と同じく、終わった授業として扱う）
export function LessonInviteEnded() {
	const navigate = useNavigate();
	return <InviteEndedLab onHome={() => void navigate({ to: "/" })} />;
}
