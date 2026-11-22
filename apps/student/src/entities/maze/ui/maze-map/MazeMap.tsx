/*
 * 迷路の2D（仕様書README.mdの「迷路の2D（エディタとミニマップで共通）」）
 * エディタのマス目と道具のアイコン、ホームの「自分の迷路」のミニマップ、プレイ画面の右上のミニマップで使う
 * SVGで描き、拡大しても崩れないようにする。1マスを1の大きさにして、迷路の一辺をviewBoxにする
 *
 * UI設計の先行作業の試作: マスの見た目を「ロボットの試験場」の3D（facility-3d）に合わせる
 * 3Dの物は、誰でも知っている印をデフォルメして立体にしたものなので、2Dでは元の印に戻して描く。色も3Dと同じ値を使う
 * - 床: 明るい灰色のパネル。継ぎ目でマス目が分かる
 * - 壁: 濃い灰色のブロック
 * - 穴: 黄色と黒の縞の枠と、暗い穴（落とし穴）
 * - スタート: 床に塗った青い四角の枠と「＜」
 * - ゴール: 電池の印（黒い枠に緑の目盛り3つと＋極）
 * - 上へ・下へテレポート: 暗い看板に▲（橙）・▼（青）。エレベーターのボタンと同じ印
 * - 鍵: カードキー（白いカードに青い帯と金色のチップ）
 * ミニマップでは1マスが20px前後になるので、細かい模様（ボルト・縞の細かさ）は描かない
 */
import type { Cell, Direction, Maze } from "@kasane/core";
import { memo } from "react";

import { START_CHEVRONS } from "../../lib/start-chevrons";

// 3Dの試験場（facility-3d/facility-parts.ts）と同じ色
const COLORS = {
	floor: "#dde1e5",
	seam: "#a9b1b9",
	wall: "#5f6871",
	wallEdge: "#7c858e",
	pit: "#262b30",
	hazardYellow: "#f5c400",
	hazardBlack: "#1d2126",
	paintBlue: "#1c6dd0",
	graphite: "#2b3036",
	signalGreen: "#2fd36b",
	sign: "#141a21",
	liftUp: "#ffb627",
	liftDown: "#4dabf7",
	card: "#f6f8fa",
	cardEdge: "#c9d1d9",
	chip: "#d9a93a",
	robot: "#f76707",
	robotEdge: "#ffffff",
} as const;

// プレイ画面で、ロボットの位置と向きを重ねて描く
export type MapRobot = { x: number; y: number; direction: Direction };

type Props = {
	maze: Maze;
	// 描く階（0が1階）
	layer: number;
	robot?: MapRobot;
	className?: string;
};

// ホームでは迷路の数だけ並ぶので、迷路が変わらなければ描き直さない
export const MazeMap = memo(function MazeMap({ maze, layer, robot, className }: Props) {
	const rows = maze.layers[layer] ?? [];
	const size = rows.length;

	return (
		<svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden>
			{rows.map((cells, y) =>
				cells.map((cell, x) => (
					// マスは並びが変わらないので、位置をkeyにする
					<g key={`${y}-${x}`} transform={`translate(${x} ${y})`}>
						<MapCell cell={cell} startDirection={maze.startDirection} />
					</g>
				)),
			)}
			{robot !== undefined && <RobotMark robot={robot} />}
		</svg>
	);
});

type CellIconProps = {
	cell: Cell;
	// スタートの矢印の向き
	startDirection?: Direction;
	className?: string;
};

// 1マスだけを、迷路の2Dと同じ見た目で描く（エディタの道具のアイコン）
export const CellIcon = memo(function CellIcon({
	cell,
	startDirection = "east",
	className,
}: CellIconProps) {
	return (
		<svg viewBox="0 0 1 1" className={className} aria-hidden>
			<MapCell cell={cell} startDirection={startDirection} />
		</svg>
	);
});

// 向きを、右（east）を0度とした時計回りの角度に直す表（SVGはyが下向き）
const ROBOT_ANGLES: Readonly<Record<Direction, number>> = {
	east: 0,
	south: 90,
	west: 180,
	north: 270,
};

// ロボットの位置と向き。マスの印と見分けがつくよう、白い縁のオレンジの丸に、向きを示す三角を載せる
function RobotMark({ robot }: { robot: MapRobot }) {
	return (
		<g
			transform={`translate(${robot.x} ${robot.y}) rotate(${ROBOT_ANGLES[robot.direction]} 0.5 0.5)`}
		>
			<circle
				cx={0.5}
				cy={0.5}
				r={0.34}
				fill={COLORS.robot}
				stroke={COLORS.robotEdge}
				strokeWidth={0.08}
			/>
			<path d="M0.74 0.5 L0.4 0.3 L0.4 0.7 Z" fill={COLORS.robotEdge} />
		</g>
	);
}

type MapCellProps = { cell: Cell; startDirection: Direction };

function MapCell({ cell, startDirection }: MapCellProps) {
	if (cell === "wall") return <WallBlock />;

	return (
		<>
			<FloorPanel />
			<CellMark cell={cell} startDirection={startDirection} />
		</>
	);
}

// 床のパネル。継ぎ目（隣のマスと共有する縁）でマス目が分かるようにする
function FloorPanel() {
	return <rect width={1} height={1} fill={COLORS.floor} stroke={COLORS.seam} strokeWidth={0.05} />;
}

// 壁のブロック。マスの端に少し明るい縁を引いて、隣の壁との継ぎ目に見せる（線がマスからはみ出さないよう、太さの半分だけ内側に引く）
const WALL_EDGE = 0.05;

function WallBlock() {
	return (
		<rect
			x={WALL_EDGE / 2}
			y={WALL_EDGE / 2}
			width={1 - WALL_EDGE}
			height={1 - WALL_EDGE}
			fill={COLORS.wall}
			stroke={COLORS.wallEdge}
			strokeWidth={WALL_EDGE}
		/>
	);
}

function CellMark({ cell, startDirection }: MapCellProps) {
	switch (cell) {
		case "hole":
			return <Pit />;
		case "start":
			return <StartMark direction={startDirection} />;
		case "goal":
			return <Battery />;
		case "key":
			return <CardKey />;
		case "teleportUp":
			return <LiftSign up />;
		case "teleportDown":
			return <LiftSign up={false} />;
		case "floor":
		case "wall":
			return null;
	}
}

/*
 * 落とし穴。黄色の枠に黒い四角を並べて、黄色と黒の縞に見せる（小さくても縞に見える太さ）。枠の内側は暗い穴
 * 黒い四角は、各辺に4つ（四隅を含む）を同じ間隔で並べ、上下左右で対称にする
 */
const PIT_OUTER = 0.08;
const PIT_BAND = 0.12;
// 各辺の黒い四角の置き場所。0.84の辺に、0.12の四角4つと0.12のすき間3つ
const PIT_STEPS = [0, 1, 2, 3].map((index) => PIT_OUTER + index * PIT_BAND * 2);
const PIT_BLOCKS = [
	...PIT_STEPS.map((x) => [x, PIT_OUTER] as const),
	...PIT_STEPS.map((x) => [x, 1 - PIT_OUTER - PIT_BAND] as const),
	...PIT_STEPS.slice(1, -1).map((y) => [PIT_OUTER, y] as const),
	...PIT_STEPS.slice(1, -1).map((y) => [1 - PIT_OUTER - PIT_BAND, y] as const),
];

function Pit() {
	const inner = PIT_OUTER + PIT_BAND;
	return (
		<>
			<rect
				x={PIT_OUTER}
				y={PIT_OUTER}
				width={1 - PIT_OUTER * 2}
				height={1 - PIT_OUTER * 2}
				fill={COLORS.hazardYellow}
			/>
			{PIT_BLOCKS.map(([x, y]) => (
				<rect
					key={`${x}-${y}`}
					x={x}
					y={y}
					width={PIT_BAND}
					height={PIT_BAND}
					fill={COLORS.hazardBlack}
				/>
			))}
			<rect x={inner} y={inner} width={1 - inner * 2} height={1 - inner * 2} fill={COLORS.pit} />
		</>
	);
}

// スタート。床に塗った青い四角の枠と、向きの「＜」
function StartMark({ direction }: { direction: Direction }) {
	const Chevron = START_CHEVRONS[direction];
	return (
		<>
			<rect
				x={0.08}
				y={0.08}
				width={0.84}
				height={0.84}
				fill="none"
				stroke={COLORS.paintBlue}
				strokeWidth={0.07}
			/>
			<Chevron x={0.2} y={0.2} size={0.6} color={COLORS.paintBlue} strokeWidth={3.5} />
		</>
	);
}

// ゴール。電池の印（黒い枠に、緑の目盛りを3つ積み、上に＋極）。3Dの充電ステーションの電池と同じ形
function Battery() {
	const cells = [0.3, 0.465, 0.63];
	return (
		<>
			<rect x={0.42} y={0.12} width={0.16} height={0.08} rx={0.02} fill={COLORS.graphite} />
			<rect x={0.28} y={0.18} width={0.44} height={0.7} rx={0.08} fill={COLORS.graphite} />
			{cells.map((y) => (
				<rect
					key={y}
					x={0.35}
					y={y}
					width={0.3}
					height={0.135}
					rx={0.02}
					fill={COLORS.signalGreen}
				/>
			))}
		</>
	);
}

// 鍵。カードキー（白いカードに青い帯と金色のチップ）
function CardKey() {
	return (
		<>
			<rect
				x={0.14}
				y={0.26}
				width={0.72}
				height={0.48}
				rx={0.07}
				fill={COLORS.card}
				stroke={COLORS.cardEdge}
				strokeWidth={0.03}
			/>
			<path
				d="M0.14 0.33 A0.07 0.07 0 0 1 0.21 0.26 L0.79 0.26 A0.07 0.07 0 0 1 0.86 0.33 L0.86 0.41 L0.14 0.41 Z"
				fill={COLORS.paintBlue}
			/>
			<rect x={0.22} y={0.5} width={0.18} height={0.14} rx={0.02} fill={COLORS.chip} />
		</>
	);
}

type LiftSignProps = { up: boolean };

/*
 * 三角（幅0.52・高さ0.44）。三角は底の側が重く見えるので、範囲の中央に置くと▲は下に、▼は上に寄って見える
 * 重心（底から高さの3分の1）と範囲の中央の差の半分だけ、とがった側へずらして、見た目で中央に置く
 */
const TRIANGLE_HEIGHT = 0.44;
const TRIANGLE_HALF_WIDTH = 0.26;
const TRIANGLE_SHIFT = (TRIANGLE_HEIGHT * (2 / 3 - 1 / 2)) / 2;

function trianglePath(up: boolean): string {
	const half = TRIANGLE_HEIGHT / 2;
	const center = up ? 0.5 - TRIANGLE_SHIFT : 0.5 + TRIANGLE_SHIFT;
	const tip = up ? center - half : center + half;
	const base = up ? center + half : center - half;
	return `M0.5 ${tip} L${0.5 + TRIANGLE_HALF_WIDTH} ${base} L${0.5 - TRIANGLE_HALF_WIDTH} ${base} Z`;
}

// テレポート。エレベーターの看板（暗い板に、上へは橙の▲、下へは青の▼）。3Dのエレベーターの上の看板と同じ印
function LiftSign({ up }: LiftSignProps) {
	return (
		<>
			<rect x={0.12} y={0.12} width={0.76} height={0.76} rx={0.14} fill={COLORS.sign} />
			<path d={trianglePath(up)} fill={up ? COLORS.liftUp : COLORS.liftDown} />
		</>
	);
}
