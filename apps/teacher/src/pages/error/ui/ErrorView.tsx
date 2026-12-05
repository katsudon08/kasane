/*
 * 「管制室」のうまく動かなかった画面
 * 描画中の例外を受け止める画面。どのルートで起きても、画面ごとこれに差し替わる（main.tsxのdefaultErrorComponent）
 * 進み具合の「この授業は終わっています」と同じく、部屋の地の上下左右の真ん中に、ロボット・見出し・文・ボタンを縦に並べる
 * - 文言は今の画面のものを使い、何が起きたか（見出し）と何をすればよいか（文）に分ける。言葉の見直しは別に行う
 *   文は、ホームの「読み込めませんでした」の板と同じく、押してほしいボタンを「」で名指しする
 *   児童画面のうまく動かなかった画面と同じく、どの画面で起きても文は変えない
 * - 印は、児童画面のうまく動かなかった画面と同じく、目を×にして明かりを消し、止まってしまったロボット（プロパスくん）
 *   注意の黄色の印は使わない。何かを間違えたわけではなく、画面が止まってしまったことを、ロボットの表情で伝える
 *   プロジェクターに映した画面で起きても、児童を驚かせないよう、赤い色は使わない
 * - 主ボタン「読み込み直す」（青・直す）。読み込み直すと、同じ画面をもう一度開く
 * - 授業の画面で起きたときは、副ボタン「ホームへ戻る」も出す。読み込み直しても同じ画面で起き続けるときの逃げ道
 *   ホームで起きたときは、ホームへ戻るは読み込み直すと同じなので出さない
 * - プロジェクターに映した画面で起きることもあるので、QRコードを見せる画面と同じく、画面の大きさに合わせて伸び縮みさせる
 * サーバーにはつながない。どこで起きたかと、ボタンを押したときの動きは外から渡す（ErrorPageが、ルーターの今のパスがホームかどうかで分ける）
 */
import { Button } from "../../../shared/ui/button";
import { PixelRobot } from "../../../shared/ui/pixel-robot";
import { themeStyles } from "../../../shared/ui/theme";

import classes from "./ErrorView.module.css";

type Props = {
	// 例外が起きた画面。ホームか、授業の画面（QRコードを見せる・進み具合）か
	where: "home" | "lesson";
	onRetry?: () => void;
	onHome?: () => void;
};

export function ErrorView({ where, onRetry, onHome }: Props) {
	return (
		<div className={`${themeStyles.root} ${classes.screen}`} data-where={where} lang="ja">
			<section className={classes.error} aria-labelledby="error-title">
				<PixelRobot cell={4} pose="fault" className={classes.robot} />
				<h1 id="error-title" className={`${themeStyles.title} ${classes.title}`}>
					問題が起きました
				</h1>
				<p className={classes.text}>「読み込み直す」を押してください</p>
				<div className={classes.actions}>
					<Button tone="instruct" primary onClick={onRetry}>
						読み込み直す
					</Button>
					{where === "lesson" && <Button onClick={onHome}>ホームへ戻る</Button>}
				</div>
			</section>
		</div>
	);
}
