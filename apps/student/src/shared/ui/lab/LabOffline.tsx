/*
 * 読み込めないときの画面（UI設計の先行作業の試作。ホーム・しょうさい・めいろをもらうで同じ）
 * 画面に出すものがないので、画面ごとこの形に差し替える。注意の印・文・主ボタン「もう一度」を、真ん中に縦に並べる
 * 押した後の失敗（送れないなど）は、画面の下の札（LabNoticeDock）で出す。こちらは何も出せないときだけ
 * 押してほしいボタンは文の中で「」に入れて名指しする（ほかの画面の「「ボタン名」をもう一度おしてね」と同じ形）
 * ここではまだ何も押していないので「もう一度」は付けず、ボタンの名前の「もう一度」だけを名指しする
 */
import { TriangleAlert } from "lucide-react";

import { LabButton } from "./LabButton";
import { LabIcon } from "./LabIcon";

import classes from "./lab.module.css";

export function LabOffline({ onRetry }: { onRetry?: () => void }) {
	return (
		<section className={classes.offline} aria-label="インターネットにつながっていません">
			<div className={classes.offlineBody}>
				<span className={`${classes.offlineIcon} ${classes.pixel}`}>
					<LabIcon
						name="alert"
						size={45}
						fallback={<TriangleAlert aria-hidden size={40} strokeWidth={2.5} />}
					/>
				</span>
				<p className={classes.sheetMessage}>
					インターネットにつながっていません。「もう
					<ruby>
						一度<rt>いちど</rt>
					</ruby>
					」をおしてね
				</p>
				<div className={classes.offlineAction}>
					<LabButton tone="instruct" primary onClick={onRetry}>
						もう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
					</LabButton>
				</div>
			</div>
		</section>
	);
}
