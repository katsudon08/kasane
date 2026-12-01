/*
 * 画面の上に出す板と、もどせない操作の前の確認（UI設計の先行作業の試作。しょうさい画面とめいろをつくる画面で同じ）
 * - LabSheet: 後ろを暗くして、真ん中にピクセルの角の白い板を出す。中身は渡す
 *   選ぶものを2列に並べる板は、wideで幅を広げる
 * - LabConfirm: 印・文・2つのボタンの確認。安全な側を右の主ボタン（青）にし、もどせない側は左の副ボタンにする
 *   どちらのボタンも、押した結果が分かる言葉にする（「はい」「いいえ」は使わない）
 */
import type { ReactNode } from "react";

import { LabButton } from "./LabButton";

import classes from "./lab.module.css";

type SheetProps = {
	// 読み上げで伝える、板の名前
	label: string;
	tone?: "danger" | "caution";
	wide?: boolean;
	children: ReactNode;
};

export function LabSheet({ label, tone, wide, children }: SheetProps) {
	return (
		<div className={classes.sheetBackdrop} role="dialog" aria-modal="true" aria-label={label}>
			<div
				className={`${classes.sheet} ${classes.framed}`}
				data-tone={tone}
				data-wide={wide || undefined}
			>
				{children}
			</div>
		</div>
	);
}

type ConfirmProps = {
	label: string;
	tone: "danger" | "caution";
	// 何についての確認かの印（ピクセル絵）
	icon: ReactNode;
	message: ReactNode;
	// もどせない側（左・副ボタン）
	actionLabel: ReactNode;
	onAction?: () => void;
	// 安全な側（右・主ボタン）
	safeLabel: ReactNode;
	onSafe?: () => void;
};

export function LabConfirm({
	label,
	tone,
	icon,
	message,
	actionLabel,
	onAction,
	safeLabel,
	onSafe,
}: ConfirmProps) {
	return (
		<LabSheet label={label} tone={tone}>
			<span className={`${classes.sheetIcon} ${classes.pixel}`}>{icon}</span>
			<p className={classes.sheetMessage}>{message}</p>
			<div className={classes.sheetButtons}>
				<LabButton onClick={onAction}>{actionLabel}</LabButton>
				<LabButton tone="instruct" primary onClick={onSafe}>
					{safeLabel}
				</LabButton>
			</div>
		</LabSheet>
	);
}
