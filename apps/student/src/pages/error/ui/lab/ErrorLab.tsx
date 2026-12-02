/*
 * 「ロボットの試験場」のうまく動かなかったの画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 画面を描いている途中でエラーが起きたときに、画面ごとこの形に差し替える
 * 画面の上下左右の真ん中に、止まったロボット・知らせ・するとよいこと・主ボタン・副ボタンを縦に並べる
 * - ロボットは目を×にして、明かりを消して止まっている。試験中のロボットが止まってしまった、として伝える
 *   注意の黄色や規制線は使わない（児童が何かを間違えたわけではないので。授業がおわりましたと同じ）
 *   読み込めないとき（LabOffline。頭の上に「…」を出して待つロボットと文）とは別の画面で、こちらは画面そのものが止まったときに出す
 * - 知らせ「うまく動かなかったよ」は、この画面の見出しなので、ドット絵のフォントで大きく描く
 * - 押してほしいボタンは文の中で「」に入れて名指しする（読み込めないときの「「もう一度」をおしてね」と同じ形）
 * - 主ボタン「もう一度開く」は青（直す）。読み込めないときの「もう一度」と同じ色。押すと画面を読み込み直す
 * - その下に副ボタン「ホームにもどる」（白）。読み込み直しても同じ画面で起き続けるときの逃げ道
 *   ホームより先の画面（しょうさい・プレイ・めいろをつくる・めいろをもらう）で起きたときだけ出す
 *   ホームで起きたときは、ホームへもどっても同じ画面が繰り返されるので出さない
 *   授業に参加する・授業がおわりましたは、ホームより前の画面なので出さない
 *   文では名指しせず、まず「もう一度開く」を押してもらう
 */
import { MonitorX } from "lucide-react";

import { LabButton, LabLook, PixelRobot, labStyles } from "../../../../shared/ui/lab";

import classes from "./ErrorLab.module.css";

type Props = {
	signature: boolean;
	// ホームより先の画面で起きたか（ホームにもどるを出すか）
	canGoHome: boolean;
	onRetry?: () => void;
	onHome?: () => void;
};

export function ErrorLab({ signature, canGoHome, onRetry, onHome }: Props) {
	return (
		<LabLook signature={signature}>
			<div
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				<section className={classes.error} aria-labelledby="error-title">
					<span className={classes.robot}>
						{signature ? (
							<PixelRobot cell={5} pose="fault" />
						) : (
							<MonitorX aria-hidden size={96} strokeWidth={1.75} />
						)}
					</span>
					<h1 id="error-title" className={`${classes.title} ${labStyles.display}`}>
						うまく
						<ruby>
							動<rt>うご</rt>
						</ruby>
						かなかったよ
					</h1>
					<p className={classes.message}>
						「もう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
						<ruby>
							開<rt>ひら</rt>
						</ruby>
						く」をおしてね
					</p>
					<div className={classes.actions}>
						<LabButton tone="instruct" primary onClick={onRetry}>
							もう
							<ruby>
								一度<rt>いちど</rt>
							</ruby>
							<ruby>
								開<rt>ひら</rt>
							</ruby>
							く
						</LabButton>
						{canGoHome && <LabButton onClick={onHome}>ホームにもどる</LabButton>}
					</div>
				</section>
			</div>
		</LabLook>
	);
}
