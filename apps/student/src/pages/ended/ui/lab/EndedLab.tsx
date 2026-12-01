/*
 * 「ロボットの試験場」の授業がおわりましたの画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 画面の上下左右の真ん中に、休んでいるロボット・知らせ・主ボタン・副ボタンを縦に並べる
 * - ロボットは目を閉じ、明かりを消して休んでいる。失敗や注意ではなく、今日の試験はここまでだと伝える
 *   注意の黄色や規制線は使わない（児童が何かを間違えたわけではないので）
 * - 知らせ「この授業は終わりました」は、この画面の見出しなので、ドット絵のフォントで大きく描く
 * - 主ボタン「新しい授業に参加する」（緑・進む）、その下に副ボタン「自由に遊ぶ」（白）
 *   入口と同じく、参加が先（上）・自由に遊ぶが後（下）の順にする
 *   次に押すものとしての拡大縮小は付けない（授業の終わりで、すぐ次へ進ませる場面ではない）
 * サーバーにはつながない（トークンは移ってくる前に捨ててあり、この画面から送るものはない）
 */
import { BotOff } from "lucide-react";

import { LabButton, LabLook, labStyles } from "../../../../shared/ui/lab";
import { RestingRobot } from "./RestingRobot";

import classes from "./EndedLab.module.css";

export function EndedLab({ signature }: { signature: boolean }) {
	return (
		<LabLook signature={signature}>
			<div
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				<section className={classes.ended} aria-labelledby="ended-title">
					<span className={classes.robot}>
						{signature ? (
							<RestingRobot cell={5} />
						) : (
							<BotOff aria-hidden size={96} strokeWidth={1.75} />
						)}
					</span>
					<h1 id="ended-title" className={`${classes.title} ${labStyles.display}`}>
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
						<LabButton tone="go" primary>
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
						</LabButton>
						<LabButton>
							<ruby>
								自由<rt>じゆう</rt>
							</ruby>
							に
							<ruby>
								遊<rt>あそ</rt>
							</ruby>
							ぶ
						</LabButton>
					</div>
				</section>
			</div>
		</LabLook>
	);
}
