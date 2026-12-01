/*
 * 入口のヒーローエリアの絵（UI設計の先行作業の試作）
 * 構図は、スプラトゥーン3のトップを見本にする
 * - 絵を画面の端まで埋める（地だけの所を残さない）
 * - 主役（大きなロボット）を画面の真ん中寄りに大きく置き、頭を画面の上の近くまで出す
 * - 奥にもう一本の小さなコースと小さなロボットを置き、奥行きを出す（二台が競争しているように見せる）
 *   小さなロボットは大きなロボットの右（先）を走らせ、左上のロゴの台に隠れないようにする
 * - 斜めの線（コースを-12度に傾ける）で勢いを出す
 * - ロゴは左上の台に載せ、ボタンは右下に置く（StartLab.tsx）
 * 中身
 * - コースは、アプリの2Dの迷路の地図と同じ濃い灰色の枠に、同じマスの印（床・スタート・落とし穴・ゴールの電池）を一列に並べる
 *   帯の下には、主ボタンの重ねと同じく、水色と濃い青の層をずらす（KASANE＝重ね）
 *   落とし穴はロボットの前に置く（アプリでは、穴は「うめる」で埋めないと通れない。後ろに置くと、飛び越えたように見える）
 * - ロボットは、授業がおわりましたと同じドット絵（PixelRobotの駆ける形）。絵は回さない（回すと輪郭がぎざぎざになった）
 * - ロボットが読み取ってきた命令のカードが、宙に舞う。まっすぐ立て、手前ほど大きくする
 * - 後ろに水色の線を引いて、速さを見せる
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾み、後ろの線が入れ替わる（走っている様子。仕様書の「ロボットの移動」）
 * 絵は16:9の箱に描き、画面を覆うように伸び縮みさせる（4:3では左右を少し切り落とす）。位置と大きさはStartLab.module.css
 */
import type { Cell } from "@kasane/core";
import type { CSSProperties } from "react";

import { CellIcon } from "../../../../entities/maze";
import { PixelIcon, PixelRobot, labStyles } from "../../../../shared/ui/lab";
import type { PixelIconName } from "../../../../shared/ui/lab";

import classes from "./StartLab.module.css";

// 手前のコース（左から）。大きなロボットは5つ目のマスを走っていて、すぐ前が落とし穴、その先がゴール
const NEAR_COURSE: readonly Cell[] = [
	"floor",
	"floor",
	"start",
	"floor",
	"floor",
	"hole",
	"goal",
	"floor",
	"floor",
];

// 奥のコース（左から）。小さなロボットは11番目のマスを走っていて、すぐ前が落とし穴、その先がゴール
const FAR_COURSE: readonly Cell[] = [
	"floor",
	"floor",
	"floor",
	"floor",
	"start",
	"floor",
	"floor",
	"floor",
	"floor",
	"floor",
	"floor",
	"hole",
	"goal",
	"floor",
	"floor",
	"floor",
	"floor",
	"floor",
];

/*
 * 宙に舞うカード（絵の箱の幅に対する%。位置は左上）。手前（新しく読み取った物）から順に
 * 大きなロボットの後ろから、二本のコースの間を、左へ流れていく
 */
const CARDS: readonly { card: PixelIconName; x: number; y: number; size: number }[] = [
	{ card: "arrowUp", x: 34, y: 26.5, size: 7.5 },
	{ card: "arrowUp", x: 25, y: 29.5, size: 6 },
	{ card: "arrowUp", x: 17, y: 32.5, size: 4.8 },
	{ card: "repeat", x: 10, y: 35, size: 3.8 },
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

function Course({ cells, className }: { cells: readonly Cell[]; className: string }) {
	return (
		<span className={className}>
			{cells.map((cell, index) => (
				// マスは並びが変わらないので、順番をkeyにする
				<span key={index} className={classes.tile}>
					<CellIcon cell={cell} startDirection="east" />
				</span>
			))}
		</span>
	);
}

function SpeedLines() {
	return SPEED_LINES.map((lines, frame) => (
		<svg
			// 線の組は入れ替えるだけなので、順番をkeyにする
			key={frame}
			className={classes.lines}
			data-frame={frame}
			viewBox={`0 0 ${LINES_WIDTH} ${ROBOT_ROWS}`}
			shapeRendering="crispEdges"
		>
			{lines.map(({ x, y, length }) => (
				<rect key={y} x={LINES_WIDTH - x - length} y={y} width={length} height={1} />
			))}
		</svg>
	));
}

export function DashScene() {
	return (
		<div className={classes.dash} aria-hidden>
			<Course cells={FAR_COURSE} className={`${classes.band} ${classes.farBand}`} />
			<span className={`${classes.runner} ${classes.farRunner}`}>
				<SpeedLines />
				<span className={classes.robot}>
					{/* 大きさはCSSで絵の箱に合わせる（cellは描いたときの既定の大きさ） */}
					<PixelRobot cell={4} pose="dash" />
				</span>
			</span>
			<Course cells={NEAR_COURSE} className={`${classes.band} ${classes.nearBand}`} />
			{CARDS.map(({ card, x, y, size }) => (
				<span
					key={`${x}-${y}`}
					className={`${classes.card} ${labStyles.framed}`}
					style={{ "--x": x, "--y": y, "--size": size } as CSSProperties}
				>
					<PixelIcon name={card} size={27} />
				</span>
			))}
			<span className={`${classes.runner} ${classes.nearRunner}`}>
				<SpeedLines />
				<span className={classes.robot}>
					<PixelRobot cell={10} pose="dash" />
				</span>
			</span>
		</div>
	);
}
