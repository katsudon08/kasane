/*
 * ピクセルの字（UI設計の先行作業の試作）
 * 入口の背景の「KASANE」や、試験場の3Dの「1F」と同じ、マスを埋めて作る太い字（6×8マス、線は2マスの太さ）
 * 画面の数字（問題の番号・カードの上限など）と、3Dの階の表示・迷路の大きさ（5×5）で同じ字を使う
 */
export const PIXEL_GLYPH_WIDTH = 6;
export const PIXEL_GLYPH_HEIGHT = 8;
// 字と字の間（マス）
const LETTER_SPACING = 1;

// #がマスを埋めるところ
const GLYPHS: Readonly<Record<string, readonly string[]>> = {
	"0": [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
	"1": ["..##..", ".###..", "####..", "..##..", "..##..", "..##..", "..##..", "######"],
	"2": [".####.", "##..##", "....##", "...##.", "..##..", ".##...", "##....", "######"],
	"3": ["#####.", "....##", "....##", ".####.", "....##", "....##", "....##", "#####."],
	"4": ["...##.", "..###.", ".####.", "##.##.", "######", "...##.", "...##.", "...##."],
	"5": ["######", "##....", "##....", "#####.", "....##", "....##", "##..##", ".####."],
	"6": [".####.", "##....", "##....", "#####.", "##..##", "##..##", "##..##", ".####."],
	"7": ["######", "....##", "...##.", "..##..", "..##..", ".##...", ".##...", ".##..."],
	"8": [".####.", "##..##", "##..##", ".####.", "##..##", "##..##", "##..##", ".####."],
	"9": [".####.", "##..##", "##..##", "##..##", ".#####", "....##", "....##", ".####."],
	F: ["######", "##....", "##....", "#####.", "##....", "##....", "##....", "##...."],
	// 大きさ（「5×5」）の×。線は数字と同じ2マスの太さで、数字の高さの真ん中に置く
	"×": ["......", "##..##", ".####.", "..##..", "..##..", ".####.", "##..##", "......"],
};

export type PixelCell = readonly [x: number, y: number];

// 文字列を、埋めるマスの位置（左上を0とし、右と下へ数える）と、全体の幅・高さ（マス）にする
export function pixelCells(text: string): {
	cells: PixelCell[];
	width: number;
	height: number;
} {
	const letters: string[] = [];
	for (let index = 0; index < text.length; index++) letters.push(text.charAt(index));
	const cells: PixelCell[] = [];
	letters.forEach((letter, index) => {
		const left = index * (PIXEL_GLYPH_WIDTH + LETTER_SPACING);
		(GLYPHS[letter] ?? []).forEach((row, y) => {
			for (let x = 0; x < row.length; x++) {
				if (row.charAt(x) === "#") cells.push([left + x, y]);
			}
		});
	});
	const width =
		letters.length === 0
			? 0
			: letters.length * PIXEL_GLYPH_WIDTH + (letters.length - 1) * LETTER_SPACING;
	return { cells, width, height: PIXEL_GLYPH_HEIGHT };
}
