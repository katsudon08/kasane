/*
 * 画面の名前（どの画面でも同じ）
 * 番号があれば「Lv.」を付けて札（壁の色の面に灰色の枠）に入れて前に置き、札の中央を名前の字の形の中央にそろえる
 * ドット絵のフォントで描く（児童が入れた迷路の名前も同じ）
 * このフォントにない字（漢字は約6700字まで）は、BIZ UDPGothicで描かれる
 */
import type { ReactNode } from "react";

import { DisplayNumber } from "../display-number";
import { themeStyles } from "../theme";

import classes from "./title.module.css";

type TitleProps = {
	no?: number;
	children: ReactNode;
};

export function Title({ no, children }: TitleProps) {
	return (
		<h1 className={`${classes.sign} ${themeStyles.display}`}>
			{no !== undefined && (
				<span className={`${classes.signNumber} ${themeStyles.framed}`}>
					{/* 番号は「Lv.」（レベル）として見せる。ホームの問題のカードと同じ */}
					<span className={classes.signLevel} data-digit={no}>
						<span className={classes.signLevelLabel}>Lv.</span>
						<DisplayNumber value={no} size={28} />
					</span>
				</span>
			)}
			{children}
		</h1>
	);
}
