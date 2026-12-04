/*
 * 画面の上部の「もどる」と画面の名前（UI設計の先行作業の試作。プレイ画面としょうさい画面で同じ）
 * - もどる: 棒のない「＜」のピクセル絵。LabBackButtonはボタン、LabBackLinkは画面を移るリンク（TanStack RouterのcreateLinkで作る）
 * - 画面の名前: 番号があれば「Lv.」を付けて札（壁の色の面に灰色の枠）に入れて前に置き、札の中央を名前の字の形の中央にそろえる
 *   ドット絵のフォントで描く（児童が入れた迷路の名前も同じ）
 *   このフォントにない字（漢字は約6700字まで）は、BIZ UDPGothicで描かれる
 */
import { createLink } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ReactNode, Ref } from "react";

import { LabIcon } from "./LabIcon";
import { LabNumber } from "./LabNumber";

import classes from "./lab.module.css";

export function LabBackButton({ label, onClick }: { label: string; onClick?: () => void }) {
	return (
		<button
			type="button"
			className={`${classes.back} ${classes.pixel}`}
			aria-label={label}
			onClick={onClick}
		>
			<LabIcon name="chevronLeft" size={36} />
		</button>
	);
}

function LabBackAnchor({
	label,
	className,
	ref,
	...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
	label: string;
	ref?: Ref<HTMLAnchorElement>;
}) {
	// Linkも、今の画面へのリンクのときなどにclassNameを渡すので、上書きされないよう部品のクラスに足す
	const names = [classes.back, classes.pixel, className].filter(Boolean).join(" ");
	return (
		<a ref={ref} {...rest} className={names} aria-label={label}>
			<LabIcon name="chevronLeft" size={36} />
		</a>
	);
}

export const LabBackLink = createLink(LabBackAnchor);

type TitleProps = {
	no?: number;
	children: ReactNode;
};

export function LabTitle({ no, children }: TitleProps) {
	return (
		<h1 className={`${classes.sign} ${classes.display}`}>
			{no !== undefined && (
				<span className={`${classes.signNumber} ${classes.framed}`}>
					{/* 番号は「Lv.」（レベル）として見せる。ホームの問題のカードと同じ */}
					<span className={classes.signLevel} data-digit={no}>
						<span className={classes.signLevelLabel}>Lv.</span>
						<LabNumber value={no} size={28} />
					</span>
				</span>
			)}
			{children}
		</h1>
	);
}
