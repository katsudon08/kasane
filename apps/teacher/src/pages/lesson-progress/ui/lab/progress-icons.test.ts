import { describe, expect, it } from "vitest";

import { PROGRESS_ICON_NAMES, PROGRESS_ICON_SIZE, progressIconCells } from "./progress-icons";

function filledOf(cells: (readonly [number, number])[]) {
	return (x: number, y: number) => cells.some(([cx, cy]) => cx === x && cy === y);
}

// 進み具合のピクセル絵のアイコンは、どれも児童画面と同じ9×9マスの決まりで描く
describe.each(PROGRESS_ICON_NAMES)("progressIconCells（%s）", (name) => {
	const cells = progressIconCells(name);
	const xs = cells.map(([x]) => x);
	const ys = cells.map(([, y]) => y);

	it("9×9マスの中に1マス以上ある", () => {
		expect(cells.length).toBeGreaterThan(0);
		for (const [x, y] of cells) {
			expect(x).toBeGreaterThanOrEqual(0);
			expect(x).toBeLessThan(PROGRESS_ICON_SIZE);
			expect(y).toBeGreaterThanOrEqual(0);
			expect(y).toBeLessThan(PROGRESS_ICON_SIZE);
		}
	});

	it("形の範囲が、上下左右の真ん中にある", () => {
		expect(Math.min(...xs) + Math.max(...xs)).toBe(PROGRESS_ICON_SIZE - 1);
		expect(Math.min(...ys) + Math.max(...ys)).toBe(PROGRESS_ICON_SIZE - 1);
	});
});

// 「成功」に付けるチェック。失敗の×と形で見分けられるようにする
describe("progressIconCells（チェック）", () => {
	const cells = progressIconCells("check");
	const filled = filledOf(cells);

	it("右上が長い線の先、左の真ん中より下が短い線の先になる（右下と左上の角は空ける）", () => {
		expect(filled(PROGRESS_ICON_SIZE - 1, 1)).toBe(true);
		expect(filled(0, 3)).toBe(true);
		expect(filled(0, 0)).toBe(false);
		expect(filled(PROGRESS_ICON_SIZE - 1, PROGRESS_ICON_SIZE - 1)).toBe(false);
	});

	it("×と同じ形にならない（左右対称でない）", () => {
		const mirrored = cells.every(([x, y]) => filled(PROGRESS_ICON_SIZE - 1 - x, y));
		expect(mirrored).toBe(false);
	});
});

// 「授業を終える」に付ける停止の四角。中まで埋めた四角にする
describe("progressIconCells（停止）", () => {
	const cells = progressIconCells("stop");
	const xs = cells.map(([x]) => x);
	const ys = cells.map(([, y]) => y);

	it("範囲の中のマスをすべて埋めた正方形になる", () => {
		const width = Math.max(...xs) - Math.min(...xs) + 1;
		const height = Math.max(...ys) - Math.min(...ys) + 1;
		expect(width).toBe(height);
		expect(cells.length).toBe(width * height);
	});
});
