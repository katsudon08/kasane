/*
 * 「管制室」の教師画面のボタン（児童画面のButtonと同じ決まり）
 * - 文言は一つのspanにまとめる
 * - toneで色の役割を決める。go（緑・進む）、instruct（青・指示）。なければ副ボタン
 * - primaryで主ボタンの大きさ（高さ72px・26px・太字）にし、重ね（後ろにずらした色の層）を付ける
 *   重ねは包む要素に付けるので、そのときはclassNameを包む要素に付ける（並べ方の指定が包む要素に効くように）
 *   押せない間は、包む要素は残したまま重ねだけを消す（theme.module.cssの.layers）
 * - アイコンの置き場所（start・end）
 *   - 向きを表す山形（＜・＞）は、その向きの側に置く。もどるは左（start）、進むは右（end）
 *   - それ以外のアイコンは、文字の左（start）に置く
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { themeStyles } from "../theme";

import classes from "./button.module.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
	tone?: "go" | "instruct";
	primary?: boolean;
	// 文言の前と後ろに置くアイコン
	start?: ReactNode;
	end?: ReactNode;
	className?: string;
	children: ReactNode;
};

export function Button({
	tone,
	primary = false,
	start,
	end,
	className,
	children,
	type = "button",
	...rest
}: Props) {
	const names = [
		classes.button,
		themeStyles.framed,
		primary && classes.primary,
		!primary && className,
	]
		.filter(Boolean)
		.join(" ");
	const button = (
		<button type={type} className={names} data-tone={tone} {...rest}>
			{start}
			<span className={classes.label}>{children}</span>
			{end}
		</button>
	);
	if (!primary) return button;
	return (
		<span className={[themeStyles.layers, classes.layered, className].filter(Boolean).join(" ")}>
			{button}
		</span>
	);
}
