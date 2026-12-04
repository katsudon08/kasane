/*
 * 「ロボットの試験場」の児童画面のボタン（UI設計の先行作業の試作）
 * - 文言は一つのspanにまとめる（flexの子が文字とルビに分かれると、間にgapが入ってルビの前後が空く）
 * - toneで色の役割を決める。go（緑・進む）、hold（黄・一時停止）、instruct（青・指示）。なければ副ボタン
 * - primaryで主ボタンの大きさ（高さ84px・26px・太字）にする
 * - nextで、次に押すボタンとしてゆっくり拡大縮小させる
 * - アイコンの置き場所（start・end）
 *   - 向きを表す山形（＜・＞）は、その向きの側に置く。もどるは左（start）、進むは右（end）
 *     例: 「1つもどす」の＜は左、「1つ進める」「次の問題に進む」「この迷路で遊ぶ」の＞は右
 *   - それ以外のアイコン（▶・ごみ箱など）は、文字の左（start）に置く
 * - KASANEらしさを入れる画面では、角をピクセルの角にし、主ボタンには重ね（後ろにずらした色の層）を付ける
 *   重ねは包む要素に付けるので、そのときはclassNameを包む要素に付ける（並べ方の指定が包む要素に効くように）
 *   押せない間は、包む要素は残したまま重ねだけを消す（lab.module.cssの.layers）
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { useSignature } from "./LabLook";

import classes from "./lab.module.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
	tone?: "go" | "hold" | "instruct";
	primary?: boolean;
	next?: boolean;
	// 文言の前と後ろに置くアイコン
	start?: ReactNode;
	end?: ReactNode;
	className?: string;
	children: ReactNode;
};

export function LabButton({
	tone,
	primary = false,
	next = false,
	start,
	end,
	className,
	children,
	type = "button",
	...rest
}: Props) {
	const signature = useSignature();
	const layered = signature && primary;
	const names = [
		classes.button,
		classes.framed,
		primary && classes.primary,
		next && classes.next,
		!layered && className,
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
	if (!layered) return button;
	return <span className={[classes.layers, className].filter(Boolean).join(" ")}>{button}</span>;
}
