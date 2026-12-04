/*
 * 「ロボットの試験場」の児童画面のボタン
 * - 文言は一つのspanにまとめる（flexの子が文字とルビに分かれると、間にgapが入ってルビの前後が空く）
 * - toneで色の役割を決める。go（緑・進む）、hold（黄・一時停止）、instruct（青・指示）。なければ副ボタン
 * - primaryで主ボタンの大きさ（高さ84px・26px・太字）にする
 * - nextで、次に押すボタンとしてゆっくり拡大縮小させる
 * - アイコンの置き場所（start・end）
 *   - 向きを表す山形（＜・＞）は、その向きの側に置く。もどるは左（start）、進むは右（end）
 *     例: 「1つもどす」の＜は左、「1つ進める」「次の問題に進む」「この迷路で遊ぶ」の＞は右
 *   - それ以外のアイコン（▶・ごみ箱など）は、文字の左（start）に置く
 * - 角をピクセルの角にし、主ボタンには重ね（後ろにずらした色の層）を付ける
 *   重ねは包む要素に付けるので、主ボタンではclassNameを包む要素に付ける（並べ方の指定が包む要素に効くように）
 *   押せない間は、包む要素は残したまま重ねだけを消す（theme.module.cssの.layers）
 * - ButtonLink: 見た目はButtonと同じで、中身は画面を移るリンク（TanStack RouterのcreateLinkで作り、移り先の型を調べる）
 * - ButtonAnchor: 見た目はButtonと同じで、アプリの外（ダウンロードなど）へのリンク
 */
import { createLink } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";

import { themeStyles } from "../theme";

import classes from "./button.module.css";

// ボタンとリンクで同じ見た目の指定
type Look = {
	tone?: "go" | "hold" | "instruct";
	primary?: boolean;
	next?: boolean;
	// 文言の前と後ろに置くアイコン
	start?: ReactNode;
	end?: ReactNode;
	className?: string;
	children?: ReactNode;
};

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> &
	Look & { children: ReactNode };

// 部品そのものに付けるクラス。主ボタンは重ねを包む要素に付けるので、classNameはそちらに回す
function partNames({ primary = false, next = false, className }: Look): string {
	return [
		classes.button,
		themeStyles.framed,
		primary && classes.primary,
		next && themeStyles.next,
		!primary && className,
	]
		.filter(Boolean)
		.join(" ");
}

// 主ボタンは、重ね（色の層）を付ける要素で包む
function withLayers(part: ReactNode, { primary = false, className }: Look): ReactNode {
	if (!primary) return part;
	return (
		<span className={[themeStyles.layers, classes.layered, className].filter(Boolean).join(" ")}>
			{part}
		</span>
	);
}

export function Button({
	tone,
	primary,
	next,
	start,
	end,
	className,
	children,
	type = "button",
	...rest
}: Props) {
	const look = { primary, next, className };
	return withLayers(
		<button type={type} className={partNames(look)} data-tone={tone} {...rest}>
			{start}
			<span className={classes.label}>{children}</span>
			{end}
		</button>,
		look,
	);
}

type AnchorProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> &
	Look & { ref?: Ref<HTMLAnchorElement> };

export function ButtonAnchor({
	tone,
	primary,
	next,
	start,
	end,
	className,
	children,
	...rest
}: AnchorProps) {
	const look = { primary, next, className };
	return withLayers(
		<a className={partNames(look)} data-tone={tone} {...rest}>
			{start}
			<span className={classes.label}>{children}</span>
			{end}
		</a>,
		look,
	);
}

export const ButtonLink = createLink(ButtonAnchor);
