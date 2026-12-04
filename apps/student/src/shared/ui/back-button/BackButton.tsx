/*
 * 画面の上部の「もどる」（どの画面でも同じ）
 * 棒のない「＜」のピクセル絵。BackButtonはボタン、BackLinkは画面を移るリンク（TanStack RouterのcreateLinkで作る）
 */
import { createLink } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, Ref } from "react";

import { Icon } from "../icon";
import { themeStyles } from "../theme";

import classes from "./back-button.module.css";

export function BackButton({ label, onClick }: { label: string; onClick?: () => void }) {
	return (
		<button
			type="button"
			className={`${classes.back} ${themeStyles.pixel}`}
			aria-label={label}
			onClick={onClick}
		>
			<Icon name="chevronLeft" size={36} />
		</button>
	);
}

function BackAnchor({
	label,
	className,
	ref,
	...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
	label: string;
	ref?: Ref<HTMLAnchorElement>;
}) {
	// Linkも、今の画面へのリンクのときなどにclassNameを渡すので、上書きされないよう部品のクラスに足す
	const names = [classes.back, themeStyles.pixel, className].filter(Boolean).join(" ");
	return (
		<a ref={ref} {...rest} className={names} aria-label={label}>
			<Icon name="chevronLeft" size={36} />
		</a>
	);
}

export const BackLink = createLink(BackAnchor);
