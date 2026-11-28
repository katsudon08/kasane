import { describe, expect, it } from "vitest";

import { PIXEL_ICON_NAMES, PIXEL_ICON_SIZE, pixelIconCells } from "./pixel-icons";

// 管制室の画面で使うピクセル絵のアイコンは、どれも児童画面と同じ9×9マスの決まりで描く
describe.each(PIXEL_ICON_NAMES)("pixelIconCells（%s）", (name) => {
	const cells = pixelIconCells(name);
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
});
