/*
 * 入口のヒーローエリアの絵（UI設計の先行作業の試作）
 * 国内の児童向けサービスの見本から、次を取り入れた
 * - ロボットが「やっている最中」を見せる（はじめてゲームプログラミング・スーパーマリオメーカー2）
 * - 斜めの構図と大きな主役で迫力を出す（スプラトゥーン3）
 * 中身
 * - 画面を斜めに横切る大きな帯を、試験場のコースにする
 *   アプリの2Dの迷路の地図と同じ濃い灰色の枠に、同じマスの印（床・スタート・落とし穴・ゴールの電池）を一列に並べる
 *   ロボットはスタートを出て、すぐ前の落とし穴とその先のゴールの電池へ向かっている途中
 *   落とし穴はロボットの前に置く（アプリでは、穴は「うめる」で埋めないと通れない。後ろに置くと、飛び越えたように見える）
 *   帯の下には、主ボタンの重ねと同じく、水色と濃い青の層をずらす（KASANE＝重ね）
 * - 大きな横向きのロボット（授業がおわりましたと同じドット絵、PixelRobotの駆ける形）が、帯の上を右上へ駆けていく
 *   絵は回さない（回すと輪郭がぎざぎざになった）。頭は帯からはみ出させて、枠に収めない
 * - ロボットが読み取ってきた命令のカードが、後ろの宙に並ぶ。手前ほど大きく、離れるほど小さくする
 *   カードはまっすぐ立てる（向きをばらばらに傾けたら、変な方向を向いて見えた）
 *   まっすぐのコースなので、カードは前に進むとくりかえしだけにする（曲がるカードがあると、コースと合わない）
 * - 後ろに水色の線を引いて、速さを見せる
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾み、後ろの線が入れ替わる（走っている様子。仕様書の「ロボットの移動」）
 * 大きさと位置は、画面の幅（vw）で決める（StartLab.module.css）。16:9でも4:3でも同じ構図で、画面いっぱいに描く
 * 帯とロボットは画面いっぱいの絵として、ロゴ・一文・ボタンの後ろに敷く
 */
import type { Cell } from "@kasane/core";
import type { CSSProperties } from "react";

import { CellIcon } from "../../../../entities/maze";
import { PixelIcon, PixelRobot, labStyles } from "../../../../shared/ui/lab";
import type { PixelIconName } from "../../../../shared/ui/lab";

import classes from "./StartLab.module.css";

/*
 * カードの位置と大きさ（画面の幅に対する%。位置はロボットの左上から）。手前（新しく読み取った物）から順に
 * カードは帯の上の宙に並べ、コースのマスに重ねない（落とし穴に重なると、カードが落ちていくように見えた）
 * 4:3の画面でもロゴと一文に重ならない高さに置く
 */
const TRAIL: readonly { card: PixelIconName; x: number; y: number; size: number }[] = [
	{ card: "arrowUp", x: -9, y: 11.5, size: 7.5 },
	{ card: "arrowUp", x: -18.5, y: 14.8, size: 6.2 },
	{ card: "arrowUp", x: -27.5, y: 16.7, size: 5 },
	{ card: "repeat", x: -35.5, y: 18.5, size: 4 },
];

// コースのマス（左から）。ロボットは6つ目のマスを走っていて、すぐ前が落とし穴、その先がゴール
const COURSE: readonly Cell[] = [
	"floor",
	"floor",
	"start",
	"floor",
	"floor",
	"floor",
	"hole",
	"goal",
	"floor",
	"floor",
];

/*
 * 速さの線（ロボットのドット絵のマスで数える。x はロボットの左の端から左へ、y はロボットの上から）
 * キャタピラの高さ（コースのマスの上）にだけ引く
 */
const SPEED_LINES: readonly (readonly { x: number; y: number; length: number }[])[] = [
	[
		{ x: 1, y: 20, length: 13 },
		{ x: 4, y: 24, length: 8 },
		{ x: 2, y: 28, length: 11 },
	],
	[
		{ x: 3, y: 21, length: 9 },
		{ x: 1, y: 25, length: 12 },
		{ x: 5, y: 29, length: 6 },
	],
];
// 速さの線を描く場所の幅（ロボットのドット絵のマス）
const LINES_WIDTH = 16;
// ロボットのドット絵の高さ（マス）
const ROBOT_ROWS = 31;

export function DashScene() {
	return (
		<div className={classes.dash} aria-hidden>
			<span className={classes.dashBand}>
				{COURSE.map((cell, index) => (
					// マスは並びが変わらないので、順番をkeyにする
					<span key={index} className={classes.dashTile}>
						<CellIcon cell={cell} startDirection="east" />
					</span>
				))}
			</span>
			<span className={classes.dashRunner}>
				{SPEED_LINES.map((lines, frame) => (
					<svg
						// 線の組は入れ替えるだけなので、順番をkeyにする
						key={frame}
						className={classes.dashLines}
						data-frame={frame}
						viewBox={`0 0 ${LINES_WIDTH} ${ROBOT_ROWS}`}
						shapeRendering="crispEdges"
					>
						{lines.map(({ x, y, length }) => (
							<rect key={y} x={LINES_WIDTH - x - length} y={y} width={length} height={1} />
						))}
					</svg>
				))}
				{TRAIL.map(({ card, x, y, size }) => (
					<span
						key={`${x}-${y}`}
						className={`${classes.dashCard} ${labStyles.framed}`}
						style={{ "--x": x, "--y": y, "--size": size } as CSSProperties}
					>
						<PixelIcon name={card} size={27} />
					</span>
				))}
				<span className={classes.dashRobot}>
					{/* 大きさはCSSで画面の幅に合わせる（cellは描いたときの既定の大きさ） */}
					<PixelRobot cell={10} pose="dash" />
				</span>
			</span>
		</div>
	);
}
