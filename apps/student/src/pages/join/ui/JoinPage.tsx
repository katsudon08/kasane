/*
 * 授業に参加する（仕様書README.mdの「授業に参加する」）
 * ?lesson=がなければ授業QRを読み取り、あれば名前を入れる
 * 授業のIDが正しくないときは、カメラに戻ってQRコードを読み取り直してもらう
 * 参加できたら、前の授業で読み込んだ値を捨ててからホームへ移る
 * 見た目は「試験場」の画面（JoinLab）。ここでは、カメラ・参加の送信・画面の移り方をつなぐ
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { QrScanner } from "../../../shared/ui/qr-scanner";
import { joinLesson } from "../api/join-lesson";
import { isLessonId, lessonIdFromJoinUrl } from "../lib/join-url";
import { nicknameOf } from "../lib/nickname";
import type { NameFailure, ScanFailure } from "./lab/JoinLab";
import { JoinLab } from "./lab/JoinLab";

type Props = {
	// URLの?lesson=の値
	lessonParam: string | undefined;
};

export function JoinPage({ lessonParam }: Props) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const lessonId = lessonParam !== undefined && isLessonId(lessonParam) ? lessonParam : null;
	// 授業のIDの形でない値は、APIに送らずに正しくないとする
	const [invalidLesson, setInvalidLesson] = useState(
		lessonParam !== undefined && lessonId === null,
	);
	const [cameraUnavailable, setCameraUnavailable] = useState(false);
	const [input, setInput] = useState("");

	const join = useMutation({
		mutationFn: joinLesson,
		onSuccess: async (result) => {
			if (!result.ok) {
				// 授業が見つからなかった。QRコードを読み取り直してもらう
				if (result.failure === "invalidLesson") setInvalidLesson(true);
				return;
			}
			// 前の授業の名前やクリア数を、新しい児童の画面に持ち越さない
			queryClient.removeQueries();
			await navigate({ to: "/", replace: true });
		},
	});

	// 授業QRを読み取ったら、名前を入れる画面（/join?lesson=）へ移る。授業QRでなければ、読み取り直してもらう
	const handleScan = (rawValue: string) => {
		const scanned = lessonIdFromJoinUrl(rawValue, window.location.origin);
		if (scanned === null) {
			setInvalidLesson(true);
			return;
		}
		void navigate({ to: "/join", search: { lesson: scanned } });
	};

	const scanning = lessonId === null || invalidLesson;
	// カメラが使えないときは読み取れないので、そちらを先に知らせる
	const scanFailure: ScanFailure = cameraUnavailable
		? "cameraUnavailable"
		: invalidLesson
			? "invalidLesson"
			: "none";
	// 想定外の例外も、通信できなかったときと同じく、もう一度押してもらう
	const joinFailure = join.isError ? "offline" : join.data?.ok === false ? join.data.failure : null;
	const nameFailure: NameFailure =
		joinFailure === null || joinFailure === "invalidLesson" ? "none" : joinFailure;

	return (
		<JoinLab
			step={scanning ? "scan" : "name"}
			scanFailure={scanFailure}
			nameFailure={nameFailure}
			camera={
				scanning ? (
					<QrScanner onScan={handleScan} onError={() => setCameraUnavailable(true)} />
				) : undefined
			}
			name={input}
			onNameChange={setInput}
			onStart={() => {
				const nickname = nicknameOf(input);
				if (lessonId !== null && nickname !== null) join.mutate({ lessonId, name: nickname });
			}}
			starting={join.isPending}
		/>
	);
}
