/*
 * 入口のヒーローエリアの絵（UI設計の先行作業の試作）
 * 背景の構図は、星のカービィポータルのトップ（カービィのエアライダー）を見本にする
 * - 遠近の消える点を左の奥（ロゴの台の右下）に置く。床の線も空の帯も、そこへ向かう
 * - 主役のロボットを右の手前に大きく置き、消える点から手前へ走り出てくるように見せる
 * - 地面は試験場の迷路の床。手前から消える点へ、遠近をつけて敷く（昔のゲームの、奥へ続く床の描き方）
 *   床は画面の幅いっぱいには敷かず、消える点から手前へ広がるくさびの形にする
 *   マスの印は、アプリの2Dの迷路の地図と同じ（床・壁・スタート）
 *   コースは、両わきを壁で区切った3列の幅の道（見本の道に当たる）。消える点からロボットの足もとを通って、画面の右下へ抜ける
 *   奥の端にスタートがあり、ロボットはそこから走ってきた。スタートの向きは手前（south）
 * - 空に、重ねの水色と濃い青の帯を2本、消える点へ向けて走らせる（ロボットの頭の後ろ）
 * - 中ほどの宙に、ロボットが読み取ってきた命令のカードが、奥ほど小さく並ぶ（見本の、中ほどを走る小さな乗り物に当たる）
 *   カードはまっすぐ立てる
 * - ロボットは一台だけ（何台も置くと、アプリにない「ほかのロボット」に見える）
 *   授業がおわりましたと同じドット絵（PixelRobotの駆ける形）。絵は回さない（回すと輪郭がぎざぎざになった）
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
const FLOOR_COLUMNS = 14;
const FLOOR_ROWS = 30;
/*
 * コースの真ん中の列。コースは3列の幅で、両わきに壁、その外に床がある（左に5列、右に4列）
 * 床は画面の幅いっぱいには敷かない。消える点から手前へ広がる、くさびの形に見せる（見本の、奥から延びる道に当たる）
 */
const LANE = 7;
// コースが始まる行（スタート）。これより奥は、両わきの壁も置かない
const LANE_START = 17;
// コースの上の印（行: 印）
const LANE_MARKS: Readonly<Record<number, Cell>> = { [LANE_START]: "start" };
// コースの両わきの壁を開けて、わき道にする行（迷路らしく、ところどころ枝分かれさせる）
const SIDE_OPENINGS: Readonly<Record<number, readonly number[]>> = {
	[LANE - 2]: [21, 22],
	[LANE + 2]: [25, 26],
};
// コースの外の壁（行, 列）。わき道の先を区切るように、少しだけ置く
const OUTER_WALLS: readonly (readonly [number, number])[] = [
	[19, 3],
	[20, 3],
	[21, 3],
	[24, 2],
	[24, 3],
	[24, 4],
	[22, 11],
	[23, 11],
	[24, 11],
	[24, 12],
	[28, 12],
	[29, 12],
];

/*
 * 壁のマス。コースの両わきは壁でふさぎ、コースが一本の道に見えるようにする（見本の道に当たる）
 * コースの外は、わき道の先を区切る壁だけにする（壁を散らすと、道が読めなくなった）
 */
function isWall(row: number, column: number): boolean {
	const openings = SIDE_OPENINGS[column];
	if (openings) return row >= LANE_START && !openings.includes(row);
	return OUTER_WALLS.some(([r, c]) => r === row && c === column);
}

function cellAt(row: number, column: number): Cell {
	if (column === LANE) return LANE_MARKS[row] ?? "floor";
	return isWall(row, column) ? "wall" : "floor";
}

/*
 * 空の帯（消える点から見た向き（度。右が0で、上へはマイナス）・消える点からの始まり・長さ・太さ。始まり・長さ・太さは箱の幅に対する%）
 * 奥（消える点の側）を細く、外を太くする
 */
const STREAKS: readonly { angle: number; from: number; length: number; width: number }[] = [
	{ angle: -12, from: 34, length: 80, width: 3.6 },
	{ angle: -20, from: 44, length: 70, width: 1.6 },
];

/*
 * 宙に並ぶカード（絵の箱の幅に対する%。位置は左上）。ロボットに近い（新しく読み取った）物から順に
 * コースの上を奥へ、小さくなっていく
 */
const CARDS: readonly { card: PixelIconName; x: number; y: number; size: number }[] = [
	{ card: "arrowUp", x: 43.5, y: 22.5, size: 6.2 },
	{ card: "arrowUp", x: 37.6, y: 22.2, size: 4.3 },
	{ card: "arrowUp", x: 33.4, y: 22.1, size: 3.1 },
	{ card: "repeat", x: 30.4, y: 22.2, size: 2.4 },
];

/*
 * 速さの線（ロボットのドット絵のマスで数える。x はロボットの左の端から左へ、y はロボットの上から）
 * 頭の下から胴の高さに引く（ロボットが大きく、キャタピラは画面の下の外に出るため）
 */
const SPEED_LINES: readonly (readonly { x: number; y: number; length: number }[])[] = [
	[
		{ x: 1, y: 14, length: 12 },
		{ x: 4, y: 17, length: 8 },
		{ x: 2, y: 20, length: 10 },
	],
	[
		{ x: 3, y: 15, length: 9 },
		{ x: 1, y: 18, length: 11 },
		{ x: 5, y: 21, length: 6 },
	],
];
// 速さの線の太さ（マス）。ロボットが大きいので、1マスより細くする
const LINE_THICKNESS = 0.6;
// 速さの線を描く場所の幅（ロボットのドット絵のマス）
const LINES_WIDTH = 16;
// ロボットのドット絵の高さ（マス）
const ROBOT_ROWS = 31;

export function DashScene() {
	return (
		<div className={classes.dash} aria-hidden>
			<div className={classes.stage}>
				{STREAKS.map(({ angle, from, length, width }) => (
					<span
						key={angle}
						className={classes.streak}
						style={
							{
								"--angle": angle,
								"--from": from,
								"--length": length,
								"--width": width,
								// 左を向く帯は、濃い青のずれる向きを下にそろえるため裏返す
								"--shade": Math.abs(angle) > 90 ? -1 : 1,
							} as CSSProperties
						}
					>
						<span className={classes.streakFace} />
					</span>
				))}
				<div className={classes.ground}>
					<div className={classes.floor}>
						{Array.from({ length: FLOOR_ROWS }, (_, row) =>
							Array.from({ length: FLOOR_COLUMNS }, (_, column) => (
								// マスは並びが変わらないので、行と列をkeyにする
								<span key={`${row}-${column}`} className={classes.tile}>
									<CellIcon cell={cellAt(row, column)} startDirection="south" />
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
							<rect
								key={y}
								x={LINES_WIDTH - x - length}
								y={y}
								width={length}
								height={LINE_THICKNESS}
							/>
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
