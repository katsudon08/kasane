/*
 * 数字の形を、字の箱の左右の真ん中に置くためのずらし幅（em）
 * BIZ UDPGothicの数字は、字の箱に対する形の左右の余白が数字ごとに違う（「1」は右が広い）ので、箱を中央に置いても形が左右に寄る
 * 値は、ブラウザーのcanvasで測った割合。left: 字の箱の左端から形の左端まで、right: 形の右端から字の箱の右端まで
 */
type Bearing = readonly [left: number, right: number];

const BOLD: Readonly<Record<string, Bearing>> = {
	"0": [0.07, 0.07],
	"1": [0.072, 0.21],
	"2": [0.082, 0.088],
	"3": [0.04, 0.098],
	"4": [0.033, 0.054],
	"5": [0.084, 0.089],
	"6": [0.081, 0.076],
	"7": [0.086, 0.059],
	"8": [0.063, 0.075],
	"9": [0.063, 0.096],
};

const REGULAR: Readonly<Record<string, Bearing>> = {
	"0": [0.082, 0.082],
	"1": [0.09, 0.234],
	"2": [0.097, 0.099],
	"3": [0.067, 0.103],
	"4": [0.038, 0.067],
	"5": [0.103, 0.096],
	"6": [0.092, 0.095],
	"7": [0.105, 0.073],
	"8": [0.081, 0.088],
	"9": [0.087, 0.101],
};

// 右へずらす幅（em。負なら左へ）。数字だけの文字列で、最初の数字の左の余白と最後の数字の右の余白から求める
export function digitInkShift(text: string, weight: "regular" | "bold"): number {
	const table = weight === "bold" ? BOLD : REGULAR;
	for (let index = 0; index < text.length; index++) {
		if (table[text.charAt(index)] === undefined) return 0;
	}
	const first = table[text.charAt(0)];
	const last = table[text.charAt(text.length - 1)];
	if (first === undefined || last === undefined) return 0;
	return (last[1] - first[0]) / 2;
}
