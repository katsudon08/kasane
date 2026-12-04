/*
 * 「管制室」の「この授業は終わっています」（UI設計の先行作業の試作。QRコードを見せる・進み具合で同じ）
 * 授業が終わっている（ほかの画面で終えた・作成から5時間たった・他人の授業・存在しない授業）ときに、画面ごとこれに差し替える
 * ロボット・題・ホームへ戻るボタンを、画面の上下左右の真ん中に縦に並べる
 * - ロボットは、児童画面の授業がおわりましたと同じく、目を閉じて明かりを消し、休んでいる形（今日の試験はここまで）
 * - 「ホームへ戻る」には、ほかの画面の「もどる」と同じく、左に「＜」を付ける
 */
import { LabButton, LabIcon, PixelRobot, labStyles } from "../../../../shared/ui/lab";

import classes from "./LessonEndedLab.module.css";

export function LessonEndedLab({ onHome }: { onHome?: () => void }) {
	return (
		<div className={`${labStyles.root} ${classes.screen}`} lang="ja">
			<section className={classes.ended}>
				<PixelRobot cell={4} pose="rest" className={classes.robot} />
				<h1 className={`${labStyles.title} ${classes.title}`}>この授業は終わっています</h1>
				<LabButton
					tone="instruct"
					primary
					className={classes.action}
					start={<LabIcon name="chevronLeft" size={27} className={labStyles.pixelInButton} />}
					onClick={onHome}
				>
					ホームへ戻る
				</LabButton>
			</section>
		</div>
	);
}
