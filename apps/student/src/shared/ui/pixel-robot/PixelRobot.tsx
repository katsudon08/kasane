/*
 * ロボットのドット絵（授業がおわりました・うまく動かなかった・読み込めないとき・確認の板・プレイ画面の結果の帯の印と、入口のヒーローエリア）
 * 3Dのロボット（robot.glb）をドット絵にする。形（pose）は十
 * 表情は、目と頭の上の印で役割を分ける（ユーザーの判断）
 *   - 目は、ロボット自身の調子を表す（閉じる＝休んでいる・×＝止まった・見上げる＝電波を探している・ふつうに開く＝動いている・∩＝うれしい）
 *   - 頭の上の印は、ロボットが伝えたいことを表す（「…」＝待っている・「！」＝気をつけて・「？」＝確認した？）
 *   - 確認の板のロボットは、壊れても休んでもいないので、目はふつうに開いた形のまま、印だけで伝える
 *     ×の目を使うと「ロボットが壊れた」と読めてしまう
 * - rest: 正面。目を閉じて胴の明かりも消した、休んでいる形（既定。授業がおわりましたで使う）
 *   授業が終わったことを、失敗や注意ではなく「今日の試験はここまで」として伝える
 * - awake: 正面。目を開け（縦長の水色の目が二つ）、胴の明かり（黄と青）をつけた、動いている形
 *   目は黒い画面の真ん中から左右に同じ距離に置く（robot.glbを正面から測った位置）
 * - wait: 正面。目を黒い画面の上の端へ寄せてアンテナを見上げ、頭の上に「…」を出した、待っている形（読み込めないときに使う）
 *   インターネットにつながらないことを、壊れた・止まったではなく「つながるのを待っている」として伝える
 *   目は動いている形と同じ場所の2マスの幅のまま、上の端から3マスにする。明かりはつけたまま（ロボットは動いている）
 *   「…」は字の色の2×2マスの点を三つ、2マスずつ空けて、アンテナの上（左の腕の先から2行上）の真ん中に並べる
 *   間を1マスにすると、点がつながって一本の棒に見えた。「…」は光らせない（光るのはロボットの目だけ）
 *   「…」を顔の中（黒い画面）に出す形も試したが、目が消えて表情がなくなるので、頭の上に出す（ユーザーの判断）
 *   「…」の分だけ、ほかの正面の形より4行高い（足もとをそろえて並べるときは、上に4行はみ出す）
 * - caution: 正面。動いている形の頭の上に「！」を出した、注意している形（消えてもどせない操作の確認の板で使う）
 *   迷路を消す・作るのをやめるの確認で、「これをすると消えるよ」を伝える。板の縁の色（赤・黄）はそのまま残す
 * - ask: 正面。動いている形の頭の上に「？」を出した、たずねている形（問題を飛ばす前に、先生に確認したかを聞く板で使う）
 *   「！」「？」は「…」と同じく字の色・2マスの太さで、アンテナの上の真ん中に置く。印の分だけ、ほかの正面の形より9行高い
 * - side: 右を向いた横向き。進んでいる様子を見せるときに使う
 *   キャタピラは、robot.glbと同じく横から見て三角。三つの車輪に巻いたベルトにして、三角の板に見えないようにする
 *   黒い画面と目を前（右）の端に寄せて、どちらを向いているかが分かるようにする
 *   前の面を細く見せる灰色の線（段）は、線が浮いて見えたので描かない
 * - dash: 右へ駆けている横向き。横向きの形のアンテナを、後ろへなびかせる
 *   頭を前に出して前に傾けた形も試したが、首が前に出て見えて気持ち悪いと言われたのでやめた
 *   アンテナは、横からは2本の腕が重なって1本に見える
 * - oblique: 左前を向いた斜めの形。動いている正面の形に、右の面と上の面を足す（入口のヒーローエリアで使う）
 *   奥行きは、右へ6マス・上へ3マスずらして描く（左上の手前から見下ろす）。光は左上から当たるので、上の面は白、右の面は灰色
 *   奥行きの段は2マスずつにそろえる（右へ2マス進むごとに上へ1マス）。段の幅が不ぞろいだと、右側が歪んで見えた
 *   上の面の奥の縁は黒の線にし、外側の線は途切れないようにつなぐ（上の面の左奥で線が切れていた）
 *   頭と胴の右の面は、画面の段と同じ明るい灰色
 *   キャタピラは、robot.glbを同じ向きから見たときと同じく、横から見て三角の柱にする（箱に見えないように）
 *   - 左のキャタピラは前の面だけ見える。頂が奥行きの半分にあるので、前の面は上へ行くほど右へ寄り、上の外側が斜めに欠ける
 *   - 右のキャタピラの前の面は、左と同じ4マスの幅で、左と同じだけ上へ行くほど右へ寄せる
 *     前の面を2マスにすると、左より細く見えて釣り合わなかった
 *   - 右のキャタピラの横の面は、頂が胴の上の面の奥の角に届く三角にし、奥の下の角を頭の右の面より3マス奥（右）へ出す（絵の幅は39マス）
 *     奥行きの6マスに収めると、横の三角が細い灰色の帯になり、三角に読めなかった
 *   - 右のキャタピラの横の面は、車輪を描かず、キャタピラの板と同じ暗い灰色の一色にする（車輪は細かく描くのが大変なので）
 *   - 三角の前の辺の上（胴の右の面）は明るい灰色で見せる（横向きの形で、三角の上の角に胴の白が見えるのと同じ）
 *   胴の上の面は白。頭と胴の間を正面の形より1行空け、黒い首を白い面の上に見せる
 *   （胴の上の面を黒くすると、首と見分けがつかなかった）。首は正面の6マスに、右の面の2マスを足す
 *   首は奥の1行だけにし、手前の1行は胴の上の面（白）にする（2行では首が長すぎた）
 *   アンテナは、頭の上の面の真ん中（奥行きの半分）から生やす。上の面の奥の縁から生やすと、縁から棒が生えて見えた
 *   腕の長さは、上の面の奥の縁から上に出る分が正面の形と同じくらいになるよう、左を5マス・右を4マスにする
 *   目は1マス左へずらし、左前を見ているように見せる
 * - happy: 正面。閉じた目を∩の形（にっこり）に替え、明かりをつけた、うれしい形（プレイ画面のゴールの帯で使う）
 *   ∩は4×3マス。^の形（5×3マス）や3マスの幅も試したが、∩がいちばん「にっこり」に読めた
 *   ゴールに着いたことを、ロボットが喜んでいる顔で伝える（失敗の帯は、止まってしまった形のfault）
 * - fault: 正面。休んでいる形の閉じた目を、×の目に替えた、止まってしまった形（うまく動かなかった・プレイ画面の失敗の帯で使う）
 *   ×は閉じた目と同じ場所・同じ幅（3マス）に置く。明かりも消したまま
 *   ×は光らせず（動いていないので）、消えた明かりと同じ明るい灰色にする
 *   閉じた目と同じ暗い灰色では、黒い画面の上で点の集まりに見え、×と読めなかった。4マスの×は、真ん中が太って蝶ネクタイに見えた
 * - 頭: 白い四角に、段のある穴と黒い画面。目は光らせず、閉じた横線にする（光るのは動いているロボットの目だけ）
 * - アンテナはV字。robot.glbと同じく、正面から見て左の腕が長く、右の腕が短い（モデルでは右が左の約8割。ここでは1マス短くする）
 * - 首は黒、胴は白、両側に黒いキャタピラ（横から見て三角なので、上の外側を欠く）
 * - 白い面は地（壁の色）と見分けがつくよう、字の色で縁取る
 * 1マスの大きさ（cell）は、1180×820の画面での整数のpxにする
 * 映す画面の大きさに合わせて --u で伸び縮みし、整数のpxに丸める（階段がにじまないように）
 */
import { artStyle, themeStyles } from "../theme";

import classes from "./pixel-robot.module.css";

/*
 * K: 縁とキャタピラ（字の色）、W: 白い面、F: 画面の穴の段・車輪、S: 画面、E: 閉じた目、L: 消えた明かり
 * O: 開いた目、Y・B: ついた明かり（黄・青）、T: キャタピラの板、X: ×の目（消えた明かりと同じ色）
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

/*
 * 頭の上の印（「…」「！」「？」）を、アンテナの上の真ん中に置いた形を作る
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
const QUESTION_MARK = [".KKKK.", "KK..KK", "...KK.", "..KK..", "......", "..KK..", "..KK.."];

/*
 * 待っている正面。動いている形の目を、黒い画面（縦は7〜14行目）の上の端へ寄せて短くし、アンテナを見上げさせる
 * その上に「…」を出す
 */
const WAIT = withMark(
	DOTS_MARK,
	AWAKE.map((row, y) =>
		row
			.split("")
			.map((mark, x) => {
				const eyeColumn = x === 11 || x === 12 || x === 17 || x === 18;
				if (eyeColumn && y >= 7 && y <= 9) return "O";
				if (mark === "O") return "S";
				return mark;
			})
			.join(""),
	),
);

// 注意している正面。動いている形の頭の上に「！」を出す
const CAUTION = withMark(BANG_MARK, AWAKE);

// たずねている正面。動いている形の頭の上に「？」を出す
const ASK = withMark(QUESTION_MARK, AWAKE);

/*
 * にっこりした正面。休んでいる形から、閉じた目（横線）を消して∩の形の目（4×3マス）を置き、明かりをつける
 * 目は黒い画面の真ん中から左右に同じ距離（左は10〜13マス目、右は16〜19マス目）に置く
 */
const HAPPY = REST.map((row, y) =>
	row
		.split("")
		.map((mark, x) => {
			const eye = x >= 10 && x <= 13 ? x - 10 : x >= 16 && x <= 19 ? x - 16 : -1;
			const top = y === 10 && (eye === 1 || eye === 2);
			const sides = (y === 11 || y === 12) && (eye === 0 || eye === 3);
			if (top || sides) return "O";
			if (mark === "E") return "S";
			if (mark === "L") return x < 21 ? "Y" : "B";
			return mark;
		})
		.join(""),
);

// 止まってしまった正面。休んでいる形から、閉じた目（横線）を消して、同じ3マスの幅に×の目を置く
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
	"......K...........",
	".......K..........",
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

const OBLIQUE = [
	"............K..........................",
	".............K........K................",
	"..............K......K.................",
	"...............K....K..................",
	"..........KKKKKKKKKKKKKKKKKKKKK........",
	"........KKWWWWWWWKKWWWWWWWWKKFK........",
	"......KKWWWWWWWWWWWWWWWWWKKFFFK........",
	"......KKKKKKKKKKKKKKKKKKKFFFFFK........",
	".....KWWWWWWWWWWWWWWWWWWKFFFFFK........",
	".....KWWFFFFFFFFFFFFFFWWKFFFFFK........",
	".....KWWFSSSSSSSSSSSSFWWKFFFFFK........",
	".....KWWFSSSSSSSSSSSSFWWKFFFFFK........",
	".....KWWFSOOSSSSOOSSSFWWKFFFFFK........",
	".....KWWFSOOSSSSOOSSSFWWKFFFFFK........",
	".....KWWFSOOSSSSOOSSSFWWKFFFFFK........",
	".....KWWFSOOSSSSOOSSSFWWKFFFFFK........",
	".....KWWFSOOSSSSOOSSSFWWKFFFFKK........",
	".....KWWFSSSSSSSSSSSSFWWKFFKK..........",
	".....KWWFFFFFFFFFFFFFFWWKFK............",
	"...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
	"..KKKKKKKWWWKKKKKKKKWWWWWWWWKKKKTK.....",
	"..KKKKKWWWWWWWWWWWWWWWWWWWKKKKKKTK.....",
	"..KKKKKKKKKKKKKKKKKKKKKKKKFFKKKKTTK....",
	"..KKKWWWWWWWWWWWWWWWWWWWWKFFKKKKTTK....",
	".KKKKWWWWWWWWWWWWWWWWWWWWKFKKKKTTTTK...",
	".KKKKWWWWWWWWWWWWWWWWWWWWKFKKKKTTTTK...",
	".KKKKWWWWWWWWWWWWWWYYWBBWKFKKKKTTTTTK..",
	".KKKKWWWWWWWWWWWWWWYYWBBWKFKKKKTTTTTK..",
	".KKKKWWWWWWWWWWWWWWWWWWWWKFKKKKTTTTTTK.",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKKTTTTTTTK.",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKKTTTTTTTKK",
	"KKKKKWWWWWWWWWWWWWWWWWWWWKKKKKTTTTTKK..",
	"KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKTTTKK....",
	"KKKK......................KKKKTKK......",
	"KKKK......................KKKKK........",
] as const;

export type RobotPose =
	| "rest"
	| "awake"
	| "wait"
	| "caution"
	| "ask"
	| "happy"
	| "fault"
	| "side"
	| "dash"
	| "oblique";

const POSES: Readonly<Record<RobotPose, readonly string[]>> = {
	rest: REST,
	awake: AWAKE,
	wait: WAIT,
	caution: CAUTION,
	ask: ASK,
	happy: HAPPY,
	fault: FAULT,
	side: SIDE,
	dash: DASH,
	oblique: OBLIQUE,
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
	awake: runsOf(AWAKE),
	wait: runsOf(WAIT),
	caution: runsOf(CAUTION),
	ask: runsOf(ASK),
	happy: runsOf(HAPPY),
	fault: runsOf(FAULT),
	side: runsOf(SIDE),
	dash: runsOf(DASH),
	oblique: runsOf(OBLIQUE),
};

// 形ごとのマスの数（正面は30×31、横向きと駆ける形は18×31。高さは同じなので、並べると足もとがそろう。待っている形は30×35、注意・たずねる形は30×40、斜めの形は39×35）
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
			viewBox={`0 0 ${width} ${height}`}
			className={[themeStyles.pixelArt, className].filter(Boolean).join(" ")}
			style={artStyle(cell, width, height)}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{RUNS[pose].map(({ tone, x, y, length }) => (
				<rect key={`${x}-${y}`} className={TONES[tone]} x={x} y={y} width={length} height={1} />
			))}
		</svg>
	);
}
