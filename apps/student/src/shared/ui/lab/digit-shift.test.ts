import { describe, expect, it } from "vitest";

import { digitInkShift } from "./digit-shift";

describe("digitInkShift", () => {
	it("左右の余白が同じ数字は、ずらさない", () => {
		expect(digitInkShift("0", "bold")).toBe(0);
		expect(digitInkShift("0", "regular")).toBe(0);
	});

	it("右の余白が広い「1」は、右へずらす（右の余白と左の余白の差の半分）", () => {
		expect(digitInkShift("1", "bold")).toBeCloseTo((0.21 - 0.072) / 2, 6);
		expect(digitInkShift("1", "regular")).toBeCloseTo((0.234 - 0.09) / 2, 6);
	});

	it("左の余白が広い「7」は、左へずらす", () => {
		expect(digitInkShift("7", "bold")).toBeLessThan(0);
	});

	it("2けた以上は、最初の数字の左の余白と、最後の数字の右の余白で決める", () => {
		expect(digitInkShift("13", "bold")).toBeCloseTo((0.098 - 0.072) / 2, 6);
	});

	it("数字でない字を含むときは、ずらさない", () => {
		expect(digitInkShift("", "bold")).toBe(0);
		expect(digitInkShift("F", "bold")).toBe(0);
		expect(digitInkShift("1F", "bold")).toBe(0);
	});
});
