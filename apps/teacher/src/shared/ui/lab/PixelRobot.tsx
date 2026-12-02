/*
 * ロボット（プロパスくん）のドット絵（UI設計の先行作業の試作）
 * 児童画面の共通の部品（apps/studentのshared/ui/lab/PixelRobot）と同じ絵。教師画面で使う正面の形だけを写す
 * 児童画面と同じく、注意の印の代わりにロボットの表情で、何が起きたかを伝える
 * - rest: 目を閉じて胴の明かりも消した、休んでいる形。授業が終わっていることを、失敗ではなく「今日の試験はここまで」として伝える
 * - wait: 目を開けて黒い画面の上の端へ寄せ、アンテナを見上げて、頭の上に「…」を出した、待っている形
 *   読み込めない（つながらない）ことを、壊れたではなく「つながるのを待っている」として伝える
 *   「…」の分だけ、ほかの形より4行高い（31行に対して35行）
 * - fault: 閉じた目を×に替えた、止まってしまった形。画面がうまく動かなかったことを伝える
 *   赤は使わない（プロジェクターに映した画面で起きても、児童を驚かせないように）
 * 絵を直すときは、児童画面の絵も同じに直す（アンテナはrobot.glbと同じく、正面から見て右の腕が1マス短い）
 * cell: 1280×720の画面での1マスのpx。映す画面の大きさに合わせて --u で伸び縮みし、1マスを整数のpxに丸める（階段がにじまないように）
 *   絵の幅は30マス（偶数）なので、偶数のpxの場所の真ん中に置けば、整数のpxの位置に来る
 */
import classes from "./lab.module.css";

/*
 * K: 縁とキャタピラ（字の色）、W: 白い面、F: 画面の穴の段、S: 画面、E: 閉じた目、L: 消えた明かり
 * O: 開いた目、Y・B: ついた明かり（黄・青）、X: ×の目（消えた明かりと同じ色）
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
 * 待っている形。閉じた目を消し、2マスの幅・3マスの高さの開いた目を黒い画面の上の端に置いて、明かりをつける
 * その上に、頭の上の「…」（字の色の2×2マスの点を三つ、2マスずつ空ける）の2行と、アンテナとの間の2行を足す
 */
const WAIT_DOTS = "..........KK..KK..KK..........";
const WAIT_GAP = "..............................";
const WAIT = [
	WAIT_DOTS,
	WAIT_DOTS,
	WAIT_GAP,
	WAIT_GAP,
	...REST.map((row, y) =>
		row
			.split("")
			.map((mark, x) => {
				if (y >= 7 && y <= 9 && (x === 11 || x === 12 || x === 17 || x === 18)) return "O";
				if (mark === "E") return "S";
				if (mark === "L") return x < 21 ? "Y" : "B";
				return mark;
			})
			.join(""),
	),
];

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

const POSES: Readonly<Record<RobotPose, readonly string[]>> = {
	rest: REST,
	wait: WAIT,
	fault: FAULT,
};

// 絵の幅のマスの数（どの形も同じ）。高さは形ごとに違う（待っている形だけ、頭の上の「…」の分だけ高い）
const ROBOT_WIDTH = 30;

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
	rest: runsOf(POSES.rest),
	wait: runsOf(POSES.wait),
	fault: runsOf(POSES.fault),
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
	const height = POSES[pose].length;
	return (
		<svg
			viewBox={`0 0 ${ROBOT_WIDTH} ${height}`}
			className={className}
			style={{ width: `calc(${unit} * ${ROBOT_WIDTH})`, height: `calc(${unit} * ${height})` }}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{RUNS[pose].map(({ tone, x, y, length }) => (
				<rect key={`${x}-${y}`} className={TONES[tone]} x={x} y={y} width={length} height={1} />
			))}
		</svg>
	);
}
