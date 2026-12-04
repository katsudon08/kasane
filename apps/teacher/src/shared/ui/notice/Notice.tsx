/*
 * 注意の札（児童画面のNoticeと同じ形）
 * 黄と黒の規制線の縞で縁取り、注意の印と文を並べる。モーダルにはしない（読んだら閉じる手間をかけさせない）
 * NoticeDock: 札を出す場所。どの画面でも画面の下の真ん中に、上に重ねて出す
 *   出る場所が毎回同じなので、何かあったら下を見ればよい
 */
import type { ReactNode } from "react";

import { Icon } from "../icon";
import { themeStyles } from "../theme";

import classes from "./notice.module.css";

export function Notice({ children }: { children: ReactNode }) {
	return (
		<div className={`${classes.noticeCard} ${themeStyles.framed}`} role="alert">
			<span className={`${classes.noticeIcon} ${themeStyles.pixel}`}>
				<Icon name="alert" size={27} />
			</span>
			<p className={classes.noticeText}>{children}</p>
		</div>
	);
}

export function NoticeDock({ children }: { children: ReactNode }) {
	return <div className={classes.noticeDock}>{children}</div>;
}
