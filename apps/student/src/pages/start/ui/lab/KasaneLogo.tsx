/*
 * 入口の「KASANE」のロゴ（UI設計の先行作業の試作）
 * 5×7マスのピクセルの字を、3枚の層で重ねる（KASANE＝重ね）。手前から字の色・水色・濃い青で、奥の層ほど右下へずらす
 * 主ボタンの重ね（色の面の後ろに水色と濃い青の層）と同じ作り。ずらす幅は1マスの3分の1（cellは3の倍数にして、ずれを整数のpxにする）
 * 手前を白い字にすると、明るい壁の色の地に溶け、字の色で縁取ると線が細く安っぽく見えたので、手前は字の色の面にする
 */
import classes from "./StartLab.module.css";

const FONT: Readonly<Record<string, readonly string[]>> = {
	K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
	A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
	S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
	N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
	E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
};

const TITLE = "KASANE";
// 字の幅5マスと字の間1マス
const LOGO_COLUMNS = TITLE.length * 6 - 1;
const LOGO_ROWS = 7;
// 層のずらし幅（マス）
const SHIFT = 1 / 3;

type LogoCell = readonly [column: number, row: number];

const CELLS: readonly LogoCell[] = TITLE.split("").flatMap((letter, index) =>
	(FONT[letter] ?? []).flatMap((row, y) =>
		row.split("").flatMap((mark, x): LogoCell[] => (mark === "#" ? [[index * 6 + x, y]] : [])),
	),
);

// 奥の層から順に描く
const LAYERS = [
	{ className: classes.logoDeep, shift: SHIFT * 2 },
	{ className: classes.logoSky, shift: SHIFT },
] as const;

type Props = {
	// 1マスの大きさ（px）。3の倍数
	cell: number;
	className?: string;
};

export function KasaneLogo({ cell, className }: Props) {
	const width = LOGO_COLUMNS + SHIFT * 2;
	const height = LOGO_ROWS + SHIFT * 2;
	return (
		<svg
			width={width * cell}
			height={height * cell}
			viewBox={`0 0 ${width} ${height}`}
			className={className}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{LAYERS.map(({ className: layer, shift }) => (
				<g key={shift} className={layer} transform={`translate(${shift} ${shift})`}>
					{CELLS.map(([x, y]) => (
						<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
					))}
				</g>
			))}
			<g className={classes.logoFace}>
				{CELLS.map(([x, y]) => (
					<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
				))}
			</g>
		</svg>
	);
}
