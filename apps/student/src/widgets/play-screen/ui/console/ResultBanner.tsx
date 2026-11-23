/*
 * 結果の帯（UI設計の先行作業の試作。KASANEらしさを入れる画面だけ）
 * 画面の横いっぱいの帯で結果を前に出す。失敗は規制線のテープ、ゴールはチェッカーフラッグで上下を挟む
 * 仕様書の「結果」は右半分の中に出す決まりなので、これは見比べるための試作
 */
import type { ReactNode } from "react";

import { GOAL_BATTERY, PixelIcon, labStyles, pixelArtCells } from "../../../../shared/ui/lab";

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
					<span className={classes.icon}>
						{kind === "goal" ? <GoalBattery /> : <PixelIcon name="alert" size={72} />}
					</span>
					{/* ゴールの一言は見出しなので、ドット絵のフォントにする。失敗の説明は読ませる文なので、そのまま */}
					<p
						className={[classes.message, kind === "goal" && labStyles.display]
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

// 1マス8px（失敗の印の72pxのアイコンと同じ点の大きさ）
const BATTERY_CELL = 8;

// ゴールの電池。目盛り3本を均等に入れるため、アイコンより縦に1マス高い（9×10マス）
function GoalBattery() {
	const height = GOAL_BATTERY.length;
	const width = GOAL_BATTERY[0]?.length ?? 0;
	return (
		<svg
			width={width * BATTERY_CELL}
			height={height * BATTERY_CELL}
			viewBox={`0 0 ${width} ${height}`}
			fill="currentColor"
			shapeRendering="crispEdges"
			aria-hidden
		>
			{pixelArtCells(GOAL_BATTERY).map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
			))}
		</svg>
	);
}

function Tape({ kind, at }: { kind: "goal" | "failure"; at: "top" | "bottom" }) {
	return (
		<div className={`${classes.tape} ${labStyles.display}`} data-at={at} aria-hidden>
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
