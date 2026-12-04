import { describe, expect, it } from "vitest";

import { GOAL_BATTERY, pixelArtCells } from "./pixel-icons";

describe("pixelArtCells", () => {
	it("「#」のマスの位置を、左上を0として右と下へ数えて返す", () => {
		expect(pixelArtCells(["#..", ".#.", "..#"])).toEqual([
			[0, 0],
			[1, 1],
			[2, 2],
		]);
	});

	it("「#」がなければ、マスを持たない", () => {
		expect(pixelArtCells(["...", "..."])).toEqual([]);
	});
});

describe("GOAL_BATTERY（ゴールの電池）", () => {
	// 目盛りがあるかを見る真ん中の列
	const MIDDLE = 4;

	it("幅9マス・高さ10マスで描く（アイコンと同じ幅で、縦だけ1マス高い）", () => {
		expect(GOAL_BATTERY).toHaveLength(10);
		for (const row of GOAL_BATTERY) expect(row).toHaveLength(9);
	});

	it("一番上は出っ張り、その下と一番下は枠の横線", () => {
		expect(GOAL_BATTERY[0]).toBe("...###...");
		expect(GOAL_BATTERY[1]).toBe(".#######.");
		expect(GOAL_BATTERY[9]).toBe(".#######.");
	});

	it("枠の中の目盛りは3本で、枠と目盛り・目盛りどうしの間はどれも1マス", () => {
		const inner = GOAL_BATTERY.slice(2, 9).map((row) => row.charAt(MIDDLE));
		expect(inner.join("")).toBe(".#.#.#.");
	});

	it("目盛りは、枠の左右の線から1マス離れている", () => {
		for (const row of GOAL_BATTERY.slice(2, 9)) {
			expect(row.charAt(1)).toBe("#");
			expect(row.charAt(2)).toBe(".");
			expect(row.charAt(6)).toBe(".");
			expect(row.charAt(7)).toBe("#");
		}
	});
});
