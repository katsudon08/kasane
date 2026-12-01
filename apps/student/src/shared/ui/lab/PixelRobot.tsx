/*
 * ロボットのドット絵（UI設計の先行作業の試作。授業がおわりましたの印。入口のヒーローエリアでも使う予定）
 * 3Dのロボット（robot.glb）を正面から見たドット絵にする。今は、目を閉じて胴の明かりも消した、休んでいる形だけ
 * 授業がおわりましたでは、授業が終わったことを、失敗や注意ではなく「今日の試験はここまで」として伝える
 * - 頭: 白い四角に、段のある穴と黒い画面。目は光らせず、閉じた横線にする（光るのは動いているロボットの目だけ）
 * - アンテナはV字。robot.glbと同じく、正面から見て左の腕が長く、右の腕が短い（モデルでは右が左の約8割。ここでは1マス短くする）
 * - 首は黒、胴は白、両側に黒いキャタピラ（横から見て三角なので、上の外側を欠く）
 * - 白い面は地（壁の色）と見分けがつくよう、字の色で縁取る
 * 1マスの大きさ（cell）は整数のpxにする（階段がにじまないように）
 */
import classes from "./lab.module.css";

// K: 縁とキャタピラ（字の色）、W: 白い面、F: 画面の穴の段、S: 画面、E: 閉じた目、L: 消えた明かり
const ROBOT = [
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

const WIDTH = ROBOT[0].length;
const HEIGHT = ROBOT.length;

// マスの種類ごとの色（CSSのクラス）
const TONES = {
	K: classes.robotLine,
	W: classes.robotFace,
	F: classes.robotRecess,
	S: classes.robotScreen,
	E: classes.robotEye,
	L: classes.robotLamp,
} as const;

type Tone = keyof typeof TONES;

function isTone(mark: string): mark is Tone {
	return mark in TONES;
}

// 同じ種類で横に続くマスを1本の長方形にまとめる（マスごとに描くと、マスの境目に細い隙間が見えることがある）
function runsOf(): { tone: Tone; x: number; y: number; length: number }[] {
	const runs: { tone: Tone; x: number; y: number; length: number }[] = [];
	ROBOT.forEach((row, y) => {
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

const RUNS = runsOf();

export function PixelRobot({ cell }: { cell: number }) {
	return (
		<svg
			width={WIDTH * cell}
			height={HEIGHT * cell}
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{RUNS.map(({ tone, x, y, length }) => (
				<rect key={`${x}-${y}`} className={TONES[tone]} x={x} y={y} width={length} height={1} />
			))}
		</svg>
	);
}
