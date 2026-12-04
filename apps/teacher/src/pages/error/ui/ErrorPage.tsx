/*
 * 描画中の例外を受け止める画面（仕様書README.mdの「うまく動かなかったときの受け止め」の教師）
 * 想定内の失敗（通信できない・授業が終わった）はここに来ず、それぞれの画面で文言を出す
 * 見た目は「管制室」の画面（ErrorLab）。ここでは、どこで起きたかを決め、ボタンの動きを渡す
 * - ホーム（/）で起きたか、授業の画面で起きたかは、ルーターの今のパスで分ける
 * - どちらのボタンも、ページごと読み込み直す（例外が起きた後のルーターの状態に頼らない）
 */
import { useLocation } from "@tanstack/react-router";

import { ErrorLab } from "./lab/ErrorLab";

export function ErrorPage() {
	const pathname = useLocation({ select: (location) => location.pathname });
	return (
		<ErrorLab
			where={pathname === "/" ? "home" : "lesson"}
			onRetry={() => window.location.reload()}
			onHome={() => window.location.assign("/")}
		/>
	);
}
