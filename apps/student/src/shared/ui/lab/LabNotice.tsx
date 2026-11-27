/*
 * 注意の札（UI設計の先行作業の試作。めいろをつくるの置けない理由・授業に参加するの失敗などで同じ）
 * 黄と黒の規制線の縞で縁取り、注意の印と文を並べる。モーダルにはしない（読んだら閉じる手間をかけさせない）
 * LabNoticeDock: 札を出す場所。どの画面でも画面の下の真ん中に、上に重ねて出す
 *   中身を押し下げないので、札が出てもボタンが動かない。出る場所が毎回同じなので、何かあったら下を見ればよい
 *   ピクセルの角の板（clip-path）の中に置くと、札も板の形で切れるので、画面の一番外に置く
 */
import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { LabIcon } from "./LabIcon";

import classes from "./lab.module.css";

export function LabNotice({ children }: { children: ReactNode }) {
	return (
		<div className={`${classes.noticeCard} ${classes.framed}`} role="alert">
			<span className={`${classes.noticeIcon} ${classes.pixel}`}>
				<LabIcon
					name="alert"
					size={27}
					fallback={<TriangleAlert aria-hidden size={28} strokeWidth={2.5} />}
				/>
			</span>
			<p className={classes.noticeText}>{children}</p>
		</div>
	);
}

export function LabNoticeDock({ children }: { children: ReactNode }) {
	return <div className={classes.noticeDock}>{children}</div>;
}
