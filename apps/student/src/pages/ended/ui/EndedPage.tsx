/*
 * 授業がおわりました（仕様書README.mdの「授業がおわりました」）
 * - 主ボタン「新しい授業に参加する」で/joinへ、副ボタン「自由に遊ぶ」で自由モードのホーム（/free）へ移る
 * - 授業が終わったトークンは、ここへ移る前に消している（shared/apiのwithStudentToken、entities/studentの見張り）
 * 見た目は「試験場」の画面（EndedView）。この画面にはサーバーとのやりとりがないので、そのまま出す
 */
import { EndedView } from "./EndedView";

export function EndedPage() {
	return <EndedView />;
}
