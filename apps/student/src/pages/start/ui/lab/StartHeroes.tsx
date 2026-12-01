/*
 * 入口のヒーローエリアの案（UI設計の先行作業の試作）
 * 国内の児童向けサービスの見本（はじめてゲームプログラミング・スーパーマリオメーカー2・Nintendo Labo）から、次の三つを取り入れる
 * - ロボットが「やっている最中」を見せる
 * - 地は一色（壁の色）にして、物を絞る
 * - 何ができるかを一文で言う（一文は入口の画面の側に置く）
 * どの案も、ロボットは授業がおわりましたと同じドット絵（PixelRobot）を使う
 */
import type { Cell } from "@kasane/core";

import { CellIcon } from "../../../../entities/maze";
import { PixelIcon, PixelRobot, labStyles, robotSize } from "../../../../shared/ui/lab";
import type { PixelIconName, RobotPose } from "../../../../shared/ui/lab";
import { KasaneLogo, LOGO_COLUMNS, LOGO_ROWS } from "./KasaneLogo";
import type { LogoCell } from "./KasaneLogo";

import classes from "./StartLab.module.css";

/*
 * 案1「こま送り」: 命令のカードを左から並べ、その命令でロボットが動く
 * 前に進む・前に進む・前に進む・右に曲がる。右を向いて進んできたロボットが、右に曲がって、画面のこちら（児童）を向く
 * - 動く形（既定）: カードを左から順に光らせ（読み取っている印）、ロボットが1マスずつ進み、最後に右に曲がって跳ねる
 *   8秒で繰り返す。仕様書の「児童画面で動かすのは、ロボットの移動・カードを読み取ったとき・次に押すボタン」のうち、ロボットの移動とカードの読み取りに当たる
 *   進むときは1マス（ドット絵の1マス）ずつ刻んで動かし、ドット絵の階段をにじませない
 * - 止まった形（動きを減らす設定の端末と、motionを切ったとき）: 同じ場面を、こまを並べた1枚の絵にする
 *   横向きのロボットの後ろに短い線を引き、進んでいることを示す
 * ロボットは画面の高さの3割ほどの大きさにして、ヒーローエリアの主役にする
 */
const STEPS: readonly { card: PixelIconName; pose: RobotPose }[] = [
	{ card: "arrowUp", pose: "side" },
	{ card: "arrowUp", pose: "side" },
	{ card: "arrowUp", pose: "side" },
	{ card: "turnRight", pose: "awake" },
];

// ドット絵の1マスの大きさ（px）と、床の1マスの幅（ドット絵の28マス分。動くときは1マスずつ刻む）
export const STEP_CELL = 7;
export const STEP_TILE = STEP_CELL * 28;

// ロボットの左の端を、床のマスの真ん中にロボットの真ん中が来る位置に置く
function robotLeft(pose: RobotPose): number {
	return STEP_TILE / 2 - (robotSize(pose).width * STEP_CELL) / 2;
}

export function HeroSteps({ motion }: { motion: boolean }) {
	return (
		<div className={classes.steps} data-motion={motion}>
			{STEPS.map(({ card }, index) => (
				// カードは並びが変わらないので、順番をkeyにする
				<span
					key={index}
					className={`${classes.card} ${labStyles.framed}`}
					data-step={index}
					style={{ gridColumn: index + 1 }}
				>
					<PixelIcon name={card} size={36} />
				</span>
			))}
			{/* 動く形: ロボットは一台だけ。横向きと正面を重ねておき、曲がるときに入れ替える */}
			<span className={classes.mover} aria-hidden>
				<span className={classes.hop}>
					<span className={classes.moverSide} style={{ left: robotLeft("side") }}>
						<MotionLines className={classes.moverLines} />
						<PixelRobot cell={STEP_CELL} pose="side" />
					</span>
					<span className={classes.moverFront} style={{ left: robotLeft("awake") }}>
						<PixelRobot cell={STEP_CELL} pose="awake" />
					</span>
				</span>
			</span>
			{/* 止まった形: こまを並べる */}
			{STEPS.map(({ pose }, index) => (
				<span
					// こまは並びが変わらないので、順番をkeyにする
					key={index}
					className={classes.frame}
					style={{ gridColumn: index + 1 }}
					aria-hidden
				>
					{pose === "side" && <MotionLines className={classes.frameLines} />}
					<PixelRobot cell={STEP_CELL} pose={pose} />
				</span>
			))}
			<span className={classes.floor} aria-hidden />
		</div>
	);
}

// 進んでいることを示す短い線（ロボットの後ろ。キャタピラの高さに3本）
function MotionLines({ className }: { className?: string }) {
	const { height } = robotSize("side");
	return (
		<svg
			className={`${classes.motion} ${className}`}
			width={5 * STEP_CELL}
			height={height * STEP_CELL}
			viewBox={`0 0 5 ${height}`}
			shapeRendering="crispEdges"
			aria-hidden
		>
			<rect x={1} y={19} width={4} height={1} />
			<rect x={0} y={23} width={4} height={1} />
			<rect x={1} y={27} width={4} height={1} />
		</svg>
	);
}

/*
 * 案2「めいろ」: 上から見た迷路（アプリの2Dの地図と同じマスの印）の上を、ロボットが進んでいる途中
 * 通ってきた道は青い点、これから進む道は青い破線と矢印で描く（青は指示の色）
 * ロボットは正面のドット絵を、今いるマスに立たせる
 */
const MAZE: readonly (readonly Cell[])[] = [
	["wall", "wall", "wall", "wall", "floor", "floor", "goal"],
	["start", "floor", "floor", "floor", "floor", "wall", "wall"],
	["wall", "wall", "wall", "hole", "wall", "wall", "wall"],
];
// 通る道（列, 行）。ロボットは3つ目のマスにいる
const ROUTE: readonly (readonly [number, number])[] = [
	[0, 1],
	[1, 1],
	[2, 1],
	[3, 1],
	[4, 1],
	[4, 0],
	[5, 0],
	[6, 0],
];
const ROBOT_AT = 2;
const TILE = 72;

export function HeroMaze() {
	const columns = MAZE[0]?.length ?? 0;
	const rows = MAZE.length;
	const center = ([x, y]: readonly [number, number]) => `${(x + 0.5) * TILE},${(y + 0.5) * TILE}`;
	const passed = ROUTE.slice(0, ROBOT_AT + 1);
	// これから進む道は、ゴールの印に重ならないよう、ゴールのマスの手前の縁で止める
	const ahead = ROUTE.slice(ROBOT_AT, -1).map(center);
	const goal = ROUTE[ROUTE.length - 1] ?? [0, 0];
	ahead.push(`${goal[0] * TILE - 6},${(goal[1] + 0.5) * TILE}`);
	const robot = ROUTE[ROBOT_AT] ?? [0, 0];
	const { width, height } = robotSize("awake");
	const cell = 2;
	return (
		<div className={`${classes.mazeFrame} ${labStyles.pixel}`}>
			<div className={classes.maze} style={{ width: columns * TILE, height: rows * TILE }}>
				{MAZE.flatMap((row, y) =>
					row.map((cellType, x) => (
						<span
							key={`${x}-${y}`}
							className={classes.mazeCell}
							style={{ left: x * TILE, top: y * TILE, width: TILE, height: TILE }}
						>
							<CellIcon cell={cellType} startDirection="east" />
						</span>
					)),
				)}
				<svg
					className={classes.route}
					width={columns * TILE}
					height={rows * TILE}
					viewBox={`0 0 ${columns * TILE} ${rows * TILE}`}
					aria-hidden
				>
					{/* 通ってきた道は、マスの真ん中の点を線でつなぐ */}
					<polyline points={passed.map(center).join(" ")} className={classes.routePassed} />
					{passed.slice(0, -1).map((point) => (
						<rect
							key={point.join("-")}
							x={(point[0] + 0.5) * TILE - 6}
							y={(point[1] + 0.5) * TILE - 6}
							width={12}
							height={12}
							className={classes.routeDot}
						/>
					))}
					<polyline points={ahead.join(" ")} className={classes.routeAhead} />
				</svg>
				<span
					className={classes.mazeRobot}
					style={{
						left: (robot[0] + 0.5) * TILE - (width * cell) / 2,
						// 足もとをマスの下から少し上に置く（立っているマスが分かるように）
						top: (robot[1] + 1) * TILE - height * cell - 6,
					}}
				>
					<PixelRobot cell={cell} pose="awake" />
				</span>
			</div>
		</div>
	);
}

/*
 * 案3「つみあげる」: ロボットが、ロゴ「KASANE」の欠けた所へ、ブロックを運んで積んでいる
 * Sの右下のかぎの所が2マス欠けていて、奥の層の水色が見える。ロボットの頭の上から、同じ大きさのブロックが弧を描いて向かう
 * ブロックがロボットの体に比べて小さすぎないよう、ロゴはほかの案より大きくする
 * 前の3Dの入口の背景と同じ場面を、ドット絵の平らな絵にしたもの
 */
const STACK_CELL = 18;
// 先頭のマスへ、いま運んでいる
const MISSING: readonly LogoCell[] = [
	[15, 6],
	[16, 5],
];
const STACK_ROBOT_CELL = 6;

export function HeroStack() {
	const logoWidth = (LOGO_COLUMNS + 2 / 3) * STACK_CELL;
	const logoHeight = (LOGO_ROWS + 2 / 3) * STACK_CELL;
	const robotHeight = robotSize("awake").height * STACK_ROBOT_CELL;
	// 欠けたマスの左上（ロゴの左上から）
	const [gapColumn, gapRow] = MISSING[0] ?? [0, 0];
	const gapX = gapColumn * STACK_CELL;
	const gapY = gapRow * STACK_CELL;
	// ロボットは欠けたマスの左下。アンテナの先（11列目）が欠けたマスより左に来るように置く
	const robotLeft = gapX - robotSize("awake").width * STACK_ROBOT_CELL * 0.75;
	const robotTop = logoHeight + 80;
	const antennaX = robotLeft + 11.5 * STACK_ROBOT_CELL;
	const antennaY = robotTop;
	// 運ばれているブロック。アンテナと欠けたマスの間の、少し欠けたマス寄り
	const blockX = antennaX + (gapX - antennaX) * 0.62;
	const blockY = antennaY + (gapY + STACK_CELL - antennaY) * 0.55;
	// 弧の跡の点（アンテナからブロックまで）
	const dots = [0.22, 0.48].map((t) => ({
		x: antennaX + (blockX - antennaX) * t - 4,
		y: antennaY + (blockY + STACK_CELL - antennaY) * t - t * (1 - t) * 60 - 4,
	}));
	return (
		<div className={classes.stack} style={{ width: logoWidth, height: robotTop + robotHeight }}>
			<KasaneLogo cell={STACK_CELL} missing={MISSING} />
			{dots.map(({ x, y }) => (
				<span
					key={x}
					className={classes.stackDot}
					style={{ left: Math.round(x), top: Math.round(y) }}
				/>
			))}
			<span
				className={classes.stackBlock}
				style={{
					left: Math.round(blockX),
					top: Math.round(blockY),
					width: STACK_CELL,
					height: STACK_CELL,
				}}
			/>
			<span className={classes.stackRobot} style={{ left: robotLeft, top: robotTop }}>
				<PixelRobot cell={STACK_ROBOT_CELL} pose="awake" />
			</span>
		</div>
	);
}

/*
 * 案4「ダッシュ」: こま送りを、迫力のある1枚の絵にしたもの（見本のスプラトゥーン3の、斜めの構図と大きな主役）
 * - 画面を斜めに横切る大きな帯を、試験場のコースにする
 *   アプリの2Dの迷路の地図と同じ濃い灰色の枠に、同じマスの印（床・スタート・落とし穴・ゴールの電池）を一列に並べる
 *   ロボットはスタートを出て落とし穴を越え、ゴールの電池へ向かっている途中
 *   帯の下には、主ボタンの重ねと同じく、水色と濃い青の層をずらす（KASANE＝重ね）
 * - 大きな横向きのロボットが、帯の上を右上へ駆けていく。頭は帯からはみ出させて、枠に収めない
 * - ロボットが読み取ってきた命令のカードが、後ろに舞う。手前ほど大きく、離れるほど小さく、向きをばらばらに傾ける
 * - 後ろに白い線を引いて、速さを見せる
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾み、後ろの線が入れ替わる（走っている様子。仕様書の「ロボットの移動」）
 * 帯とロボットは画面いっぱいの絵として、ロゴ・一文・ボタンの後ろに敷く
 */
const DASH_CELL = 10;
/*
 * カードの位置は、ロボットの左上から（px）。手前（新しく読み取った物）から順に
 * カードは帯の上の宙に並べ、コースのマスに重ねない（落とし穴に重なると、カードが落ちていくように見えた）
 * 4:3の画面でもロゴと一文に重ならないよう、ロゴの下の端と一文の下の端より下に置く
 */
const TRAIL: readonly { card: PixelIconName; x: number; y: number; size: number; angle: number }[] =
	[
		{ card: "arrowUp", x: -130, y: 92, size: 84, angle: -12 },
		{ card: "turnRight", x: -270, y: 138, size: 70, angle: 11 },
		{ card: "arrowUp", x: -395, y: 150, size: 58, angle: -19 },
		{ card: "repeat", x: -500, y: 170, size: 48, angle: 15 },
	];

// コースのマス（左から）。ロボットは7つ目のマス（60〜70%）を走っている
const COURSE: readonly Cell[] = [
	"floor",
	"start",
	"floor",
	"hole",
	"floor",
	"floor",
	"floor",
	"floor",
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
	const { width, height } = robotSize("side");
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
					<PixelRobot cell={DASH_CELL} pose="side" />
				</span>
			</span>
		</div>
	);
}
