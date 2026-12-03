/*
 * ロボット（プロパスくん）のドット絵（UI設計の先行作業の試作）
 * 児童画面の共通の部品（apps/studentのshared/ui/lab/PixelRobot）と同じ絵。教師画面で使う正面の形だけを写す
 * 児童画面と同じく、注意の印の代わりにロボットの表情で、何が起きたかを伝える
 * 表情は、目と頭の上の印で役割を分ける（ユーザーの判断）
 *   - 目は、ロボット自身の調子を表す（閉じる＝休んでいる・×＝止まった・見上げる＝電波を探している・ふつうに開く＝動いている）
 *   - 頭の上の印は、ロボットが伝えたいことを表す（「…」＝待っている・「！」＝気をつけて・「？」＝確認した？）
 *   - 確認の板のロボットは、壊れても休んでもいないので、目はふつうに開いた形のまま、印だけで伝える
 *     ×の目を使うと「ロボットが壊れた」と読めてしまう
 * - rest: 目を閉じて胴の明かりも消した、休んでいる形。授業が終わっていることを、失敗ではなく「今日の試験はここまで」として伝える
 * - wait: 目を開けて黒い画面の上の端へ寄せ、アンテナを見上げて、頭の上に「…」を出した、待っている形
 *   読み込めない（つながらない）ことを、壊れたではなく「つながるのを待っている」として伝える
 *   「…」の分だけ、ほかの形より4行高い（31行に対して35行）
 * - caution: 目を開けて、頭の上に「！」を出した、注意している形。授業を終える確認の板で、もどせない操作の前の注意を伝える
 *   「！」の分だけ、ほかの形より9行高い（40行）。板の縁の赤はそのまま残す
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
 * 頭の上の印（「…」「！」）を、アンテナの上の真ん中に置いた形を作る
 * 印は字の色。線の太さは2マス（「…」の点と同じ）。印とアンテナの間は2行空ける
 */
const MARK_GAP = 2;

function withMark(mark: readonly string[], base: readonly string[]): string[] {
	const width = base[0]?.length ?? 0;
	const centered = mark.map((row) => {
		const left = Math.floor((width - row.length) / 2);
		return ".".repeat(left) + row + ".".repeat(width - left - row.length);
	});
	return [...centered, ...Array<string>(MARK_GAP).fill(".".repeat(width)), ...base];
}

const DOTS_MARK = ["KK..KK..KK", "KK..KK..KK"];
const BANG_MARK = ["KK", "KK", "KK", "KK", "..", "KK", "KK"];

// 閉じた目を消し、指定した行に2マスの幅の開いた目を置いて、明かりをつける（目を開けた形）
function openEyes(rows: readonly number[]): string[] {
	return REST.map((row, y) =>
		row
			.split("")
			.map((mark, x) => {
				if (rows.includes(y) && (x === 11 || x === 12 || x === 17 || x === 18)) return "O";
				if (mark === "E") return "S";
				if (mark === "L") return x < 21 ? "Y" : "B";
				return mark;
			})
			.join(""),
	);
}

// 待っている形。開いた目を黒い画面の上の端（3マスの高さ）に置いてアンテナを見上げさせ、頭の上に「…」を出す
const WAIT = withMark(DOTS_MARK, openEyes([7, 8, 9]));

// 注意している形。開いた目（5マスの高さ、児童画面の動いている形と同じ）の頭の上に「！」を出す
const CAUTION = withMark(BANG_MARK, openEyes([9, 10, 11, 12, 13]));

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

export type RobotPose = "rest" | "wait" | "caution" | "fault";

const POSES: Readonly<Record<RobotPose, readonly string[]>> = {
	rest: REST,
	wait: WAIT,
	caution: CAUTION,
	fault: FAULT,
};

// 絵の幅のマスの数（どの形も同じ）。高さは形ごとに違う（待っている・注意している形は、頭の上の印の分だけ高い）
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
	caution: runsOf(POSES.caution),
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
