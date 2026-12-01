/*
 * 入口のヒーローエリアの絵（UI設計の先行作業の試作）
 * 背景の構図は、スプラトゥーン3のトップを見本にする
 * - カメラを傾けた構図。地平線を傾ける
 * - 地面（試験場の迷路の床）を、手前から奥へ遠近をつけて敷く（昔のゲームの、奥へ続く床の描き方）
 *   マスの印は、アプリの2Dの迷路の地図と同じ（床・壁・スタート・落とし穴・ゴールの電池）
 *   真ん中の一列がコース。手前から、スタート・床・ロボット・落とし穴・ゴールの電池と並び、奥へ続く
 *   床はまっすぐ奥へ倒し、遠近の消える点を右上の奥に置いて、コースが画面の下の真ん中から右上の奥へ伸びるようにする
 *   落とし穴はロボットの前に置く（アプリでは、穴は「うめる」で埋めないと通れない。後ろに置くと、飛び越えたように見える）
 * - 空に、重ねの水色と濃い青の帯を斜めに走らせる（見本のインクのしぶきに当たる）
 * - ロボットは一台だけ（何台も置くと、アプリにない「ほかのロボット」に見える）
 *   授業がおわりましたと同じドット絵（PixelRobotの駆ける形）。絵は回さない（回すと輪郭がぎざぎざになった）
 * - ロボットが読み取ってきた命令のカードが、後ろの宙に舞う。まっすぐ立てる
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾み、後ろの線が入れ替わる（走っている様子。仕様書の「ロボットの移動」）
 * 絵は16:9の箱に描き、画面を覆う大きさにする（4:3では左右を少し切り落とす）。位置と大きさはStartLab.module.css
 */
import type { Cell } from "@kasane/core";
import type { CSSProperties } from "react";

import { CellIcon } from "../../../../entities/maze";
import { PixelIcon, PixelRobot, labStyles } from "../../../../shared/ui/lab";
import type { PixelIconName } from "../../../../shared/ui/lab";

import classes from "./StartLab.module.css";

// 床の大きさ（マス）。奥（0行目）から手前へ並べる
const FLOOR_COLUMNS = 15;
const FLOOR_ROWS = 26;
// コースの列と、コースの上の印（行: 印）。ロボットは手前から3行目あたりを走っている
const LANE = 7;
const LANE_MARKS: Readonly<Record<number, Cell>> = { 25: "start", 20: "hole", 17: "goal" };
// 壁のマス（行, 列）。コースの両わきに、迷路らしく散らす（コースの隣の列には置かない）
const WALLS: readonly (readonly [number, number])[] = [
	[24, 5],
	[23, 5],
	[22, 9],
	[21, 9],
	[19, 5],
	[18, 9],
	[17, 9],
	[16, 5],
	[15, 5],
	[14, 9],
	[13, 9],
	[12, 5],
	[11, 4],
	[10, 10],
	[9, 5],
	[8, 9],
	[6, 4],
	[5, 10],
	[3, 5],
	[2, 9],
	[25, 11],
	[22, 2],
	[20, 12],
	[18, 3],
	[15, 11],
	[13, 2],
	[10, 12],
	[7, 1],
];

function cellAt(row: number, column: number): Cell {
	if (column === LANE) return LANE_MARKS[row] ?? "floor";
	return WALLS.some(([r, c]) => r === row && c === column) ? "wall" : "floor";
}

/*
 * 宙に舞うカード（絵の箱の幅に対する%。位置は左上）。手前（新しく読み取った物）から順に
 * ロボットの後ろ（左下）へ流れていく
 */
const CARDS: readonly { card: PixelIconName; x: number; y: number; size: number }[] = [
	{ card: "arrowUp", x: 33, y: 24, size: 7.5 },
	{ card: "arrowUp", x: 24, y: 29, size: 6 },
	{ card: "arrowUp", x: 16, y: 33, size: 4.8 },
	{ card: "repeat", x: 9, y: 36.5, size: 3.8 },
];

/*
 * 速さの線（ロボットのドット絵のマスで数える。x はロボットの左の端から左へ、y はロボットの上から）
 * キャタピラの高さにだけ引く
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
			<div className={classes.stage}>
				<span className={`${classes.streak} ${classes.streakWide}`} />
				<span className={`${classes.streak} ${classes.streakThin}`} />
				<div className={classes.ground}>
					<div className={classes.floor}>
						{Array.from({ length: FLOOR_ROWS }, (_, row) =>
							Array.from({ length: FLOOR_COLUMNS }, (_, column) => (
								// マスは並びが変わらないので、行と列をkeyにする
								<span key={`${row}-${column}`} className={classes.tile}>
									<CellIcon cell={cellAt(row, column)} startDirection="north" />
								</span>
							)),
						)}
					</div>
				</div>
			</div>
			{CARDS.map(({ card, x, y, size }) => (
				<span
					key={`${x}-${y}`}
					className={`${classes.card} ${labStyles.framed}`}
					style={{ "--x": x, "--y": y, "--size": size } as CSSProperties}
				>
					<PixelIcon name={card} size={27} />
				</span>
			))}
			<span className={classes.runner}>
				{SPEED_LINES.map((lines, frame) => (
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
				))}
				<span className={classes.robot}>
					{/* 大きさはCSSで絵の箱に合わせる（cellは描いたときの既定の大きさ） */}
					<PixelRobot cell={10} pose="dash" />
				</span>
			</span>
		</div>
	);
}
