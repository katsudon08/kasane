import { describe, expect, it } from "vitest";

import { PIXEL_GLYPH_HEIGHT, PIXEL_GLYPH_WIDTH, pixelCells } from "./pixel-font";

// めいろをつくる画面の大きさのボタン（「5×5」）に使う「×」
describe("pixelCells（×）", () => {
	const { cells } = pixelCells("×");
	const xs = cells.map(([x]) => x);
	const ys = cells.map(([, y]) => y);

	it("「×」は、少なくとも1マスある", () => {
		expect(cells.length).toBeGreaterThan(0);
	});

	it("形の範囲が、字の箱の上下左右の真ん中にある（数字の高さの真ん中にそろう）", () => {
		expect(Math.min(...xs) + Math.max(...xs)).toBe(PIXEL_GLYPH_WIDTH - 1);
		expect(Math.min(...ys) + Math.max(...ys)).toBe(PIXEL_GLYPH_HEIGHT - 1);
	});

	it("左右と上下を裏返しても、同じ形", () => {
		const key = ([x, y]: readonly [number, number]) => `${x},${y}`;
		const original = cells.map(key).sort();
		const mirrored = cells.map(([x, y]) => key([PIXEL_GLYPH_WIDTH - 1 - x, y])).sort();
		const flipped = cells.map(([x, y]) => key([x, PIXEL_GLYPH_HEIGHT - 1 - y])).sort();
		expect(mirrored).toEqual(original);
		expect(flipped).toEqual(original);
	});

	it("「5×5」は、数字と同じ幅の3文字を、1マスずつ空けて並べる", () => {
		expect(pixelCells("5×5").width).toBe(PIXEL_GLYPH_WIDTH * 3 + 2);
	});
});
