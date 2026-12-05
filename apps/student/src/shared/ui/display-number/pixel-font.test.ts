import { describe, expect, it } from "vitest";

import { PIXEL_GLYPH_HEIGHT, PIXEL_GLYPH_WIDTH, pixelCells } from "./pixel-font";

describe("pixelCells", () => {
	it("1文字の幅はピクセルの字の幅、高さはピクセルの字の高さ", () => {
		const { width, height } = pixelCells("7");
		expect(width).toBe(PIXEL_GLYPH_WIDTH);
		expect(height).toBe(PIXEL_GLYPH_HEIGHT);
	});

	it("2文字は、字と字の間を1マス空けて並べる", () => {
		expect(pixelCells("12").width).toBe(PIXEL_GLYPH_WIDTH * 2 + 1);
	});

	it("2文字目のマスは、1文字目の幅と間の1マスの分だけ右にある", () => {
		const one = pixelCells("1").cells;
		const both = pixelCells("11").cells;
		expect(both).toHaveLength(one.length * 2);
		expect(both.slice(one.length)).toEqual(one.map(([x, y]) => [x + PIXEL_GLYPH_WIDTH + 1, y]));
	});

	it("「1」のいちばん下の行は、横いっぱいに埋まっている", () => {
		const bottom = pixelCells("1").cells.filter(([, y]) => y === PIXEL_GLYPH_HEIGHT - 1);
		expect(bottom.map(([x]) => x)).toEqual([0, 1, 2, 3, 4, 5]);
	});

	it("0〜9とFは、どれも少なくとも1マスある", () => {
		for (const letter of "0123456789F") {
			expect(pixelCells(letter).cells.length).toBeGreaterThan(0);
		}
	});

	it("ピクセルの字がない文字は、マスを持たない（幅は1文字分取る）", () => {
		const { width, cells } = pixelCells("?");
		expect(width).toBe(PIXEL_GLYPH_WIDTH);
		expect(cells).toEqual([]);
	});
});
