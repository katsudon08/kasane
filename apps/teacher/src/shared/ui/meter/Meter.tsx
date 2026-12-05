/*
 * 表示器（管制室の部品）
 * 壁の色の面に灰色の枠を付け、名前と、太字の大きな数字と単位を一行に並べる（色の面にはしない）
 * - 数がまだ分からないとき（valueがnull）は、数字2桁の場所の真ん中に短い棒を2本出す（「--」）。0と見分けられるようにする
 *   フォントの「-」は数字の高さの真ん中より下に長く出るので、棒は字ではなく背景で描く
 * - 数が増えたときだけ、数字を弾ませる。分からない状態から数が分かったとき（開き直したときなど）は弾ませない
 */
import { useState } from "react";
import type { ReactNode } from "react";

import { themeStyles } from "../theme";

import classes from "./meter.module.css";

type Props = {
	label: ReactNode;
	value: number | null;
	unit: ReactNode;
	className?: string;
};

export function Meter({ label, value, unit, className }: Props) {
	const [shown, setShown] = useState(value);
	// 増えた回数。数字の要素のkeyにして、増えるたびに作り直して動きをやり直す
	const [bumps, setBumps] = useState(0);
	if (value !== shown) {
		setShown(value);
		if (value !== null && shown !== null && value > shown) setBumps(bumps + 1);
	}

	const valueNames = [classes.meterValue, bumps > 0 && classes.bump].filter(Boolean).join(" ");
	return (
		<div className={[classes.meter, themeStyles.framed, className].filter(Boolean).join(" ")}>
			<span className={classes.meterLabel}>{label}</span>
			<span className={classes.meterReading}>
				{value === null ? (
					<span className={classes.meterBlank} role="img" aria-label="まだ分かりません" />
				) : (
					<span key={bumps} className={valueNames}>
						{value}
					</span>
				)}
				<span className={classes.meterUnit}>{unit}</span>
			</span>
		</div>
	);
}
