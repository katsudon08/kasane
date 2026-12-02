/*
 * ロボット（プロパスくん）のドット絵（UI設計の先行作業の試作）
 * 児童画面の共通の部品（apps/studentのshared/ui/lab/PixelRobot）と同じ絵。教師画面で使う正面の形だけを写す
 * 児童画面と同じく、注意の印の代わりにロボットの表情で、何が起きたかを伝える
 * - rest: 目を閉じて胴の明かりも消した、休んでいる形。授業が終わっていることを、失敗ではなく「今日の試験はここまで」として伝える
 * - wait: 目の代わりに、黒い画面に「…」を出した、待っている形。読み込めない（つながらない）ことを、壊れたではなく「つながるのを待っている」として伝える
 * - fault: 閉じた目を×に替えた、止まってしまった形。画面がうまく動かなかったことを伝える
 *   赤は使わない（プロジェクターに映した画面で起きても、児童を驚かせないように）
 * 絵を直すときは、児童画面の絵も同じに直す（アンテナはrobot.glbと同じく、正面から見て右の腕が1マス短い）
 * cell: 1280×720の画面での1マスのpx。映す画面の大きさに合わせて --u で伸び縮みし、1マスを整数のpxに丸める（階段がにじまないように）
 *   絵の幅は30マス（偶数）なので、偶数のpxの場所の真ん中に置けば、整数のpxの位置に来る
 */
import classes from "./lab.module.css";

/*
 * K: 縁とキャタピラ（字の色）、W: 白い面、F: 画面の穴の段、S: 画面、E: 閉じた目、L: 消えた明かり
 * O: 開いた目と「…」の点、Y・B: ついた明かり（黄・青）、X: ×の目（消えた明かりと同じ色）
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

/*
 * 待っている形。閉じた目を消し、黒い画面（横は9〜20マス目、縦は7〜14行目）の真ん中に「…」を出して、明かりをつける
 * 「…」は水色の2×2マスの点を三つ、2マスずつ空けて並べる
 */
const WAIT_DOT_COLUMNS = [10, 11, 14, 15, 18, 19];
const WAIT = REST.map((row, y) =>
	row
		.split("")
		.map((mark, x) => {
			if ((y === 10 || y === 11) && WAIT_DOT_COLUMNS.includes(x)) return "O";
			if (mark === "E") return "S";
			if (mark === "L") return x < 21 ? "Y" : "B";
			return mark;
		})
		.join(""),
);

// 止まってしまった形。閉じた目（横線）を消して、同じ3マスの幅に×の目を置く
const FAULT = REST.map((row, y) =>
	row
		.split("")
		.map((mark, x) => {
			const eye = x >= 10 && x <= 12 ? x - 10 : x >= 17 && x <= 19 ? x - 17 : -1;
			const line = y - 10;
			// ×は3×3マスの四隅と真ん中
			if (eye >= 0 && line >= 0 && line <= 2 && (eye === line || eye === 2 - line)) return "X";
			if (mark === "E") return "S";
			return mark;
		})
		.join(""),
);

export type RobotPose = "rest" | "wait" | "fault";

// 絵のマスの数（どの形も同じ）
const ROBOT_WIDTH = 30;
const ROBOT_HEIGHT = 31;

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
	X: classes.robotLamp,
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
	wait: runsOf(WAIT),
	fault: runsOf(FAULT),
};

export function PixelRobot({
	cell,
	pose,
	className,
}: {
	cell: number;
	pose: RobotPose;
	className?: string;
}) {
	const unit = `max(1px, round(var(--u) * ${cell}, 1px))`;
	return (
		<svg
			viewBox={`0 0 ${ROBOT_WIDTH} ${ROBOT_HEIGHT}`}
			className={className}
			style={{ width: `calc(${unit} * ${ROBOT_WIDTH})`, height: `calc(${unit} * ${ROBOT_HEIGHT})` }}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{RUNS[pose].map(({ tone, x, y, length }) => (
				<rect key={`${x}-${y}`} className={TONES[tone]} x={x} y={y} width={length} height={1} />
			))}
		</svg>
	);
}
