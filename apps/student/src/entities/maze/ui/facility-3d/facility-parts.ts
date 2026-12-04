/*
 * 「ロボットの試験場」の見た目の試作（UI設計の先行作業。仕様書README.mdの「迷路の3D」の表とは別の見た目）
 * すべてのマスを、試験場にある物で作る
 * - 床: 継ぎ目とボルトのあるコンクリートのパネル。継ぎ目がそのままマス目になる
 * - 壁: 打ちっぱなしのコンクリートのブロック（型枠の継ぎ目とセパ穴）
 * - 穴: 黄色と黒の縞で囲った落とし穴
 * - スタート: 床に塗った発進位置の印
 * - ゴール: 充電ステーション（光る輪の台と、その上に浮かぶ円柱の電池。電池の印を円柱に起こした形）
 * - テレポート: 階を移るエレベーター
 * - 鍵: カードキー
 * 色は安全色（JIS Z 9103）の役割にそろえる。緑は進んでよい・ゴール、黄と黒は注意、青は指示
 */
import {
	BackSide,
	BoxGeometry,
	CanvasTexture,
	CylinderGeometry,
	LatheGeometry,
	DoubleSide,
	ExtrudeGeometry,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Path,
	RepeatWrapping,
	RingGeometry,
	SRGBColorSpace,
	Shape,
	ShapeGeometry,
	Vector2,
} from "three";
import type { Material } from "three";

import { WALL_HEIGHT } from "../../lib/scene-layout";

// 各階の床の厚み。パネルを厚くして、階が一枚の床の板に見えるようにする
export const DECK = 0.3;

// 色

const PANEL = "#dde1e5";
const WALL = "#a2a9b1";
const PAINT_BLUE = "#1c6dd0";
const SIGNAL_GREEN = "#2fd36b";
const HAZARD_YELLOW = "#f5c400";
const HAZARD_BLACK = "#1d2126";
export const LIFT_UP = "#ffb627";
export const LIFT_DOWN = "#4dabf7";

// 形

function squareRing(outer: number, inner: number): ShapeGeometry {
	const o = outer / 2;
	const i = inner / 2;
	const shape = new Shape().moveTo(-o, -o).lineTo(o, -o).lineTo(o, o).lineTo(-o, o).closePath();
	shape.holes.push(new Path().moveTo(-i, -i).lineTo(-i, i).lineTo(i, i).lineTo(i, -i).closePath());
	return new ShapeGeometry(shape);
}

function flat<T extends ShapeGeometry | RingGeometry>(geometry: T, height: number): T {
	geometry.rotateX(-Math.PI / 2).translate(0, height, 0);
	return geometry;
}

// 床のパネル。上面が原点の高さ
export const DECK_GEOMETRY = new BoxGeometry(1, DECK, 1).translate(0, -DECK / 2, 0);

// 壁のブロック。下は床のパネルの下面にそろえる
export const WALL_GEOMETRY = new BoxGeometry(1, WALL_HEIGHT + DECK, 1).translate(
	0,
	(WALL_HEIGHT - DECK) / 2,
	0,
);

/*
 * 落とし穴。床のパネルと同じ箱の上面だけを消し、内側に一回り小さい箱を裏返しで描いて、のぞき込める穴に見せる
 * 穴の縁は、パネルの色の細い枠と、その内側の黄色と黒の縞
 */
const PIT_OPENING = 0.7;
export const PIT_INNER_GEOMETRY = new BoxGeometry(PIT_OPENING, DECK - 0.03, PIT_OPENING).translate(
	0,
	-(DECK - 0.03) / 2,
	0,
);
export const PIT_RIM_GEOMETRY = flat(squareRing(1, 0.9), 0.002);
export const PIT_HAZARD_GEOMETRY = flat(squareRing(0.9, PIT_OPENING), 0.003);

// スタート: 床に塗った四角い枠と、向きを示す「＜」の形の矢印
export const START_FRAME_GEOMETRY = flat(squareRing(0.86, 0.76), 0.004);

// 矢印は+xを向き、床に寝かせる（向きは置くときにy軸まわりに回す）
function chevronShape(): Shape {
	return new Shape()
		.moveTo(0.3, 0)
		.lineTo(-0.05, 0.3)
		.lineTo(-0.2, 0.3)
		.lineTo(0.15, 0)
		.lineTo(-0.2, -0.3)
		.lineTo(-0.05, -0.3)
		.closePath();
}
export const START_GEOMETRY = new ShapeGeometry(chevronShape())
	.rotateX(-Math.PI / 2)
	.translate(0, 0.01, 0);

// マスの上に浮かせる印（エレベーターの看板・充電の電池）の真ん中の高さ。壁の上にそろえて、印どうしの高さもそろえる
export const MARKER_HEIGHT = WALL_HEIGHT + 0.38;

/*
 * ゴール: 充電ステーション。床に置いた円い台と光る輪、その上に浮かぶ電池
 * 電池は、電池の印（黒い枠の中に緑の目盛りが3つ）をそのまま円柱に起こした形にする
 * - 黒い筒の手前を縦長の窓に切り抜き、窓の縁が枠に見えるようにする。上下に厚いふた、上に＋極
 * - 筒の中に、緑に光る円盤を3枚、すき間をあけて積む。すき間からは筒の内側（黒）が見える
 * - 窓をいつもカメラに向け、少し後ろに倒して、上のふたと筒の丸みが見えるようにする
 */
export const GOAL_PAD_GEOMETRY = new CylinderGeometry(0.33, 0.35, 0.05, 40).translate(0, 0.025, 0);
export const GOAL_RING_GEOMETRY = flat(new RingGeometry(0.19, 0.26, 48), 0.052);
const BATTERY_RADIUS = 0.17;
const BATTERY_WALL = 0.045;
const BATTERY_INNER = 0.36;
const BATTERY_CAP = 0.06;
const BATTERY_GAP = 0.03;
// 窓の幅（角度）。広すぎると左右の枠が細くなって、電池の印に見えなくなる
const WINDOW_ANGLE = (100 * Math.PI) / 180;
const BATTERY_SEGMENTS = 64;

/*
 * 窓のある筒。輪の一部（窓を除いた残り）の形を縦に押し出し、縁を丸める
 * 形の平面を横に寝かせると、形の-y（角度-90度）が手前（+z）に来るので、窓をその向きに開ける
 */
const windowStart = -Math.PI / 2 + WINDOW_ANGLE / 2;
const windowEnd = -Math.PI / 2 - WINDOW_ANGLE / 2 + Math.PI * 2;
const shellShape = new Shape()
	.absarc(0, 0, BATTERY_RADIUS, windowStart, windowEnd, false)
	.absarc(0, 0, BATTERY_RADIUS - BATTERY_WALL, windowEnd, windowStart, true);
export const BATTERY_SHELL_GEOMETRY = new ExtrudeGeometry(shellShape, {
	depth: BATTERY_INNER,
	bevelEnabled: true,
	bevelSize: 0.008,
	bevelThickness: 0.008,
	bevelSegments: 2,
	curveSegments: BATTERY_SEGMENTS,
})
	.rotateX(-Math.PI / 2)
	.translate(0, -BATTERY_INNER / 2, 0);

// 上下の厚いふた。角を丸めた円盤（断面を回して作る）
function capProfile(bottom: number): Vector2[] {
	const top = bottom + BATTERY_CAP;
	const round = 0.018;
	return [
		[0, bottom],
		[BATTERY_RADIUS - round, bottom],
		[BATTERY_RADIUS, bottom + round],
		[BATTERY_RADIUS, top - round],
		[BATTERY_RADIUS - round, top],
		[0, top],
	].map(([x, y]) => new Vector2(x, y));
}
export const BATTERY_TOP_CAP_GEOMETRY = new LatheGeometry(
	capProfile(BATTERY_INNER / 2),
	BATTERY_SEGMENTS,
);
export const BATTERY_BOTTOM_CAP_GEOMETRY = new LatheGeometry(
	capProfile(-BATTERY_INNER / 2 - BATTERY_CAP),
	BATTERY_SEGMENTS,
);
// ＋極。電池の印と同じく、幅は電池の4割ほど
const TERMINAL_BOTTOM = BATTERY_INNER / 2 + BATTERY_CAP;
export const BATTERY_TERMINAL_GEOMETRY = new LatheGeometry(
	[
		[0, TERMINAL_BOTTOM],
		[0.07, TERMINAL_BOTTOM],
		[0.07, TERMINAL_BOTTOM + 0.035],
		[0.06, TERMINAL_BOTTOM + 0.048],
		[0, TERMINAL_BOTTOM + 0.048],
	].map(([x, y]) => new Vector2(x, y)),
	BATTERY_SEGMENTS,
);

// 目盛りの円盤。筒の内側より少し細くし、上下と間にすき間をあけて3枚積む
const CELL_HEIGHT = (BATTERY_INNER - BATTERY_GAP * 4) / 3;
export const BATTERY_CELL_GEOMETRY = new CylinderGeometry(
	BATTERY_RADIUS - BATTERY_WALL - 0.014,
	BATTERY_RADIUS - BATTERY_WALL - 0.014,
	CELL_HEIGHT,
	BATTERY_SEGMENTS,
);
// 目盛りの円盤の真ん中の高さ（電池の真ん中から）。下から順に積む
export const BATTERY_CELL_OFFSETS = [-1, 0, 1].map((step) => step * (CELL_HEIGHT + BATTERY_GAP));
/*
 * 目盛りの間をふさぐ黒い円盤。電池の印の「目盛りのすき間」に当たる
 * すき間を空けたままだと、斜め上から見たときに円盤の上の面がすき間を隠して、3つがつながって見える
 */
export const BATTERY_SPACER_GEOMETRY = new CylinderGeometry(
	BATTERY_RADIUS - BATTERY_WALL - 0.014,
	BATTERY_RADIUS - BATTERY_WALL - 0.014,
	BATTERY_GAP,
	BATTERY_SEGMENTS,
);
export const BATTERY_SPACER_OFFSETS = [-0.5, 0.5].map((step) => step * (CELL_HEIGHT + BATTERY_GAP));
// マスの上に浮かせる印（電池・エレベーターのボタン）は、カメラが斜め上から見下ろすので、少し後ろに倒して表を向ける
export const MARKER_TILT = -0.35;

// テレポート: エレベーター。鉄の床板、四隅の柱、上の枠、その上に上下の印の看板。枠の上は壁の上にそろえる
const RAIL_HEIGHT = WALL_HEIGHT;
const BEAM = 0.06;
export const LIFT_RAIL_OFFSET = 0.41;
export const LIFT_PLATE_GEOMETRY = new BoxGeometry(0.88, 0.05, 0.88).translate(0, 0.025, 0);
export const LIFT_RAIL_GEOMETRY = new BoxGeometry(BEAM, RAIL_HEIGHT, BEAM).translate(
	0,
	RAIL_HEIGHT / 2,
	0,
);
export const LIFT_BEAM_X_GEOMETRY = new BoxGeometry(0.88, BEAM, BEAM).translate(
	0,
	RAIL_HEIGHT - BEAM / 2,
	0,
);
export const LIFT_BEAM_Z_GEOMETRY = new BoxGeometry(BEAM, BEAM, 0.88).translate(
	0,
	RAIL_HEIGHT - BEAM / 2,
	0,
);
export const LIFT_RAIL_POSITIONS: [number, number, number][] = [
	[-LIFT_RAIL_OFFSET, 0, -LIFT_RAIL_OFFSET],
	[LIFT_RAIL_OFFSET, 0, -LIFT_RAIL_OFFSET],
	[-LIFT_RAIL_OFFSET, 0, LIFT_RAIL_OFFSET],
	[LIFT_RAIL_OFFSET, 0, LIFT_RAIL_OFFSET],
];

/*
 * エレベーターのボタン。2Dの印（暗い角丸の四角に▲・▼）を、そのまま立体に起こす
 * - 暗い角丸のボタンの本体を、一回り大きい鉄の縁にはめる
 * - 三角は本体の表から少し浮き出させ、光らせる
 * - 三角は底の側が重く見えるので、重心と範囲の中央の差の半分だけ、とがった側へずらす（2Dの印と同じ）
 */
function roundedSquare(size: number, radius: number): Shape {
	const h = size / 2;
	return new Shape()
		.moveTo(-h + radius, -h)
		.lineTo(h - radius, -h)
		.quadraticCurveTo(h, -h, h, -h + radius)
		.lineTo(h, h - radius)
		.quadraticCurveTo(h, h, h - radius, h)
		.lineTo(-h + radius, h)
		.quadraticCurveTo(-h, h, -h, h - radius)
		.lineTo(-h, -h + radius)
		.quadraticCurveTo(-h, -h, -h + radius, -h);
}

const BUTTON_DEPTH = 0.08;
const BUTTON_BEVEL = 0.015;
export const LIFT_BUTTON_GEOMETRY = new ExtrudeGeometry(roundedSquare(0.42, 0.09), {
	depth: BUTTON_DEPTH,
	bevelEnabled: true,
	bevelSize: BUTTON_BEVEL,
	bevelThickness: BUTTON_BEVEL,
	bevelSegments: 3,
	curveSegments: 8,
}).translate(0, 0, -BUTTON_DEPTH / 2);
export const LIFT_BEZEL_GEOMETRY = new ExtrudeGeometry(roundedSquare(0.54, 0.13), {
	depth: 0.05,
	bevelEnabled: true,
	bevelSize: 0.012,
	bevelThickness: 0.012,
	bevelSegments: 3,
	curveSegments: 8,
}).translate(0, 0, -BUTTON_DEPTH / 2 - 0.05);

const ARROW_WIDTH = 0.24;
const ARROW_HEIGHT = 0.2;
const ARROW_SHIFT = (ARROW_HEIGHT * (2 / 3 - 1 / 2)) / 2;
function arrowGeometry(up: boolean): ExtrudeGeometry {
	const sign = up ? 1 : -1;
	const center = sign * ARROW_SHIFT;
	const shape = new Shape()
		.moveTo(0, center + (sign * ARROW_HEIGHT) / 2)
		.lineTo(ARROW_WIDTH / 2, center - (sign * ARROW_HEIGHT) / 2)
		.lineTo(-ARROW_WIDTH / 2, center - (sign * ARROW_HEIGHT) / 2)
		.closePath();
	return new ExtrudeGeometry(shape, {
		depth: 0.035,
		bevelEnabled: true,
		bevelSize: 0.008,
		bevelThickness: 0.008,
		bevelSegments: 2,
	}).translate(0, 0, BUTTON_DEPTH / 2 + BUTTON_BEVEL - 0.01);
}
export const LIFT_ARROW_UP_GEOMETRY = arrowGeometry(true);
export const LIFT_ARROW_DOWN_GEOMETRY = arrowGeometry(false);

// 鍵: カードキー。床に光る輪を描き、その上に傾けて浮かせる
export const KEY_CARD_GEOMETRY = new BoxGeometry(0.5, 0.32, 0.03);
export const KEY_SPOT_GEOMETRY = flat(new RingGeometry(0.2, 0.24, 40), 0.004);
export const KEY_CARD_HEIGHT = 0.5;
// カメラ（手前の斜め上）に表を向けつつ、少しひねって厚みを見せる
export const KEY_CARD_ROTATION: [number, number, number] = [-0.75, 0.35, 0.12];

// 模様

// 毎回同じ模様になるように、決まった並びの乱数で描く
function pseudoRandom(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state * 1103515245 + 12345) % 2147483648;
		return state / 2147483648;
	};
}

function canvas2d(width: number, height = width): [HTMLCanvasElement, CanvasRenderingContext2D] {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (context === null) throw new Error("2Dの描画ができない");
	return [canvas, context];
}

function toTexture(canvas: HTMLCanvasElement): CanvasTexture {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}

// コンクリートのむら。大きくぼやけた明暗をうすく重ねる
function mottle(context: CanvasRenderingContext2D, width: number, height: number, seed: number) {
	const random = pseudoRandom(seed);
	for (let i = 0; i < 16; i++) {
		const x = random() * width;
		const y = random() * height;
		const radius = (0.15 + random() * 0.3) * Math.max(width, height);
		const dark = random() > 0.5;
		const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
		gradient.addColorStop(0, dark ? "rgba(0,0,0,0.025)" : "rgba(255,255,255,0.04)");
		gradient.addColorStop(1, "rgba(0,0,0,0)");
		context.fillStyle = gradient;
		context.fillRect(0, 0, width, height);
	}
}

// コンクリートのざらつき
function speckle(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	seed: number,
	count: number,
) {
	const random = pseudoRandom(seed);
	for (let i = 0; i < count; i++) {
		const shade = Math.floor(random() * 40) - 20;
		context.fillStyle =
			shade > 0 ? `rgba(255,255,255,${shade / 160})` : `rgba(0,0,0,${-shade / 160})`;
		const dot = random() > 0.85 ? 3 : 2;
		context.fillRect(random() * width, random() * height, dot, dot);
	}
}

// 丸い穴やボルト。暗い縁と、左上の明るい点で立体に見せる
function dimple(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
	context.fillStyle = "rgba(0,0,0,0.28)";
	context.beginPath();
	context.arc(x, y, radius, 0, Math.PI * 2);
	context.fill();
	context.fillStyle = "rgba(0,0,0,0.22)";
	context.beginPath();
	context.arc(x + 1, y + 1, radius * 0.55, 0, Math.PI * 2);
	context.fill();
	context.fillStyle = "rgba(255,255,255,0.5)";
	context.beginPath();
	context.arc(x - radius * 0.35, y - radius * 0.35, radius * 0.3, 0, Math.PI * 2);
	context.fill();
}

function bolt(context: CanvasRenderingContext2D, x: number, y: number) {
	context.fillStyle = "#9aa2aa";
	context.beginPath();
	context.arc(x, y, 7, 0, Math.PI * 2);
	context.fill();
	context.fillStyle = "#c9cfd5";
	context.beginPath();
	context.arc(x - 1.5, y - 1.5, 4, 0, Math.PI * 2);
	context.fill();
	context.strokeStyle = "rgba(0,0,0,0.35)";
	context.lineWidth = 1.5;
	context.beginPath();
	context.arc(x, y, 7, 0, Math.PI * 2);
	context.stroke();
}

// 床のパネルの上面。外周を濃くし、その内側に明るい線を引いて、面取りした縁に見せる。四隅にボルト
function panelTexture(): CanvasTexture {
	const size = 256;
	const [canvas, context] = canvas2d(size);
	context.fillStyle = PANEL;
	context.fillRect(0, 0, size, size);
	mottle(context, size, size, 3);
	speckle(context, size, size, 5, 1600);
	context.strokeStyle = "#8c949c";
	context.lineWidth = 6;
	context.strokeRect(3, 3, size - 6, size - 6);
	context.strokeStyle = "rgba(255,255,255,0.6)";
	context.lineWidth = 3;
	context.strokeRect(8.5, 8.5, size - 17, size - 17);
	const inset = 26;
	for (const [x, y] of [
		[inset, inset],
		[size - inset, inset],
		[inset, size - inset],
		[size - inset, size - inset],
	] as const) {
		bolt(context, x, y);
	}
	return toTexture(canvas);
}

// 床のパネルの側面。下の縁だけ少し濃くして、床の板の厚みに見せる
function deckSideTexture(): CanvasTexture {
	const width = 256;
	const height = Math.round(width * DECK);
	const [canvas, context] = canvas2d(width, height);
	context.fillStyle = "#c4c9ce";
	context.fillRect(0, 0, width, height);
	speckle(context, width, height, 11, 500);
	context.fillStyle = "rgba(0,0,0,0.18)";
	context.fillRect(0, height - 4, width, 4);
	return toTexture(canvas);
}

/*
 * 壁の側面（打ちっぱなしのコンクリート）。型枠の継ぎ目を面の縁に、セパ穴を2列2段に置く
 * 隣の壁との継ぎ目がマス目になり、ブロックを積んだように見える
 */
function wallSideTexture(): CanvasTexture {
	const width = 256;
	const height = Math.round(width * (WALL_HEIGHT + DECK));
	const [canvas, context] = canvas2d(width, height);
	context.fillStyle = WALL;
	context.fillRect(0, 0, width, height);
	mottle(context, width, height, 17);
	speckle(context, width, height, 19, 1800);
	context.strokeStyle = "rgba(0,0,0,0.2)";
	context.lineWidth = 4;
	context.strokeRect(2, 2, width - 4, height - 4);
	// 床のパネルの厚みの線（壁の足元）
	context.fillStyle = "rgba(0,0,0,0.12)";
	context.fillRect(0, height - Math.round(width * DECK), width, 3);
	const top = height - Math.round(width * DECK);
	for (const x of [width * 0.25, width * 0.75]) {
		for (const y of [top * 0.28, top * 0.74]) {
			dimple(context, x, y, 7);
		}
	}
	return toTexture(canvas);
}

function wallTopTexture(): CanvasTexture {
	const size = 256;
	const [canvas, context] = canvas2d(size);
	context.fillStyle = "#d3d8dd";
	context.fillRect(0, 0, size, size);
	mottle(context, size, size, 23);
	speckle(context, size, size, 29, 1400);
	context.strokeStyle = "rgba(0,0,0,0.22)";
	context.lineWidth = 5;
	context.strokeRect(2.5, 2.5, size - 5, size - 5);
	return toTexture(canvas);
}

/*
 * 黄色と黒の斜めの縞。並べてもつなぎ目が出ないよう、縞の周期（32）で絵の大きさ（64）を割り切る
 * 縁の形は位置をそのまま模様の座標に使うので、繰り返して貼る
 */
function hazardTexture(): CanvasTexture {
	const size = 64;
	const [canvas, context] = canvas2d(size);
	context.fillStyle = HAZARD_BLACK;
	context.fillRect(0, 0, size, size);
	context.fillStyle = HAZARD_YELLOW;
	for (let a = -size; a <= size * 2; a += 32) {
		context.beginPath();
		context.moveTo(a, 0);
		context.lineTo(a + 16, 0);
		context.lineTo(a + 16 - size, size);
		context.lineTo(a - size, size);
		context.closePath();
		context.fill();
	}
	const texture = toTexture(canvas);
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.repeat.set(3, 3);
	return texture;
}

// エレベーターの床板（縞鋼板）。滑り止めの短い突起を、向きを交互に変えて並べる
function treadTexture(): CanvasTexture {
	const size = 256;
	const [canvas, context] = canvas2d(size);
	context.fillStyle = "#8d97a2";
	context.fillRect(0, 0, size, size);
	const step = 32;
	context.lineCap = "round";
	for (let y = step / 2; y < size; y += step) {
		for (let x = step / 2; x < size; x += step) {
			const flip = ((x + y) / step) % 2 === 0 ? 1 : -1;
			context.lineWidth = 5;
			context.strokeStyle = "rgba(0,0,0,0.25)";
			context.beginPath();
			context.moveTo(x - 6 + 1, y - 6 * flip + 1);
			context.lineTo(x + 6 + 1, y + 6 * flip + 1);
			context.stroke();
			context.strokeStyle = "rgba(255,255,255,0.45)";
			context.beginPath();
			context.moveTo(x - 6, y - 6 * flip);
			context.lineTo(x + 6, y + 6 * flip);
			context.stroke();
		}
	}
	context.strokeStyle = HAZARD_YELLOW;
	context.lineWidth = 10;
	context.strokeRect(5, 5, size - 10, size - 10);
	return toTexture(canvas);
}

// カードキーの表と裏。白いカードに、青の帯と金色のICチップ
function keyCardTexture(): CanvasTexture {
	const width = 256;
	const height = 166;
	const [canvas, context] = canvas2d(width, height);
	context.fillStyle = "#f6f8fa";
	context.fillRect(0, 0, width, height);
	context.fillStyle = PAINT_BLUE;
	context.fillRect(0, 0, width, 46);
	context.fillStyle = "#ffffff";
	context.fillRect(20, 18, 54, 10);
	context.fillStyle = "#d9a93a";
	context.beginPath();
	context.roundRect(24, 72, 56, 44, 6);
	context.fill();
	context.strokeStyle = "rgba(90,60,0,0.45)";
	context.lineWidth = 2;
	context.beginPath();
	context.moveTo(24, 94);
	context.lineTo(80, 94);
	context.moveTo(52, 72);
	context.lineTo(52, 116);
	context.stroke();
	context.fillStyle = "#c9d1d9";
	for (const [y, w] of [
		[78, 120],
		[100, 90],
		[122, 104],
	] as const) {
		context.fillRect(108, y, w, 9);
	}
	return toTexture(canvas);
}

// 材質

export type FacilityMaterials = {
	deck: Material[];
	pitShell: Material[];
	pitInner: MeshStandardMaterial;
	pitRim: MeshStandardMaterial;
	pitHazard: MeshStandardMaterial;
	wall: Material[];
	startPaint: MeshStandardMaterial;
	goalPad: MeshStandardMaterial;
	goalRing: MeshStandardMaterial;
	batteryFrame: MeshStandardMaterial;
	batteryCell: MeshStandardMaterial;
	liftPlate: Material[];
	liftRail: MeshStandardMaterial;
	liftButton: MeshStandardMaterial;
	liftBezel: MeshStandardMaterial;
	liftArrowUp: MeshStandardMaterial;
	liftArrowDown: MeshStandardMaterial;
	keyCard: Material[];
	keySpot: MeshStandardMaterial;
};

const PANEL_TEXTURE = panelTexture();
const DECK_SIDE_TEXTURE = deckSideTexture();
const WALL_SIDE_TEXTURE = wallSideTexture();
const WALL_TOP_TEXTURE = wallTopTexture();
const HAZARD_TEXTURE = hazardTexture();
const TREAD_TEXTURE = treadTexture();
const KEY_CARD_TEXTURE = keyCardTexture();

// 箱の面の並びは +x, -x, +y（上）, -y（下）, +z, -z
function boxFaces(side: Material, top: Material, bottom: Material = side): Material[] {
	return [side, side, top, bottom, side, side];
}

function createMaterials(opacity: number): FacilityMaterials {
	// 透かす階も深さは書き込む（同じ階の壁の裏側の面まで透けて見えると、形が分かりにくい）
	const common = { transparent: opacity < 1, opacity };
	const panel = new MeshStandardMaterial({ ...common, map: PANEL_TEXTURE, roughness: 0.9 });
	const deckSide = new MeshStandardMaterial({ ...common, map: DECK_SIDE_TEXTURE, roughness: 0.9 });
	const wallSide = new MeshStandardMaterial({ ...common, map: WALL_SIDE_TEXTURE, roughness: 0.92 });
	const wallTop = new MeshStandardMaterial({ ...common, map: WALL_TOP_TEXTURE, roughness: 0.92 });
	const steel = new MeshStandardMaterial({
		...common,
		color: "#6c7682",
		metalness: 0.6,
		roughness: 0.45,
	});
	const tread = new MeshStandardMaterial({
		...common,
		map: TREAD_TEXTURE,
		metalness: 0.5,
		roughness: 0.5,
	});
	const cardEdge = new MeshStandardMaterial({ ...common, color: "#d4dae0", roughness: 0.4 });
	const card = new MeshStandardMaterial({ ...common, map: KEY_CARD_TEXTURE, roughness: 0.35 });

	return {
		deck: boxFaces(deckSide, panel),
		pitShell: boxFaces(deckSide, new MeshBasicMaterial({ visible: false })),
		pitInner: new MeshStandardMaterial({
			...common,
			color: "#2c3136",
			roughness: 1,
			side: BackSide,
		}),
		pitRim: new MeshStandardMaterial({ ...common, color: "#c8cdd2", roughness: 0.9 }),
		pitHazard: new MeshStandardMaterial({ ...common, map: HAZARD_TEXTURE, roughness: 0.7 }),
		wall: boxFaces(wallSide, wallTop),
		startPaint: new MeshStandardMaterial({
			...common,
			color: PAINT_BLUE,
			emissive: PAINT_BLUE,
			emissiveIntensity: 0.25,
			roughness: 0.6,
		}),
		goalPad: new MeshStandardMaterial({
			...common,
			color: "#2b3036",
			metalness: 0.5,
			roughness: 0.45,
		}),
		goalRing: new MeshStandardMaterial({
			...common,
			color: "#1f9d4f",
			emissive: SIGNAL_GREEN,
			emissiveIntensity: 1.1,
			toneMapped: false,
		}),
		batteryFrame: new MeshStandardMaterial({
			...common,
			color: "#2b3036",
			metalness: 0.4,
			roughness: 0.4,
			// 窓から筒の内側の面も見えるので両面を描く
			side: DoubleSide,
		}),
		batteryCell: new MeshStandardMaterial({
			...common,
			color: "#1f9d4f",
			emissive: SIGNAL_GREEN,
			emissiveIntensity: 1,
			toneMapped: false,
		}),
		liftPlate: boxFaces(steel, tread),
		liftRail: new MeshStandardMaterial({
			...common,
			color: "#4f5966",
			metalness: 0.6,
			roughness: 0.4,
		}),
		liftButton: new MeshStandardMaterial({
			...common,
			color: "#141a21",
			metalness: 0.3,
			roughness: 0.4,
		}),
		liftBezel: new MeshStandardMaterial({
			...common,
			color: "#9aa3ad",
			metalness: 0.5,
			roughness: 0.35,
		}),
		liftArrowUp: new MeshStandardMaterial({
			...common,
			color: LIFT_UP,
			emissive: LIFT_UP,
			emissiveIntensity: 0.9,
			toneMapped: false,
		}),
		liftArrowDown: new MeshStandardMaterial({
			...common,
			color: LIFT_DOWN,
			emissive: LIFT_DOWN,
			emissiveIntensity: 0.9,
			toneMapped: false,
		}),
		keyCard: [cardEdge, cardEdge, cardEdge, cardEdge, card, card],
		keySpot: new MeshStandardMaterial({
			...common,
			color: PAINT_BLUE,
			emissive: LIFT_DOWN,
			emissiveIntensity: 0.9,
			toneMapped: false,
		}),
	};
}

// いちばん下の階と、その上に重ねて少し透かす階
export const SOLID_FACILITY = createMaterials(1);
export const SEE_THROUGH_FACILITY = createMaterials(0.6);
// プレイ画面で、ロボットがいない階（透明に近づける）
export const FADED_FACILITY = createMaterials(0.15);
