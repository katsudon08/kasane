/*
 * 箱の中に置く数字（UI設計の先行作業の試作）
 * - 上下: 字の高さ（上端は大文字の高さ・下端はベースライン）だけを箱にする（trim）。中央に置くと形も中央に来る
 * - 左右: 数字ごとの形の左右の余白の差を、ずらして打ち消す（digitInkShift）
 * trimをfalseにすると、上下はそのまま（行の高さで中央に置く場所に使う）で、左右だけをずらす
 */
import { digitInkShift } from "./digit-shift";

import classes from "./lab.module.css";

type Props = {
	value: number | string;
	weight?: "regular" | "bold";
	trim?: boolean;
	className?: string;
};

export function Digits({ value, weight = "bold", trim = true, className }: Props) {
	const text = String(value);
	const names = [trim ? classes.digits : classes.shifted, className].filter(Boolean).join(" ");
	return (
		<span className={names} style={{ translate: `${digitInkShift(text, weight)}em 0` }}>
			{text}
		</span>
	);
}
