/*
 * 並べたカードの番号（カードの並びの番号と、失敗の文言の「{n}まい目」で同じ数え方にする）
 * 机に並べたカードを上から数えた順（1始まり）。「くりかえし終わり」も1枚のカードとして数える
 * カードの枚数の上限（validateProgramの、命令の数＋くりかえしの数）と同じ数え方なので、最後の番号が枚数になる
 * 木構造には「くりかえし終わり」が残らないので、くりかえしの位置（path）で番号を引く
 */
import type { Program } from "@kasane/core";

export type CardNumbers = {
	// 命令のカードの番号。キーは命令の位置（pathKey）
	card: ReadonlyMap<string, number>;
	// 「くりかえし終わり」の番号。キーは、閉じるくりかえしの位置（pathKey）
	end: ReadonlyMap<string, number>;
};

// 位置（path）を、番号を引くキーにする
export function pathKey(path: readonly number[]): string {
	return path.join(".");
}

export function cardNumbers(program: Program): CardNumbers {
	const card = new Map<string, number>();
	const end = new Map<string, number>();
	let number = 0;

	const walk = (body: Program, bodyPath: readonly number[]) => {
		body.forEach((command, index) => {
			const path = [...bodyPath, index];
			number += 1;
			card.set(pathKey(path), number);
			if (command.type !== "repeat") return;
			walk(command.body, path);
			number += 1;
			end.set(pathKey(path), number);
		});
	};

	walk(program, []);
	return { card, end };
}
