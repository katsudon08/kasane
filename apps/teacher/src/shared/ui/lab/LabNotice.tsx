/*
 * 注意の札（UI設計の先行作業の試作。児童画面のLabNoticeと同じ形）
 * 黄と黒の規制線の縞で縁取り、注意の印と文を並べる。モーダルにはしない（読んだら閉じる手間をかけさせない）
 */
import type { ReactNode } from "react";

import { LabIcon } from "./LabIcon";

import classes from "./lab.module.css";

export function LabNotice({ children }: { children: ReactNode }) {
	return (
		<div className={`${classes.noticeCard} ${classes.framed}`} role="alert">
			<span className={`${classes.noticeIcon} ${classes.pixel}`}>
				<LabIcon name="alert" size={27} />
			</span>
			<p className={classes.noticeText}>{children}</p>
		</div>
	);
}
