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
 * 案1「こま送り」: 命令のカードと、その命令で動くロボットを、左から順にこま送りで並べる
 * 前に進む・前に進む・前に進む・右に曲がる。右を向いて進んできたロボットが、右に曲がって、画面のこちら（児童）を向く
 * 横向きのロボットの後ろに短い線を引き、進んでいることを示す
 */
const STEPS: readonly { card: PixelIconName; pose: RobotPose }[] = [
	{ card: "arrowUp", pose: "side" },
	{ card: "arrowUp", pose: "side" },
	{ card: "arrowUp", pose: "side" },
	{ card: "turnRight", pose: "awake" },
];

const STEP_CELL = 5;

export function HeroSteps() {
	return (
		<div className={classes.steps}>
			{STEPS.map(({ card, pose }, index) => (
				// こまは並びが変わらないので、順番をkeyにする
				<div key={index} className={classes.step}>
					<span className={`${classes.card} ${labStyles.framed}`}>
						<PixelIcon name={card} size={27} />
					</span>
					<span className={classes.stepRobot}>
						{pose === "side" && <MotionLines />}
						<PixelRobot cell={STEP_CELL} pose={pose} />
					</span>
				</div>
			))}
			<div className={classes.floor} aria-hidden />
		</div>
	);
}

// 進んでいることを示す短い線（ロボットの後ろ。キャタピラの高さに3本）
function MotionLines() {
	const { height } = robotSize("side");
	return (
		<svg
			className={classes.motion}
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
