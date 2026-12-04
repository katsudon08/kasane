/*
 * 進み具合（仕様書README.mdの「教師の画面」の進み具合）
 * 児童を参加順に並べる。開いたときに全児童の状態（snapshot）を受け取り、その後はSSEで変化のあった児童だけを受け取る
 * 見た目は「管制室」の画面（ProgressLab）。ここでは、授業の知らせ・授業を終える・画面の移り方をつなぐ
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { closeLesson, lessonQueries, useLessonEvents } from "../../../entities/lesson";
import { ProgressEndedLab, ProgressLab } from "./lab/ProgressLab";

type Props = { lessonId: string };

export function LessonProgressPage({ lessonId }: Props) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	// 開いたときに、もう終わっている授業かを確かめる
	const lesson = useQuery(lessonQueries.detail(lessonId));
	const { students, synced, ended, disconnectedLong } = useLessonEvents(lessonId);
	const [confirmingClose, setConfirmingClose] = useState(false);
	const close = useMutation({
		mutationFn: () => closeLesson(lessonId),
		onSuccess: async () => {
			queryClient.setQueryData(lessonQueries.detail(lessonId).queryKey, { ended: true });
			// ホームに戻った直後に、取り直しを待たずに終えた授業を一覧から消しておく
			queryClient.setQueryData(lessonQueries.open().queryKey, (lessons) =>
				lessons?.filter((lesson) => lesson.lessonId !== lessonId),
			);
			void queryClient.invalidateQueries({ queryKey: lessonQueries.open().queryKey });
			await navigate({ to: "/" });
		},
	});

	// 自分で授業を終えたときは、204より先にendedが届いても「この授業は終わっています」を出さずにホームへ戻る
	const closing = close.isPending || close.isSuccess;

	return (
		<ProgressLab
			students={synced ? [...students.values()] : null}
			disconnected={disconnectedLong}
			ended={(ended || lesson.data?.ended === true) && !closing}
			confirmingClose={confirmingClose}
			closeFailed={confirmingClose && close.isError}
			onShowQr={() => void navigate({ to: "/lessons/$lessonId/invite", params: { lessonId } })}
			onAskClose={() => {
				// 前に失敗したときの知らせを、開き直した確認の板に残さない
				close.reset();
				setConfirmingClose(true);
			}}
			// 終えている間に押しても、もう一度は送らない
			onClose={() => {
				if (!close.isPending) close.mutate();
			}}
			onContinue={() => setConfirmingClose(false)}
			onHome={() => void navigate({ to: "/" })}
		/>
	);
}

// 授業のIDの形が正しくないとき（他人の授業・存在しない授業と同じく、終わった授業として扱う）
export function LessonProgressEnded() {
	const navigate = useNavigate();
	return <ProgressEndedLab onHome={() => void navigate({ to: "/" })} />;
}
