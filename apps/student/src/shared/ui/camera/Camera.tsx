/*
 * QRを読み取るカメラ（授業に参加する・めいろをもらうで同じ）
 * 残りの高さいっぱいに映し、読み取る場所の目安として、真ん中の正方形の四隅に白い太いかぎを置く
 * 映像（QRを読み取る部品）はchildrenで受け取り、枠いっぱいに敷く
 * 渡さないとき（Storybook）は、映像の代わりに暗い色のまま（カメラにはつながない）
 */
import type { ReactNode } from "react";

import { themeStyles } from "../theme";

import classes from "./camera.module.css";

export function Camera({ children }: { children?: ReactNode }) {
	return (
		<section className={`${classes.camera} ${themeStyles.pixel}`} aria-label="カメラ">
			{children !== undefined && <div className={classes.video}>{children}</div>}
			<span className={classes.finder} aria-hidden>
				<span className={classes.corner} data-at="top-left" />
				<span className={classes.corner} data-at="top-right" />
				<span className={classes.corner} data-at="bottom-left" />
				<span className={classes.corner} data-at="bottom-right" />
			</span>
		</section>
	);
}
