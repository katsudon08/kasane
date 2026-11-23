import { describe, expect, it } from "vitest";

import { PIXEL_ICON_SIZE, pixelIconCells } from "./pixel-icons";
import type { PixelIconName } from "./pixel-icons";

const NAMES: PixelIconName[] = [
	"arrowUp",
	"turnRight",
	"turnLeft",
	"fill",
	"repeat",
	"play",
	"pause",
	"plus",
	"star",
	"lock",
	"chevronLeft",
	"chevronRight",
	"chevronDown",
	"chevronUp",
	"trash",
	"alert",
	"skip",
	"battery",
	"cross",
	"qr",
];

describe("pixelIconCells", () => {
	it("どのアイコンも、9×9マスの中に1マス以上ある", () => {
		for (const name of NAMES) {
			const cells = pixelIconCells(name);
			expect(cells.length).toBeGreaterThan(0);
			for (const [x, y] of cells) {
				expect(x).toBeGreaterThanOrEqual(0);
				expect(x).toBeLessThan(PIXEL_ICON_SIZE);
				expect(y).toBeGreaterThanOrEqual(0);
				expect(y).toBeLessThan(PIXEL_ICON_SIZE);
			}
		}
	});

	it("左に曲がるは、右に曲がるを左右に裏返したもの", () => {
		const right = pixelIconCells("turnRight");
		const left = pixelIconCells("turnLeft");
		const mirrored = right.map(([x, y]) => `${PIXEL_ICON_SIZE - 1 - x},${y}`).sort();
		expect(left.map(([x, y]) => `${x},${y}`).sort()).toEqual(mirrored);
	});

	it("上向きの山形は、下向きの山形を上下に裏返したもの", () => {
		const down = pixelIconCells("chevronDown");
		const up = pixelIconCells("chevronUp");
		const flipped = down.map(([x, y]) => `${x},${PIXEL_ICON_SIZE - 1 - y}`).sort();
		expect(up.map(([x, y]) => `${x},${y}`).sort()).toEqual(flipped);
	});

	it("左右対称に描いたアイコンは、形の範囲が左右の真ん中にある", () => {
		for (const name of ["arrowUp", "plus", "star", "lock", "pause", "alert", "battery"] as const) {
			const xs = pixelIconCells(name).map(([x]) => x);
			expect(Math.min(...xs) + Math.max(...xs)).toBe(PIXEL_ICON_SIZE - 1);
		}
	});
});
