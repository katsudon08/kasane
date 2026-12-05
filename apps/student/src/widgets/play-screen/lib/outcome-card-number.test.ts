import { TUTORIALS, compile } from "@kasane/core";
import type { Command, Maze } from "@kasane/core";
import { describe, expect, it } from "vitest";

import { failedCardNumber } from "./outcome";

function tutorialMaze(no: number): Maze {
	const tutorial = TUTORIALS[no - 1];
	if (tutorial === undefined) throw new Error(`チュートリアル${no}がない`);
	return tutorial.maze;
}

// 失敗の文言の「{n}まい目」は、並べたカードの番号と同じく、「くりかえし終わり」も1枚と数える
describe("failedCardNumber（くりかえし終わりも数える）", () => {
	it("くりかえしの後のカードでぶつかったら、くりかえし終わりの分も数えた番号", () => {
		// 1 くりかえす［2 前］、3 くりかえし終わり、4 右、5 前（問題1は、スタートの右の列から下は壁）
		const program: Command[] = [
			{ type: "repeat", times: 2, body: [{ type: "forward" }] },
			{ type: "right" },
			{ type: "forward" },
		];
		const result = compile(tutorialMaze(1), program);

		expect(result.outcome).toBe("bump");
		expect(failedCardNumber(program, result)).toBe(5);
	});
});
