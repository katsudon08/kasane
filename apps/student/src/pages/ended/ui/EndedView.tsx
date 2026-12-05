/*
 * 「ロボットの試験場」の授業がおわりましたの画面
 * 画面の上下左右の真ん中に、休んでいるロボット・知らせ・主ボタン・副ボタンを縦に並べる
 * - ロボットは目を閉じ、明かりを消して休んでいる。失敗や注意ではなく、今日の試験はここまでだと伝える
 *   注意の黄色や規制線は使わない（児童が何かを間違えたわけではないので）
 * - 知らせ「この授業は終わりました」は、この画面の見出しなので、ドット絵のフォントで大きく描く
 * - 主ボタン「新しい授業に参加する」（緑・進む）、その下に副ボタン「自由に遊ぶ」（白）
 *   入口と同じく、参加が先（上）・自由に遊ぶが後（下）の順にする
 *   次に押すものとしての拡大縮小は付けない（授業の終わりで、すぐ次へ進ませる場面ではない）
 * サーバーにはつながない（トークンは移ってくる前に捨ててあり、この画面から送るものはない）
 * どちらのボタンも画面を移るリンク。新しい授業に参加するは/join、自由に遊ぶは自由モードのホーム（/free）へ
 */
import { ButtonLink } from "../../../shared/ui/button";
import { PixelRobot } from "../../../shared/ui/pixel-robot";
import { themeStyles } from "../../../shared/ui/theme";

import classes from "./EndedView.module.css";

export function EndedView() {
	return (
		<div
			className={`${themeStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			<section className={classes.ended} aria-labelledby="ended-title">
				<span className={classes.robot}>
					<PixelRobot cell={5} />
				</span>
				<h1 id="ended-title" className={`${classes.title} ${themeStyles.display}`}>
					この
					<ruby>
						授業<rt>じゅぎょう</rt>
					</ruby>
					は
					<ruby>
						終<rt>お</rt>
					</ruby>
					わりました
				</h1>
				<div className={classes.actions}>
					<ButtonLink to="/join" tone="go" primary>
						<ruby>
							新<rt>あたら</rt>
						</ruby>
						しい
						<ruby>
							授業<rt>じゅぎょう</rt>
						</ruby>
						に
						<ruby>
							参加<rt>さんか</rt>
						</ruby>
						する
					</ButtonLink>
					<ButtonLink to="/free">
						<ruby>
							自由<rt>じゆう</rt>
						</ruby>
						に
						<ruby>
							遊<rt>あそ</rt>
						</ruby>
						ぶ
					</ButtonLink>
				</div>
			</section>
		</div>
	);
}
