import { describe, expect, it } from "vitest";

import { pixelArtCells } from "../../../../shared/ui/lab";
import { DOWNLOAD_ICON, DOWNLOAD_ICON_SIZE } from "./download-icon";

describe("DOWNLOAD_ICON", () => {
	it("9×9マスで描いてある", () => {
		expect(DOWNLOAD_ICON).toHaveLength(DOWNLOAD_ICON_SIZE);
		for (const row of DOWNLOAD_ICON) expect(row).toHaveLength(DOWNLOAD_ICON_SIZE);
	});

	it("形の範囲が、上下左右の真ん中にある", () => {
		const cells = pixelArtCells(DOWNLOAD_ICON);
		const xs = cells.map(([x]) => x);
		const ys = cells.map(([, y]) => y);
		expect(Math.min(...xs) + Math.max(...xs)).toBe(DOWNLOAD_ICON_SIZE - 1);
		expect(Math.min(...ys) + Math.max(...ys)).toBe(DOWNLOAD_ICON_SIZE - 1);
	});

	it("左右対称", () => {
		for (const row of DOWNLOAD_ICON) expect(row).toBe(row.split("").reverse().join(""));
	});
});
