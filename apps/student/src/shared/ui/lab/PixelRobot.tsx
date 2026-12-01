/*
 * ロボットのドット絵（UI設計の先行作業の試作。授業がおわりましたの印と、入口のヒーローエリア）
 * 3Dのロボット（robot.glb）をドット絵にする。形（pose）は三つ
 * - rest: 正面。目を閉じて胴の明かりも消した、休んでいる形（既定。授業がおわりましたで使う）
 *   授業が終わったことを、失敗や注意ではなく「今日の試験はここまで」として伝える
 * - awake: 正面。目を開け（縦長の水色の目が二つ）、胴の明かり（黄と青）をつけた、動いている形
 *   目は黒い画面の真ん中から左右に同じ距離に置く（robot.glbを正面から測った位置）
 * - side: 右を向いた横向き。進んでいる様子を見せるときに使う
 *   キャタピラは、robot.glbと同じく横から見て三角。三つの車輪に巻いたベルトにして、三角の板に見えないようにする
 *   黒い画面と目を前（右）の端に寄せて、どちらを向いているかが分かるようにする
 *   前の面を細く見せる灰色の線（段）は、線が浮いて見えたので描かない
 * - dash: 右へ駆けている横向き。頭を3マス前に出し（首は2マス）、アンテナを後ろへなびかせて、前に傾いた姿勢にする
 *   絵ごと回して傾けると、ドット絵の輪郭がぎざぎざになるので、マスをずらして描く
 *   アンテナは、横からは2本の腕が重なって1本に見える
 * - 頭: 白い四角に、段のある穴と黒い画面。目は光らせず、閉じた横線にする（光るのは動いているロボットの目だけ）
 * - アンテナはV字。robot.glbと同じく、正面から見て左の腕が長く、右の腕が短い（モデルでは右が左の約8割。ここでは1マス短くする）
 * - 首は黒、胴は白、両側に黒いキャタピラ（横から見て三角なので、上の外側を欠く）
 * - 白い面は地（壁の色）と見分けがつくよう、字の色で縁取る
 * 1マスの大きさ（cell）は整数のpxにする（階段がにじまないように）
 */
import classes from "./lab.module.css";

/*
 * K: 縁とキャタピラ（字の色）、W: 白い面、F: 画面の穴の段・車輪、S: 画面、E: 閉じた目、L: 消えた明かり
 * O: 開いた目、Y・B: ついた明かり（黄・青）、T: キャタピラの板
 */
const REST = [
	"...........K..................",
	"............K....K............",
	".............K..K.............",
	"..............KK..............",
	"......KKKKKKKKKKKKKKKKKK......",
	".....KWWWWWWWWWWWWWWWWWWK.....",
	".....KWWFFFFFFFFFFFFFFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFSEEESSSSEEESFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFSSSSSSSSSSSSFWWK.....",
	".....KWWFFFFFFFFFFFFFFWWK.....",
	"......KKKKKKKKKKKKKKKKKK......",
	"..KK........KKKKKK........KK..",
	".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKWWWWWWWWWWWWWWLLWLLWKKKKK",
	"KKKKKWWWWWWWWWWWWWWLLWLLWKKKKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKK",
	"KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
	"KKKK......................KKKK",
	"KKKK......................KKKK",
] as const;

// 動いている正面。休んでいる形から、閉じた目を消して開いた目を置き、明かりをつける
const AWAKE = REST.map((row, y) =>
	row
		.split("")
		.map((mark, x) => {
			if (y >= 9 && y <= 13 && (x === 11 || x === 12 || x === 17 || x === 18)) return "O";
			if (mark === "E") return "S";
			if (mark === "L") return x < 21 ? "Y" : "B";
			return mark;
		})
		.join(""),
);

const SIDE = [
	".......K..........",
	"........K.........",
	"........K.........",
	"........K.........",
	".KKKKKKKKKKKKKKKK.",
	"KWWWWWWWWWWWWWWWWK",
	"KWWWWWWWWWWWWWWWWK",
	"KWWWWWWWWWWWWWSSSK",
	"KWWWWWWWWWWWWWSSSK",
	"KWWWWWWWWWWWWWSOSK",
	"KWWWWWWWWWWWWWSOSK",
	"KWWWWWWWWWWWWWSOSK",
	"KWWWWWWWWWWWWWSOSK",
	"KWWWWWWWWWWWWWSOSK",
	"KWWWWWWWWWWWWWSSSK",
	"KWWWWWWWWWWWWWWWWK",
	".KKKKKKKKKKKKKKKK.",
	"......KKKKKK......",
	"..KKKKKKKKKKKKKK..",
	"..KWWWWKTTKWWWWK..",
	"..KWWWKTTTTKWWWK..",
	"..KWWKTTFFTTKWWK..",
	"..KWKTTFKKFTTKWK..",
	"..KKTTTFKKFTTTKK..",
	"..KKTTTTFFTTTTKK..",
	"..KTTTTTTTTTTTTK..",
	".KFFTTTTTTTTTFFTK.",
	"KFKKFTTTTTTTFKKFTK",
	"KFKKFTTTTTTTFKKFTK",
	"KTFFTTTTTTTTTFFTTK",
	".KKKKKKKKKKKKKKKK.",
] as const;

const DASH = [
	".........K...........",
	"..........K..........",
	"...........K.........",
	"...........K.........",
	"....KKKKKKKKKKKKKKKK.",
	"...KWWWWWWWWWWWWWWWWK",
	"...KWWWWWWWWWWWWWWWWK",
	"...KWWWWWWWWWWWWWSSSK",
	"...KWWWWWWWWWWWWWSSSK",
	"...KWWWWWWWWWWWWWSOSK",
	"...KWWWWWWWWWWWWWSOSK",
	"...KWWWWWWWWWWWWWSOSK",
	"...KWWWWWWWWWWWWWSOSK",
	"...KWWWWWWWWWWWWWSOSK",
	"...KWWWWWWWWWWWWWSSSK",
	"...KWWWWWWWWWWWWWWWWK",
	"....KKKKKKKKKKKKKKKK.",
	"........KKKKKK.......",
	"..KKKKKKKKKKKKKK.....",
	"..KWWWWKTTKWWWWK.....",
	"..KWWWKTTTTKWWWK.....",
	"..KWWKTTFFTTKWWK.....",
	"..KWKTTFKKFTTKWK.....",
	"..KKTTTFKKFTTTKK.....",
	"..KKTTTTFFTTTTKK.....",
	"..KTTTTTTTTTTTTK.....",
	".KFFTTTTTTTTTFFTK....",
	"KFKKFTTTTTTTFKKFTK...",
	"KFKKFTTTTTTTFKKFTK...",
	"KTFFTTTTTTTTTFFTTK...",
	".KKKKKKKKKKKKKKKK....",
] as const;

export type RobotPose = "rest" | "awake" | "side" | "dash";

const POSES: Readonly<Record<RobotPose, readonly string[]>> = {
	rest: REST,
	awake: AWAKE,
	side: SIDE,
	dash: DASH,
};

// マスの種類ごとの色（CSSのクラス）
const TONES = {
	K: classes.robotLine,
	W: classes.robotFace,
	F: classes.robotRecess,
	S: classes.robotScreen,
	E: classes.robotEye,
	L: classes.robotLamp,
	O: classes.robotEyeOpen,
	Y: classes.robotLampYellow,
	B: classes.robotLampBlue,
	T: classes.robotTread,
} as const;

type Tone = keyof typeof TONES;

function isTone(mark: string): mark is Tone {
	return mark in TONES;
}

// 同じ種類で横に続くマスを1本の長方形にまとめる（マスごとに描くと、マスの境目に細い隙間が見えることがある）
function runsOf(rows: readonly string[]): { tone: Tone; x: number; y: number; length: number }[] {
	const runs: { tone: Tone; x: number; y: number; length: number }[] = [];
	rows.forEach((row, y) => {
		let x = 0;
		while (x < row.length) {
			const mark = row.charAt(x);
			let end = x + 1;
			while (end < row.length && row.charAt(end) === mark) end++;
			if (isTone(mark)) runs.push({ tone: mark, x, y, length: end - x });
			x = end;
		}
	});
	return runs;
}

const RUNS: Readonly<Record<RobotPose, ReturnType<typeof runsOf>>> = {
	rest: runsOf(REST),
	awake: runsOf(AWAKE),
	side: runsOf(SIDE),
	dash: runsOf(DASH),
};

// 形ごとのマスの数（正面は30×31、横向きは18×31、駆ける形は21×31。高さは同じなので、並べると足もとがそろう）
export function robotSize(pose: RobotPose): { width: number; height: number } {
	const rows = POSES[pose];
	return { width: rows[0]?.length ?? 0, height: rows.length };
}

export function PixelRobot({
	cell,
	pose = "rest",
	className,
}: {
	cell: number;
	pose?: RobotPose;
	className?: string;
}) {
	const { width, height } = robotSize(pose);
	return (
		<svg
			width={width * cell}
			height={height * cell}
			viewBox={`0 0 ${width} ${height}`}
			className={className}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{RUNS[pose].map(({ tone, x, y, length }) => (
				<rect key={`${x}-${y}`} className={TONES[tone]} x={x} y={y} width={length} height={1} />
			))}
		</svg>
	);
}
