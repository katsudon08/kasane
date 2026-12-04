import { describe, expect, it } from "vitest";

import { PIXEL_ICON_SIZE, pixelIconCells } from "./pixel-icons";

// しょうさい画面の「この迷路を作り変える」に付けるえんぴつ
describe("pixelIconCells（えんぴつ）", () => {
	const cells = pixelIconCells("pencil");
	const xs = cells.map(([x]) => x);
	const ys = cells.map(([, y]) => y);

	it("9×9マスの中に1マス以上ある", () => {
		expect(cells.length).toBeGreaterThan(0);
		for (const [x, y] of cells) {
			expect(x).toBeGreaterThanOrEqual(0);
			expect(x).toBeLessThan(PIXEL_ICON_SIZE);
			expect(y).toBeGreaterThanOrEqual(0);
			expect(y).toBeLessThan(PIXEL_ICON_SIZE);
		}
	});

	it("形の範囲が、上下左右の真ん中にある", () => {
		expect(Math.min(...xs) + Math.max(...xs)).toBe(PIXEL_ICON_SIZE - 1);
		expect(Math.min(...ys) + Math.max(...ys)).toBe(PIXEL_ICON_SIZE - 1);
	});

	it("右上の消しゴムと、左下の芯の向きに描く（左上と右下の角は空ける）", () => {
		const filled = (x: number, y: number) => cells.some(([cx, cy]) => cx === x && cy === y);
		expect(filled(PIXEL_ICON_SIZE - 1, 0)).toBe(true);
		expect(filled(0, PIXEL_ICON_SIZE - 1)).toBe(true);
		expect(filled(0, 0)).toBe(false);
		expect(filled(PIXEL_ICON_SIZE - 1, PIXEL_ICON_SIZE - 1)).toBe(false);
	});
});
