/*
 * 「ロボットの試験場」のうまく動かなかったの画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 画面を描いている途中でエラーが起きたときに、画面ごとこの形に差し替える
 * 画面の上下左右の真ん中に、止まったロボット・知らせ・するとよいこと・主ボタンを縦に並べる
 * - ロボットは目を×にして、明かりを消して止まっている。試験中のロボットが止まってしまった、として伝える
 *   注意の黄色や規制線は使わない（児童が何かを間違えたわけではないので。授業がおわりましたと同じ）
 *   読み込めないとき（LabOffline。注意の印と文）とは別の画面で、こちらは画面そのものが止まったときに出す
 * - 知らせ「うまく動かなかったよ」は、この画面の見出しなので、ドット絵のフォントで大きく描く
 * - 押してほしいボタンは文の中で「」に入れて名指しする（読み込めないときの「「もう一度」をおしてね」と同じ形）
 * - 主ボタン「もう一度開く」は青（直す）。読み込めないときの「もう一度」と同じ色
 *   押すと画面を読み込み直す。ホームへは戻さない（ホーム自体で起きたときに、同じ画面が繰り返されるため）
 */
import { MonitorX } from "lucide-react";

import { LabButton, LabLook, PixelRobot, labStyles } from "../../../../shared/ui/lab";

import classes from "./ErrorLab.module.css";

export function ErrorLab({ signature, onRetry }: { signature: boolean; onRetry?: () => void }) {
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
					<div className={classes.action}>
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
					</div>
				</section>
			</div>
		</LabLook>
	);
}
