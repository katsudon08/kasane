import type { Program } from "@kasane/core";
import { describe, expect, it } from "vitest";

import { cardNumbers, pathKey } from "./card-numbers";

describe("cardNumbers（並べたカードの番号。くりかえし終わりも1枚と数える）", () => {
	it("命令だけなら、上から1・2・3と数える", () => {
		const program: Program = [{ type: "forward" }, { type: "right" }, { type: "fill" }];
		const { card, end } = cardNumbers(program);
		expect([pathKey([0]), pathKey([1]), pathKey([2])].map((key) => card.get(key))).toEqual([
			1, 2, 3,
		]);
		expect(end.size).toBe(0);
	});

	it("くりかえしの中のカードの次に、くりかえし終わりを1枚と数え、その後のカードの番号は1つ増える", () => {
		const program: Program = [
			{ type: "forward" },
			{ type: "repeat", times: 2, body: [{ type: "forward" }, { type: "right" }] },
			{ type: "fill" },
		];
		const { card, end } = cardNumbers(program);
		expect(card.get(pathKey([0]))).toBe(1);
		expect(card.get(pathKey([1]))).toBe(2);
		expect(card.get(pathKey([1, 0]))).toBe(3);
		expect(card.get(pathKey([1, 1]))).toBe(4);
		expect(end.get(pathKey([1]))).toBe(5);
		expect(card.get(pathKey([2]))).toBe(6);
	});

	it("入れ子のくりかえしは、内側のくりかえし終わりを先に数える", () => {
		const program: Program = [
			{
				type: "repeat",
				times: 2,
				body: [{ type: "repeat", times: 3, body: [{ type: "forward" }] }],
			},
		];
		const { card, end } = cardNumbers(program);
		expect(card.get(pathKey([0]))).toBe(1);
		expect(card.get(pathKey([0, 0]))).toBe(2);
		expect(card.get(pathKey([0, 0, 0]))).toBe(3);
		expect(end.get(pathKey([0, 0]))).toBe(4);
		expect(end.get(pathKey([0]))).toBe(5);
	});

	it("中が空のくりかえしも、くりかえすとくりかえし終わりの2枚と数える", () => {
		const program: Program = [{ type: "repeat", times: 2, body: [] }, { type: "left" }];
		const { card, end } = cardNumbers(program);
		expect(card.get(pathKey([0]))).toBe(1);
		expect(end.get(pathKey([0]))).toBe(2);
		expect(card.get(pathKey([1]))).toBe(3);
	});

	it("最後の番号は、カードの枚数（命令の数＋くりかえしの数）と同じ", () => {
		const program: Program = [
			{ type: "forward" },
			{ type: "repeat", times: 2, body: [{ type: "forward" }, { type: "right" }] },
			{ type: "fill" },
			{ type: "forward" },
		];
		const { card, end } = cardNumbers(program);
		const largest = Math.max(...card.values(), ...end.values());
		// 命令6つ（くりかえすも1つ）と、くりかえし終わり1枚
		expect(largest).toBe(7);
		expect(card.size + end.size).toBe(7);
	});
});
