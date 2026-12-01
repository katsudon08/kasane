/*
 * 入口の背景の場面（「ロボットの試験場」の見た目の試作。UI設計の先行作業。developの昼の空の絵とは別）
 * 試験場の中で、主役のロボットが、奥の壁の「KASANE」の看板を積み上げている
 * - 床・壁・落とし穴・スタート・充電ステーションは、迷路の3D（試験場）の部品をそのまま使う
 *   アプリの中の迷路と同じ物が並んで、入口から同じ場所にいると分かるようにする
 * - 手前に、スタートから充電ステーションまでの短い試験のコースを置く。ロボットはスタートの印の上に立つ
 * - ロボットは、アプリの3Dのロボット（前身ProgPathのモデル）を、立方体で組み直したピクセル調にする
 *   大きさは迷路の中と同じく、1マスに収まる大きさにする
 * - 看板の文字は、3枚の層を少しずつずらして重ねる（KASANE＝重ね）。いちばん奥の層を壁に付ける
 * - いちばん手前の層は、まだ積み終えていない。Sの下半分のかぎの形が欠けていて、奥の層の水色が見える
 *   欠けた所へ、ロボットの頭の上から立方体が弧を描いて運ばれていく
 *   運ばれる立方体は、ロボットに近いほど転がっていて、欠けた所に近づくほど向きがそろう
 * - 形と色だけで見せる。ぼかし・四隅を暗くする処理・光の粒・逆光の光の玉は使わない（AIで作った絵のように見えるため）
 *   光は左手前の上から当て、上の面を明るく、横の面を少し暗くして、立方体の形を読ませる
 *   光がにじむのは、ロボットの目だけにする
 * - 明るくきれいな試験場にする（白いコンクリートと青。暗い工場にはしない）
 * - 16:9で書き出し、4:3に切り取られても文字とロボットが切れないよう、横幅の真ん中の4分の3に収める
 * - 文字は画面の上のほうに置き、ボタンを置く下のほう（手前の床）と、ダウンロードのボタンを置く右上には物を少なくする
 *   文字の上は、4:3に切り取られた画面でも、右上のダウンロードのボタンにかからない高さまで空ける
 * 書き出しはrender.tsが行う
 */
import {
	BoxGeometry,
	CanvasTexture,
	Color,
	DirectionalLight,
	Group,
	HemisphereLight,
	InstancedMesh,
	type Material,
	Mesh,
	MeshBasicMaterial,
	MeshLambertMaterial,
	MeshStandardMaterial,
	Object3D,
	PCFShadowMap,
	PerspectiveCamera,
	PlaneGeometry,
	SRGBColorSpace,
	Scene,
	Vector2,
	Vector3,
	WebGLRenderer,
} from "three";
import type { BufferGeometry } from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import {
	BATTERY_BOTTOM_CAP_GEOMETRY,
	BATTERY_CELL_GEOMETRY,
	BATTERY_CELL_OFFSETS,
	BATTERY_SHELL_GEOMETRY,
	BATTERY_SPACER_GEOMETRY,
	BATTERY_SPACER_OFFSETS,
	BATTERY_TERMINAL_GEOMETRY,
	BATTERY_TOP_CAP_GEOMETRY,
	DECK_GEOMETRY,
	GOAL_PAD_GEOMETRY,
	GOAL_RING_GEOMETRY,
	MARKER_HEIGHT,
	MARKER_TILT,
	PIT_HAZARD_GEOMETRY,
	PIT_INNER_GEOMETRY,
	PIT_RIM_GEOMETRY,
	SOLID_FACILITY,
	START_FRAME_GEOMETRY,
	WALL_GEOMETRY,
} from "../../src/entities/maze/ui/facility-3d/facility-parts";
import { START_GEOMETRY } from "../../src/entities/maze/ui/maze-3d/parts";

declare global {
	interface Window {
		// render.tsが、描き終えたことを知るため
		startBackgroundRendered?: boolean;
	}
}

const WHITE = "#ffffff";
const BLUE = "#1c7ed6";
const DEEP_BLUE = "#1452a8";
const SKY_BLUE = "#74c0fc";
// 試験場の奥の空気の色。迷路の3Dの背景（明るい灰色）にそろえる
const AIR = "#e9eef3";
/*
 * 光をにじませる明るさの境目。ロボットの目だけを、この明るさより明るい色にする
 * 白い面（文字・ロボットの体）と、充電ステーションの緑の光は、いちばん明るい所でもこれより暗い
 */
const GLOW_THRESHOLD = 1.2;

// 5×7のピクセルの字（#が立方体）
const FONT: Readonly<Record<string, readonly string[]>> = {
	K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
	A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
	S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
	N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
	E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
};

function shadowed<T extends Object3D>(object: T): T {
	object.traverse((child) => {
		if (child instanceof Mesh) {
			child.castShadow = true;
			child.receiveShadow = true;
		}
	});
	return object;
}

// 試験場の広さ（マス）。床は奥の壁まで敷き、左右と手前は画面の外まで続ける
const FLOOR_X = [-16, 16] as const;
const FLOOR_Z = [-7, 7] as const;
/*
 * 奥の壁の前の面の位置。明るい灰色の大きなパネルを張る
 * 迷路の壁（濃い灰色のブロック）と見分けられ、迷路の3Dの背景（明るい灰色）と同じ明るさになる
 * 継ぎ目だけにして、ボルトや模様は描かない（看板の文字と張り合わないように）
 */
const BACK_WALL_Z = -7.5;
const WALL_PANEL_WIDTH = 3;
const WALL_PANEL_HEIGHT = 2;
const WALL_PANEL_ROWS = 4;

type Cell = readonly [number, number];

/*
 * 手前の試験のコース（列x, 行z。zは手前ほど大きい）
 * スタートから充電ステーションまで、壁のブロックと落とし穴をよけて進む、迷路のひとまとまり
 * 画面の下の真ん中（ボタンの所）には置かない
 */
const START: Cell = [-1, 1];
const GOAL: Cell = [3, -1];
const PITS: readonly Cell[] = [[1, 0]];
const WALLS: readonly Cell[] = [
	[-3, 0],
	[-3, -1],
	[0, -2],
	[1, -2],
	[2, -2],
	[4, -1],
	[4, -2],
];

const sameCell = ([ax, az]: Cell, [bx, bz]: Cell) => ax === bx && az === bz;

// 同じ形の物を、マスの真ん中に並べる
function instances(
	geometry: BufferGeometry,
	material: Material | Material[],
	cells: readonly Cell[],
	y = 0,
): InstancedMesh {
	const mesh = new InstancedMesh(geometry, material, cells.length);
	const dummy = new Object3D();
	cells.forEach(([x, z], index) => {
		dummy.position.set(x, y, z);
		dummy.updateMatrix();
		mesh.setMatrixAt(index, dummy.matrix);
	});
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	return mesh;
}

// 奥の壁のパネルの面。明るい灰色に、縁の継ぎ目を細く描く（床のパネルの継ぎ目と同じ色）
function wallPanelTexture(): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 384;
	canvas.height = 256;
	const context = canvas.getContext("2d");
	if (context === null) throw new Error("canvasの2Dが使えない");
	context.fillStyle = "#e4e8ec";
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.strokeStyle = "#a9b1b9";
	context.lineWidth = 3;
	context.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 8;
	return texture;
}

function facility(): Group {
	const group = new Group();
	const materials = SOLID_FACILITY;

	// 床のパネル。落とし穴のマスには敷かない（穴の箱が床の代わりになる）
	const decks: Cell[] = [];
	for (let x = FLOOR_X[0]; x <= FLOOR_X[1]; x++) {
		for (let z = FLOOR_Z[0]; z <= FLOOR_Z[1]; z++) {
			if (!PITS.some((pit) => sameCell(pit, [x, z]))) decks.push([x, z]);
		}
	}
	group.add(instances(DECK_GEOMETRY, materials.deck, decks));

	// 奥の壁。継ぎ目の線を描いた明るいパネルを、床の端から端まで張る
	const columns = Math.ceil((FLOOR_X[1] - FLOOR_X[0]) / WALL_PANEL_WIDTH) + 1;
	const panels = new InstancedMesh(
		new PlaneGeometry(WALL_PANEL_WIDTH, WALL_PANEL_HEIGHT),
		new MeshStandardMaterial({ map: wallPanelTexture(), roughness: 0.9 }),
		columns * WALL_PANEL_ROWS,
	);
	const dummy = new Object3D();
	let index = 0;
	for (let column = 0; column < columns; column++) {
		for (let row = 0; row < WALL_PANEL_ROWS; row++) {
			dummy.position.set(
				FLOOR_X[0] + (column + 0.5) * WALL_PANEL_WIDTH - 0.5,
				(row + 0.5) * WALL_PANEL_HEIGHT,
				BACK_WALL_Z,
			);
			dummy.updateMatrix();
			panels.setMatrixAt(index++, dummy.matrix);
		}
	}
	panels.receiveShadow = true;
	group.add(panels);

	// コースの壁
	group.add(instances(WALL_GEOMETRY, materials.wall, WALLS));

	// 落とし穴: 上面のない床の箱、のぞき込める内側、パネルの色の縁、黄色と黒の縞
	group.add(instances(DECK_GEOMETRY, materials.pitShell, PITS));
	group.add(instances(PIT_INNER_GEOMETRY, materials.pitInner, PITS));
	group.add(instances(PIT_RIM_GEOMETRY, materials.pitRim, PITS));
	group.add(instances(PIT_HAZARD_GEOMETRY, materials.pitHazard, PITS));

	// スタート: 床に塗った四角い枠と、進む向き（奥）の矢印
	const start = new Group();
	start.position.set(START[0], 0, START[1]);
	start.add(new Mesh(START_FRAME_GEOMETRY, materials.startPaint));
	const arrow = new Mesh(START_GEOMETRY, materials.startPaint);
	arrow.rotation.y = Math.PI / 2;
	start.add(arrow);
	group.add(start);

	// 充電ステーション: 床の円い台と光る輪、その上に浮かぶ電池（電池の印を円柱に起こした形）
	const goal = new Group();
	goal.position.set(GOAL[0], 0, GOAL[1]);
	goal.add(new Mesh(GOAL_PAD_GEOMETRY, materials.goalPad));
	goal.add(new Mesh(GOAL_RING_GEOMETRY, materials.goalRing));
	const battery = new Group();
	battery.position.y = MARKER_HEIGHT;
	battery.name = "battery";
	const tilted = new Group();
	tilted.rotation.x = MARKER_TILT;
	for (const geometry of [
		BATTERY_SHELL_GEOMETRY,
		BATTERY_TOP_CAP_GEOMETRY,
		BATTERY_BOTTOM_CAP_GEOMETRY,
		BATTERY_TERMINAL_GEOMETRY,
	]) {
		tilted.add(new Mesh(geometry, materials.batteryFrame));
	}
	for (const offset of BATTERY_SPACER_OFFSETS) {
		const spacer = new Mesh(BATTERY_SPACER_GEOMETRY, materials.batteryFrame);
		spacer.position.y = offset;
		tilted.add(spacer);
	}
	for (const offset of BATTERY_CELL_OFFSETS) {
		const cell = new Mesh(BATTERY_CELL_GEOMETRY, materials.batteryCell);
		cell.position.y = offset;
		tilted.add(cell);
	}
	battery.add(tilted);
	goal.add(battery);
	group.add(shadowed(goal));

	return group;
}

const TITLE = "KASANE";
// 文字の1マスの大きさと、文字の真ん中の位置
const PIXEL = 0.2;
// 3枚の層のずらし方（1マスに対する割合）。奥の層ほど右下・奥へずらす
const LAYER_SHIFT = 0.34;
const LAYER_DEPTH = 1.1;
const CUBE_DEPTH = 0.9;
// いちばん奥の層の後ろの面を、壁の前の面に付ける
const WALL_FACE_Z = BACK_WALL_Z;
const TITLE_POSITION = new Vector3(
	0.3,
	2.08,
	WALL_FACE_Z + PIXEL * (LAYER_DEPTH * 2 + CUBE_DEPTH / 2),
);
/*
 * いちばん手前の層で、まだ積んでいないマス（列, 行）。2文字目のSの下半分のかぎの形（右の縦と下の段）
 * 1マスだけだと、欠けているのか分かりにくいので、まとまった形で欠けさせる
 * 先頭のマスへ、いま運んでいる
 */
const MISSING_CELLS: readonly Cell[] = [
	[12, 6],
	[13, 6],
	[14, 6],
	[15, 6],
	[16, 5],
	[16, 4],
];

// 文字の1マスの、文字の真ん中から見た位置（列は字の間の1列を含めて数える。行は上から）
function cellOffset(column: number, row: number): Vector3 {
	const columns = TITLE.length * 6 - 1;
	return new Vector3((column - (columns - 1) / 2) * PIXEL, (3 - row) * PIXEL, 0);
}

// 文字の立方体の形と色。前の面の色と、横の面の色を分けて、立方体の並びに見せる
function letterCube(front: Material, side: Material): [BoxGeometry, Material[]] {
	// BoxGeometryの面の順は、右・左・上・下・前・後ろ
	return [
		new BoxGeometry(PIXEL * 0.94, PIXEL * 0.94, PIXEL * CUBE_DEPTH),
		[side, side, side, side, front, side],
	];
}

// 「KASANE」の1枚の層。字は立てて、カメラのほうを向ける。missingのマスは置かない
function letterLayer(front: Material, side: Material, missing: readonly Cell[]): InstancedMesh {
	const cells: [number, number][] = [];
	TITLE.split("").forEach((letter, index) => {
		const rows = FONT[letter];
		if (rows === undefined) throw new Error(`${letter}の字がない`);
		rows.forEach((row, y) => {
			row.split("").forEach((mark, x) => {
				const column = index * 6 + x;
				const skipped = missing.some(([c, r]) => c === column && r === y);
				if (mark === "#" && !skipped) cells.push([column, y]);
			});
		});
	});
	const mesh = new InstancedMesh(...letterCube(front, side), cells.length);
	const dummy = new Object3D();
	cells.forEach(([column, row], index) => {
		dummy.position.copy(cellOffset(column, row));
		dummy.updateMatrix();
		mesh.setMatrixAt(index, dummy.matrix);
	});
	return mesh;
}

// 3枚の層を、少しずつ右下・奥へずらして重ねる（KASANE＝重ね）。手前の層が奥の層に影を落とす
const TITLE_LAYERS: readonly [string, string][] = [
	[WHITE, SKY_BLUE],
	[SKY_BLUE, BLUE],
	[BLUE, DEEP_BLUE],
];

function layeredTitle(): Group {
	const title = new Group();
	TITLE_LAYERS.forEach(([front, side], index) => {
		const layer = letterLayer(
			new MeshLambertMaterial({ color: front }),
			new MeshLambertMaterial({ color: side }),
			index === 0 ? MISSING_CELLS : [],
		);
		layer.position.set(
			index * PIXEL * LAYER_SHIFT,
			-index * PIXEL * LAYER_SHIFT,
			-index * PIXEL * LAYER_DEPTH,
		);
		title.add(shadowed(layer));
	});
	return title;
}

/*
 * ロボットの頭の上から、いちばん手前の層の欠けた所へ運ばれていく立方体
 * - 画面の上で文字の下を通り、欠けた所へ下から入る道筋に並べる（文字に重なると読みにくい）
 *   道筋は画面の上の曲線（2次ベジエ）で決め、奥行きはロボットから文字へ少しずつ遠くする
 * - ロボットに近いほど大きく転がり、欠けた所に近づくほど向きがそろう
 * - 欠けた所は空けたままにする（はまりかけの立方体を置くと、欠けが分かりにくい）
 */
function flyingCubes(camera: PerspectiveCamera, from: Vector3): Group {
	const [frontColor, sideColor] = TITLE_LAYERS[0] ?? [WHITE, SKY_BLUE];
	const [geometry, materials] = letterCube(
		new MeshLambertMaterial({ color: frontColor }),
		new MeshLambertMaterial({ color: sideColor }),
	);
	const cubes = new Group();
	const place = (position: Vector3, tumble: number) => {
		const cube = new Mesh(geometry, materials);
		cube.position.copy(position);
		cube.rotation.set(0.9 * tumble, 0.7 * tumble, 0.5 * tumble);
		cubes.add(cube);
	};
	// 画面の上の位置（-1〜1）
	const toScreen = (point: Vector3): Vector2 => {
		const projected = point.clone().project(camera);
		return new Vector2(projected.x, projected.y);
	};
	// 画面の上の位置に見えて、奥行きがzの所
	const atScreen = (screen: Vector2, z: number): Vector3 => {
		const direction = new Vector3(screen.x, screen.y, 0.5)
			.unproject(camera)
			.sub(camera.position)
			.normalize();
		return camera.position
			.clone()
			.addScaledVector(direction, (z - camera.position.z) / direction.z);
	};

	const [column, row] = MISSING_CELLS[0] ?? [0, 0];
	const target = cellOffset(column, row).add(TITLE_POSITION);
	const start = toScreen(from);
	const end = toScreen(target);
	/*
	 * 曲線を引っ張る点。欠けた所の真下の、ロボットの頭とほぼ同じ高さ
	 * ロボットの頭から横へ出て、欠けた所へ下から入る
	 */
	const control = new Vector2(end.x, start.y + (end.y - start.y) * 0.15);
	const count = 5;
	for (let i = 0; i < count; i++) {
		const t = i / count;
		const screen = new Vector2()
			.addScaledVector(start, (1 - t) ** 2)
			.addScaledVector(control, 2 * (1 - t) * t)
			.addScaledVector(end, t ** 2);
		place(atScreen(screen, from.z + (target.z + PIXEL * 2 - from.z) * t), 1 - t);
	}
	return shadowed(cubes);
}

function box(width: number, height: number, depth: number, material: Material): Mesh {
	return new Mesh(new BoxGeometry(width, height, depth), material);
}

/*
 * ピクセル調のロボット。アプリの3Dのロボット（robot.glb）と同じ作りを、立方体で組み直す
 * - 白い横長の胴の両側に、横から見て三角の黒いキャタピラ。胴の前の右に、黄と青の小さな明かり
 * - 黒い首の上に、白い四角の頭。前の面に2段にへこんだ穴があり、奥に黒い画面と、縦長の水色の光る目が二つ（口はない）
 * - 頭の上に、黒いV字のアンテナ。腕はない
 * 寸法は1ピクセル（u）の倍数にする。原点は足もと、正面は+z。頭は首を軸に、少し上を見上げる
 */
function voxelRobot(u: number): Group {
	// つやは付けない。目と明かりは光を受けない色（自分で光っている物）にし、目だけは光がにじむほど明るくする
	const white = new MeshLambertMaterial({ color: "#fafafa" });
	const black = new MeshLambertMaterial({ color: "#1b1b1b" });
	const wheel = new MeshLambertMaterial({ color: "#4a4f57" });
	const screen = new MeshLambertMaterial({ color: "#050505" });
	const eye = new MeshBasicMaterial({
		color: new Color("#7fe9ff").multiplyScalar(GLOW_THRESHOLD * 1.8),
	});

	const robot = new Group();
	const head = new Group();
	head.position.y = 14 * u;
	head.rotation.set(-0.22, 0.1, 0);
	robot.add(head);
	const add = (parent: Group, mesh: Mesh, x: number, y: number, z: number) => {
		mesh.position.set(x * u, y * u, z * u);
		parent.add(mesh);
	};

	// キャタピラ。下ほど前後に長い段を積んで、横から見て三角にする。外側に車輪の丸（四角）を3つ
	const treadRows = [18, 17, 15, 13, 10, 7, 4];
	for (const side of [-1, 1]) {
		treadRows.forEach((length, row) => {
			add(robot, box(4 * u, 2 * u, length * u, black), side * 13, 1 + row * 2, 0);
		});
		const wheels: [number, number][] = [
			[2.5, -5.5],
			[2.5, 5.5],
			[9.5, 0],
		];
		for (const [y, z] of wheels) {
			add(robot, box(0.4 * u, 3 * u, 3 * u, wheel), side * 15.1, y, z);
		}
	}
	// 胴と、前の右の黄と青の明かり
	add(robot, box(22 * u, 11 * u, 14 * u, white), 0, 7.5, 0);
	const lamps: [string, number][] = [
		["#f2e64d", 4.8],
		["#5aa8ff", 7.4],
	];
	for (const [color, x] of lamps) {
		add(robot, box(1.6 * u, 1.6 * u, 0.4 * u, new MeshBasicMaterial({ color })), x, 8, 7.1);
	}
	// 首と頭（ここからは首の上を原点にする）
	add(robot, box(6 * u, 1 * u, 6 * u, black), 0, 13.5, 0);
	/*
	 * 頭は幅20・高さ13・奥行き16。前の面（z=8）に、画面の穴を2段にへこませて開ける
	 * 外の段は幅14・高さ10を0.6の深さ、内の段は幅12・高さ8をさらに0.6の深さ。いちばん奥に黒い画面を貼る
	 * 穴の真ん中の高さは5.5
	 */
	add(head, box(20 * u, 13 * u, 14.8 * u, white), 0, 6.5, -0.6);
	// 穴の周りの枠（厚さ0.6）。穴の高さの真ん中は5.5、枠の外は幅outerWidth・高さouterBottom〜outerTop
	const frame = (
		holeWidth: number,
		holeHeight: number,
		outerWidth: number,
		outerBottom: number,
		outerTop: number,
		z: number,
	) => {
		const holeTop = 5.5 + holeHeight / 2;
		const holeBottom = 5.5 - holeHeight / 2;
		const side = (outerWidth - holeWidth) / 2;
		const bars: [number, number, number, number][] = [
			[outerWidth, outerTop - holeTop, 0, (outerTop + holeTop) / 2],
			[outerWidth, holeBottom - outerBottom, 0, (holeBottom + outerBottom) / 2],
			[side, holeHeight, -(holeWidth + side) / 2, 5.5],
			[side, holeHeight, (holeWidth + side) / 2, 5.5],
		];
		for (const [width, height, x, y] of bars) {
			add(head, box(width * u, height * u, 0.6 * u, white), x, y, z);
		}
	};
	// 外の段は頭の前の面いっぱい、内の段は外の段の穴の中
	frame(14, 10, 20, 0, 13, 7.7);
	frame(12, 8, 14, 0.5, 10.5, 7.1);
	add(head, box(12 * u, 8 * u, 0.1 * u, screen), 0, 5.5, 6.85);
	for (const side of [-1, 1]) add(head, box(2 * u, 5 * u, 0.1 * u, eye), side * 2.75, 5.3, 6.95);
	// V字のアンテナ。根もとから左右へ、斜めに3つずつ立方体を積む（小さいと見えないので、少し大きくする）
	add(head, box(1.1 * u, 1.1 * u, 1.1 * u, black), 0, 13.5, 0);
	for (const side of [-1, 1]) {
		for (let step = 1; step <= 3; step++) {
			add(head, box(1.1 * u, 1.1 * u, 1.1 * u, black), side * step, 13.5 + step * 1.1, 0);
		}
	}
	return shadowed(robot);
}

// 縦の軸だけで、表（+z）をカメラのほうへ回す（迷路の3Dの電池と同じ）
function faceCamera(object: Object3D, camera: PerspectiveCamera): void {
	const world = object.getWorldPosition(new Vector3());
	object.rotation.y = Math.atan2(camera.position.x - world.x, camera.position.z - world.z);
}

async function render(): Promise<void> {
	const width = window.innerWidth;
	const height = window.innerHeight;
	const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
	// 2倍の細かさで描いて縮め、立方体の縁のぎざぎざをなくす
	renderer.setPixelRatio(2);
	renderer.setSize(width, height);
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFShadowMap;
	document.body.append(renderer.domElement);

	const scene = new Scene();
	scene.background = new Color(AIR);

	// ロボットの頭より少し高い所から、奥の壁の看板のほうを向く
	const camera = new PerspectiveCamera(36, width / height, 0.1, 200);
	camera.position.set(0.3, 1.6, 6.5);
	camera.lookAt(0.3, -0.37, -7);

	/*
	 * 天井の照明と、左手前の上からの光（迷路の3Dの試験場と同じ向きの考え方）
	 * 上の面がいちばん明るく、前の面、横の面の順に暗くなる
	 */
	scene.add(new HemisphereLight("#ffffff", "#8e99a5", 2.2));
	const key = new DirectionalLight("#ffffff", 2.4);
	key.position.set(-7, 12, 14);
	key.castShadow = true;
	key.shadow.mapSize.set(4096, 4096);
	key.shadow.camera.left = -18;
	key.shadow.camera.right = 18;
	key.shadow.camera.top = 18;
	key.shadow.camera.bottom = -18;
	key.shadow.camera.near = 1;
	key.shadow.camera.far = 60;
	key.shadow.bias = -0.0005;
	key.shadow.radius = 2;
	scene.add(key);

	scene.add(facility());

	// 奥の壁の看板の、重ねた「KASANE」
	const title = layeredTitle();
	title.position.copy(TITLE_POSITION);
	scene.add(title);

	// スタートの印の上に立つロボット。カメラのほうを向いて、顔だけ看板のほうを見上げる
	const robot = voxelRobot(0.03);
	robot.position.set(START[0], 0, START[1]);
	robot.rotation.y = 0.35;
	scene.add(robot);

	camera.updateMatrixWorld();
	scene.updateMatrixWorld();
	// 電池の窓をカメラへ向ける
	const battery = scene.getObjectByName("battery");
	if (battery !== undefined) faceCamera(battery, camera);
	// ロボットの頭（アンテナ）の少し上から、文字の欠けた所へ
	scene.add(flyingCubes(camera, new Vector3(START[0] + 0.1, 1.2, START[1] - 0.1)));

	// ロボットの目だけ、光を少しにじませる（境目より明るい所だけに掛かる）
	const composer = new EffectComposer(renderer);
	composer.addPass(new RenderPass(scene, camera));
	composer.addPass(new UnrealBloomPass(new Vector2(width, height), 0.45, 0.1, GLOW_THRESHOLD));
	composer.addPass(new OutputPass());

	composer.render();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	composer.render();
	window.startBackgroundRendered = true;
}

void render();
