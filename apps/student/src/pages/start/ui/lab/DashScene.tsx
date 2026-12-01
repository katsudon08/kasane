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
 *   前に傾いた姿勢は、絵を回さずにドット絵のマスをずらして描く（回すと輪郭がぎざぎざになった）
 *   頭は帯からはみ出させて、枠に収めない
 * - ロボットが読み取ってきた命令のカードが、後ろに舞う。手前ほど大きく、離れるほど小さく、向きをばらばらに傾ける
 *   まっすぐのコースなので、カードは前に進むとくりかえしだけにする（曲がるカードがあると、コースと合わない）
 * - 後ろに水色の線を引いて、速さを見せる
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾み、後ろの線が入れ替わる（走っている様子。仕様書の「ロボットの移動」）
 * 帯とロボットは画面いっぱいの絵として、ロゴ・一文・ボタンの後ろに敷く
 */
import type { Cell } from "@kasane/core";

import { CellIcon } from "../../../../entities/maze";
import { PixelIcon, PixelRobot, labStyles, robotSize } from "../../../../shared/ui/lab";
import type { PixelIconName } from "../../../../shared/ui/lab";

import classes from "./StartLab.module.css";

const DASH_CELL = 10;
/*
 * カードの位置は、ロボットの左上から（px）。手前（新しく読み取った物）から順に
 * カードは帯の上の宙に並べ、コースのマスに重ねない（落とし穴に重なると、カードが落ちていくように見えた）
 * 4:3の画面でもロゴと一文に重ならないよう、ロゴの下の端と一文の下の端より下に置く
 */
const TRAIL: readonly { card: PixelIconName; x: number; y: number; size: number; angle: number }[] =
	[
		{ card: "arrowUp", x: -130, y: 92, size: 84, angle: -12 },
		{ card: "arrowUp", x: -270, y: 138, size: 70, angle: 11 },
		{ card: "arrowUp", x: -395, y: 150, size: 58, angle: -19 },
		{ card: "repeat", x: -500, y: 170, size: 48, angle: 15 },
	];

// コースのマス（左から）。ロボットは7つ目のマス（60〜70%）を走っていて、すぐ前が落とし穴、その先がゴール
const COURSE: readonly Cell[] = [
	"floor",
	"start",
	"floor",
	"floor",
	"floor",
	"floor",
	"floor",
	"hole",
	"goal",
	"floor",
];

// 速さの線（ロボットの左の端から左へ。y はロボットの上から）。コースのマスの上にだけ引く（枠に乗せない）
const SPEED_LINES: readonly (readonly { x: number; y: number; length: number }[])[] = [
	[
		{ x: 20, y: 208, length: 210 },
		{ x: 60, y: 248, length: 120 },
		{ x: 30, y: 288, length: 170 },
	],
	[
		{ x: 50, y: 218, length: 140 },
		{ x: 20, y: 258, length: 200 },
		{ x: 80, y: 296, length: 90 },
	],
];

export function DashScene() {
	const { width, height } = robotSize("dash");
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
			<span
				className={classes.dashRunner}
				style={{ width: width * DASH_CELL, height: height * DASH_CELL }}
			>
				{SPEED_LINES.map((lines, frame) => (
					<svg
						// 線の組は入れ替えるだけなので、順番をkeyにする
						key={frame}
						className={classes.dashLines}
						data-frame={frame}
						width={320}
						height={height * DASH_CELL}
						shapeRendering="crispEdges"
					>
						{lines.map(({ x, y, length }) => (
							<rect key={y} x={320 - x - length} y={y} width={length} height={DASH_CELL} />
						))}
					</svg>
				))}
				{TRAIL.map(({ card, x, y, size, angle }) => (
					<span
						key={`${x}-${y}`}
						className={`${classes.dashCard} ${labStyles.framed}`}
						style={{ left: x, top: y, width: size, height: size, rotate: `${angle}deg` }}
					>
						{/* ピクセル絵は9の倍数の大きさにして、1マスをちょうどのpxにする */}
						<PixelIcon name={card} size={Math.floor((size * 0.56) / 9) * 9} />
					</span>
				))}
				<span className={classes.dashRobot}>
					<PixelRobot cell={DASH_CELL} pose="dash" />
				</span>
			</span>
		</div>
	);
}
