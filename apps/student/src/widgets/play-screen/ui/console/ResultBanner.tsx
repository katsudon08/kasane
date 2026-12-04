/*
 * 結果の帯
 * 画面の横いっぱいの帯で結果を前に出す。失敗は規制線のテープ、ゴールはチェッカーフラッグで上下を挟む
 * 帯の中は、上から「ロボット」「文」「次に押すボタン」を真ん中に縦に並べる（ユーザーの判断）
 * - ロボットの表情で結果を伝える。ゴールはにっこりした形（happy）、失敗は目が×の止まってしまった形（fault）
 *   今までの印（ゴールの電池・失敗の注意の印）の代わりに、ほかの画面と同じくロボット（プロパスくん）にする
 * - 帯の中の地は、ほかの画面と同じ壁の色にする（ユーザーの判断）。テープ（規制線・チェッカーフラッグ）で結果の違いを見せる
 * 仕様書の「結果」は右半分の中に出す決まりだったが、横いっぱいの帯で前に出す形にした
 */
import type { ReactNode } from "react";

import { PixelRobot } from "../../../../shared/ui/pixel-robot";
import { themeStyles } from "../../../../shared/ui/theme";

import classes from "./ResultBanner.module.css";

type Props = {
	kind: "goal" | "failure";
	message: ReactNode;
	// 次に押すボタン
	action: ReactNode;
};

// 規制線のテープに書く言葉の数（画面の外まで続くように多めに並べる）
const TAPE_WORDS = Array.from({ length: 16 }, (_, index) => index);

export function ResultBanner({ kind, message, action }: Props) {
	return (
		<div
			className={classes.backdrop}
			role="dialog"
			aria-modal="true"
			aria-label={kind === "goal" ? "ゴール" : "ストップ"}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			<div className={classes.band} data-kind={kind}>
				<Tape kind={kind} at="top" />
				<div className={classes.body}>
					<span className={classes.robot}>
						<PixelRobot cell={4} pose={kind === "goal" ? "happy" : "fault"} />
					</span>
					{/* ゴールの一言は見出しなので、ドット絵のフォントにする。失敗の説明は読ませる文なので、そのまま */}
					<p
						className={[classes.message, kind === "goal" && themeStyles.display]
							.filter(Boolean)
							.join(" ")}
					>
						{message}
					</p>
					<div className={classes.action}>{action}</div>
				</div>
				<Tape kind={kind} at="bottom" />
			</div>
		</div>
	);
}

function Tape({ kind, at }: { kind: "goal" | "failure"; at: "top" | "bottom" }) {
	return (
		<div className={`${classes.tape} ${themeStyles.display}`} data-at={at} aria-hidden>
			{kind === "failure" &&
				TAPE_WORDS.map((index) => (
					// 同じ言葉を並べるだけなので、位置をkeyにする
					<span key={index} className={classes.tapeWord}>
						ストップ
					</span>
				))}
		</div>
	);
}
