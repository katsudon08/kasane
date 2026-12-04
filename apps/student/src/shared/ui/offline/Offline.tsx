/*
 * 読み込めないときの画面（ホーム・しょうさい・めいろをもらうで同じ）
 * 画面に出すものがないので、画面ごとこの形に差し替える。ロボット・文・主ボタン「もう一度」を、真ん中に縦に並べる
 * - ロボットは目を開けたままアンテナを見上げ、頭の上に「…」を出して、つながるのを待っている（PixelRobotのwait）
 *   注意の黄色の印は使わない。児童が何かを間違えたわけでも、ロボットが壊れたわけでもないので
 *   授業がおわりました（目を閉じて休む）・うまく動かなかった（目が×で止まる）と同じく、ロボットの表情で何が起きたかを伝える
 * 押した後の失敗（送れないなど）は、画面の下の札（NoticeDock）で出す。こちらは何も出せないときだけ
 * 押してほしいボタンは文の中で「」に入れて名指しする（ほかの画面の「「ボタン名」をもう一度おしてね」と同じ形）
 * ここではまだ何も押していないので「もう一度」は付けず、ボタンの名前の「もう一度」だけを名指しする
 */
import { pathsOf } from "../../lib/student-mode";
import type { StudentMode } from "../../lib/student-mode";
import { BackLink } from "../back-button";
import { Button } from "../button";
import { PixelRobot } from "../pixel-robot";
import { sheetStyles } from "../sheet";
import { themeStyles } from "../theme";

import classes from "./offline.module.css";

export function Offline({ onRetry }: { onRetry?: () => void }) {
	return (
		<section className={classes.offline} aria-label="インターネットにつながっていません">
			<div className={classes.offlineBody}>
				<span className={classes.offlineRobot}>
					<PixelRobot cell={5} pose="wait" />
				</span>
				<p className={sheetStyles.sheetMessage}>
					インターネットにつながっていません。「もう
					<ruby>
						一度<rt>いちど</rt>
					</ruby>
					」をおしてね
				</p>
				<div className={classes.offlineAction}>
					<Button tone="instruct" primary onClick={onRetry}>
						もう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
					</Button>
				</div>
			</div>
		</section>
	);
}

/*
 * 開いたときに読み込めなかった画面（しょうさい・めいろをつくる／作り変える・プレイで同じ）
 * 迷路の名前も分からないので、題は出さず、ホームへもどれるようにだけしておく
 */
export function OfflineScreen({ mode, onRetry }: { mode: StudentMode; onRetry?: () => void }) {
	return (
		<div className={`${themeStyles.root} ${classes.offlineScreen}`} lang="ja">
			<header className={classes.offlineHeader}>
				<BackLink {...pathsOf(mode).home()} label="ホームにもどる" />
			</header>
			<Offline onRetry={onRetry} />
		</div>
	);
}
