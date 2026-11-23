/*
 * 「ロボットの試験場」の児童画面のボタン（UI設計の先行作業の試作）
 * - 文言は一つのspanにまとめる（flexの子が文字とルビに分かれると、間にgapが入ってルビの前後が空く）
 * - toneで色の役割を決める。go（緑・進む）、hold（黄・一時停止）、instruct（青・指示）。なければ副ボタン
 * - primaryで主ボタンの大きさ（高さ84px・26px・太字）にする
 * - nextで、次に押すボタンとしてゆっくり拡大縮小させる
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";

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
	const names = [classes.button, primary && classes.primary, next && classes.next, className]
		.filter(Boolean)
		.join(" ");
	return (
		<button type={type} className={names} data-tone={tone} {...rest}>
			{start}
			<span className={classes.label}>{children}</span>
			{end}
		</button>
	);
}
