/*
 * 「ロボットの試験場」のうまく動かなかったの画面
 * 画面を描いている途中でエラーが起きたときに、画面ごとこの形に差し替える
 * 画面の上下左右の真ん中に、止まったロボット・知らせ・するとよいこと・主ボタン・副ボタンを縦に並べる
 * - ロボットは目を×にして、明かりを消して止まっている。試験中のロボットが止まってしまった、として伝える
 *   注意の黄色や規制線は使わない（児童が何かを間違えたわけではないので。授業がおわりましたと同じ）
 *   読み込めないとき（Offline。頭の上に「…」を出して待つロボットと文）とは別の画面で、こちらは画面そのものが止まったときに出す
 * - 知らせ「うまく動かなかったよ」は、この画面の見出しなので、ドット絵のフォントで大きく描く
 * - 押してほしいボタンは文の中で「」に入れて名指しする（読み込めないときの「「もう一度」をおしてね」と同じ形）
 * - 主ボタン「もう一度開く」は青（直す）。読み込めないときの「もう一度」と同じ色。押すと画面を読み込み直す
 * - その下に副ボタン「ホームにもどる」（白）。読み込み直しても同じ画面で起き続けるときの逃げ道
 *   ホームより先の画面（しょうさい・プレイ・めいろをつくる・めいろをもらう）で起きたときだけ出す
 *   ホームで起きたときは、ホームへもどっても同じ画面が繰り返されるので出さない
 *   授業に参加する・授業がおわりましたは、ホームより前の画面なので出さない
 *   文では名指しせず、まず「もう一度開く」を押してもらう
 */
import { Button } from "../../../shared/ui/button";
import { PixelRobot } from "../../../shared/ui/pixel-robot";
import { themeStyles } from "../../../shared/ui/theme";

import classes from "./ErrorView.module.css";

type Props = {
	// ホームより先の画面で起きたか（ホームにもどるを出すか）
	canGoHome: boolean;
	onRetry?: () => void;
	onHome?: () => void;
};

export function ErrorView({ canGoHome, onRetry, onHome }: Props) {
	return (
		<div
			className={`${themeStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			<section className={classes.error} aria-labelledby="error-title">
				<span className={classes.robot}>
					<PixelRobot cell={5} pose="fault" />
				</span>
				<h1 id="error-title" className={`${classes.title} ${themeStyles.display}`}>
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
					<Button tone="instruct" primary onClick={onRetry}>
						もう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
						<ruby>
							開<rt>ひら</rt>
						</ruby>
						く
					</Button>
					{canGoHome && <Button onClick={onHome}>ホームにもどる</Button>}
				</div>
			</section>
		</div>
	);
}
