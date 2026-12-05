/*
 * 描画中の例外を受け止める画面（仕様書README.mdの「うまく動かなかったときの受け止め」の児童）
 * まず読み込み直してもらう（トークンはlocalStorageにあるので、読み込み直しても同じ児童として続けられる）
 * 見た目は「試験場」の画面（ErrorView）。ここでは、どこで起きたかを決め、ボタンの動きを渡す
 * - ホームより先の画面（迷路・問題の画面）で起きたときだけ「ホームにもどる」も出す。読み込み直しても同じ画面で起き続けるときの逃げ道
 *   ホーム自体・授業に参加する・授業がおわりました・入口で起きたときは出さない（ホームへ戻しても同じ受け止めが繰り返されるか、ホームより前の画面のため）
 * - ホームは、授業で使うモードなら/、自由モードなら/free
 * - どちらのボタンも、ページごと読み込み直す（例外が起きた後のルーターの状態に頼らない）
 */
import { useLocation } from "@tanstack/react-router";

import { ErrorView } from "./ErrorView";

// ホームより先の画面のパス（授業で使うモードと自由モードの、迷路と問題の画面）
const BEYOND_HOME = /^\/(?:free\/)?(?:mazes|tutorials)(?:\/|$)/;

export function ErrorPage() {
	const pathname = useLocation({ select: (location) => location.pathname });
	const free = pathname === "/free" || pathname.startsWith("/free/");
	return (
		<ErrorView
			canGoHome={BEYOND_HOME.test(pathname)}
			onRetry={() => window.location.reload()}
			onHome={() => window.location.assign(free ? "/free" : "/")}
		/>
	);
}
