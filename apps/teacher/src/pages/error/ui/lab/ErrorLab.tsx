/*
 * 「管制室」のうまく動かなかった画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 描画中の例外を受け止める画面。どのルートで起きても、画面ごとこれに差し替わる（main.tsxのdefaultErrorComponent）
 * 進み具合の「この授業は終わっています」と同じく、部屋の地の上下左右の真ん中に、印・見出し・文・ボタンを縦に並べる
 * - 文言は今の画面のものを使い、何が起きたか（見出し）と何をすればよいか（文）に分ける。言葉の見直しは別に行う
 *   文は、ホームの「読み込めませんでした」の板と同じく、押してほしいボタンを「」で名指しする
 * - 授業の画面で起きたときは、文の頭で「授業は止まっていません」と伝える
 *   教師が気にするのは、授業が止まったか・児童を止めるべきかなので
 *   授業・児童・結果はサーバーにあり、児童の画面は教師の画面と別に動くので、読み込み直しても何も消えない
 * - 印は、注意の札と同じ黄色の面に注意の印。止まった（赤）ではない
 *   プロジェクターに映した画面で起きても、児童を驚かせないよう、赤い色は使わない
 * - 主ボタン「読み込み直す」（青・直す）。読み込み直すと、同じ画面をもう一度開く
 * - 授業の画面で起きたときは、副ボタン「ホームへ戻る」も出す。読み込み直しても同じ画面で起き続けるときの逃げ道
 *   ホームで起きたときは、ホームへ戻るは読み込み直すと同じなので出さない
 * - プロジェクターに映した画面で起きることもあるので、QRコードを見せる画面と同じく、画面の大きさに合わせて伸び縮みさせる
 * サーバーにはつながない。どこで起きたかは外から渡す（本物の画面では、ルーターの今のパスで分ける）
 */
import { LabButton, LabIcon, labStyles } from "../../../../shared/ui/lab";

import classes from "./ErrorLab.module.css";

type Props = {
	// 例外が起きた画面。ホームか、授業の画面（QRコードを見せる・進み具合）か
	where: "home" | "lesson";
};

export function ErrorLab({ where }: Props) {
	return (
		<div className={`${labStyles.root} ${classes.screen}`} data-where={where} lang="ja">
			<section className={classes.error} aria-labelledby="error-title">
				<span className={classes.iconSlot}>
					<span className={`${classes.icon} ${labStyles.pixel}`}>
						<LabIcon name="alert" size={36} />
					</span>
				</span>
				<h1 id="error-title" className={`${labStyles.title} ${classes.title}`}>
					問題が起きました
				</h1>
				<p className={classes.text}>
					{where === "lesson" && "授業は止まっていません。"}
					「読み込み直す」を押してください
				</p>
				<div className={classes.actions}>
					<LabButton tone="instruct" primary onClick={() => window.location.reload()}>
						読み込み直す
					</LabButton>
					{where === "lesson" && <LabButton>ホームへ戻る</LabButton>}
				</div>
			</section>
		</div>
	);
}
