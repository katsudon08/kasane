/*
 * 入口（仕様書free-mode.mdの「入口（/start）」）
 * - 「授業に参加する」で/joinへ、「自由に遊ぶ」で自由モードのホーム（/free）へ移る
 * - WindowsかMacで開いたときだけ、画面の右上にデスクトップアプリのダウンロードのボタンを出す
 * 見た目は「試験場」の画面（StartView）。ここでは、ダウンロードのURLを端末の名乗りから決めて渡す
 */
import { desktopDownloadUrl } from "../lib/desktop-download";
import { StartView } from "./StartView";

export function StartPage() {
	// 端末の名乗りは画面を開いている間に変わらないので、描くたびに求めてよい（軽い）
	return <StartView downloadUrl={desktopDownloadUrl(navigator)} />;
}
