/*
 * ホーム（仕様書README.mdの「教師の画面」のホーム）
 * 主ボタン「授業を始める」で授業を作ってQRコードを見せる画面へ移り、開いている授業を選ぶと進み具合へ移る
 * 見た目は「管制室」の画面（HomeLab）。ここでは、サーバーとのやりとりと画面の移り方をつなぐ
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { createLesson, lessonQueries } from "../../../entities/lesson";
import { HomeLab } from "./lab/HomeLab";

export function HomePage() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const lessons = useQuery(lessonQueries.open());
	const start = useMutation({
		mutationFn: createLesson,
		onSuccess: async (lessonId) => {
			// 一覧の取り直しは待たずに、QRコードを見せる画面へ移る
			void queryClient.invalidateQueries({ queryKey: lessonQueries.open().queryKey });
			await navigate({ to: "/lessons/$lessonId/invite", params: { lessonId } });
		},
	});

	return (
		<HomeLab
			lessons={
				lessons.data?.map(({ lessonId, createdAt, studentCount }) => ({
					lessonId,
					createdAt: new Date(createdAt),
					studentCount,
				})) ?? null
			}
			loadFailed={lessons.isError}
			startFailed={start.isError}
			// 授業を作っている間に押しても、二つ目の授業は作らない
			onStart={() => {
				if (!start.isPending) start.mutate();
			}}
			onRetry={() => void lessons.refetch()}
		/>
	);
}
