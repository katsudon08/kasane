import { describe, expect, it } from "vitest";

import { PIXEL_ICON_SIZE, pixelIconCells } from "./pixel-icons";

// めいろをつくる画面の「階を減らす」に付けるマイナス
describe("pixelIconCells（マイナス）", () => {
	const minus = pixelIconCells("minus");
	const key = ([x, y]: readonly [number, number]) => `${x},${y}`;

	it("9×9マスの中に1マス以上ある", () => {
		expect(minus.length).toBeGreaterThan(0);
		for (const [x, y] of minus) {
			expect(x).toBeGreaterThanOrEqual(0);
			expect(x).toBeLessThan(PIXEL_ICON_SIZE);
			expect(y).toBeGreaterThanOrEqual(0);
			expect(y).toBeLessThan(PIXEL_ICON_SIZE);
		}
	});

	it("「階を足す」のプラスの横の棒と、同じ形・同じ位置", () => {
		const plusBar = pixelIconCells("plus").filter(([, y]) => y >= 3 && y <= 5);
		expect(minus.map(key).sort()).toEqual(plusBar.map(key).sort());
	});
});
