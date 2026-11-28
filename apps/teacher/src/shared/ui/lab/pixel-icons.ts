/*
 * ピクセル絵のアイコン（UI設計の先行作業の試作）
 * 9×9マスの絵。児童画面の試作（apps/studentのshared/ui/lab/pixel-icons.ts）から、教師画面で使うものだけを写す
 * - 線は1マスか3マスの太さ。描く大きさで1マスが3px前後になり、階段が見える
 * - 形の範囲が9×9の真ん中に来るように描く
 */
export const PIXEL_ICON_SIZE = 9;

const ICONS = {
	chevronLeft: [
		".........",
		".....##..",
		"....##...",
		"...##....",
		"..##.....",
		"...##....",
		"....##...",
		".....##..",
		".........",
	],
	alert: [
		"....#....",
		"...###...",
		"...#.#...",
		"..##.##..",
		"..##.##..",
		".###.###.",
		".#######.",
		"####.####",
		"#########",
	],
} as const;

export type PixelIconName = keyof typeof ICONS | "chevronRight";

export const PIXEL_ICON_NAMES: readonly PixelIconName[] = ["chevronLeft", "chevronRight", "alert"];

function mirror(rows: readonly string[]): string[] {
	return rows.map((row) => row.split("").reverse().join(""));
}

function rowsOf(name: PixelIconName): readonly string[] {
	if (name === "chevronRight") return mirror(ICONS.chevronLeft);
	return ICONS[name];
}

// アイコンの埋めるマスの位置（左上を0とし、右と下へ数える）。「#」が埋めるマス
export function pixelIconCells(name: PixelIconName): (readonly [number, number])[] {
	const cells: (readonly [number, number])[] = [];
	rowsOf(name).forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			if (row.charAt(x) === "#") cells.push([x, y]);
		}
	});
	return cells;
}
