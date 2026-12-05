/*
 * 画面の上に出す板と、もどせない操作の前の確認（しょうさい画面とめいろをつくる画面で同じ）
 * - Sheet: 後ろを暗くして、真ん中にピクセルの角の白い板を出す。中身は渡す
 *   選ぶものを2列に並べる板は、wideで幅を広げる
 * - Confirm: 印・文・2つのボタンの確認。安全な側を右の主ボタン（青）にし、もどせない側は左の副ボタンにする
 *   どちらのボタンも、押した結果が分かる言葉にする（「はい」「いいえ」は使わない）
 *   印は、ほかの画面と同じくロボット（プロパスくん）の表情で、何についての確認かを伝える（頭の上の「！」「？」）
 *   注意の色（赤・黄）は板の縁に残す
 */
import type { ReactNode } from "react";

import { Button } from "../button";
import { PixelRobot } from "../pixel-robot";
import type { RobotPose } from "../pixel-robot";
import { themeStyles } from "../theme";

import classes from "./sheet.module.css";

type SheetProps = {
	// 読み上げで伝える、板の名前
	label: string;
	tone?: "danger" | "caution";
	wide?: boolean;
	children: ReactNode;
};

export function Sheet({ label, tone, wide, children }: SheetProps) {
	return (
		<div className={classes.sheetBackdrop} role="dialog" aria-modal="true" aria-label={label}>
			<div
				className={`${classes.sheet} ${themeStyles.framed}`}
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
	// 何についての確認かを伝えるロボットの形（消えてもどせない注意はcaution、先生に確認したかを聞くのはask）
	robot: Extract<RobotPose, "caution" | "ask">;
	message: ReactNode;
	// もどせない側（左・副ボタン）
	actionLabel: ReactNode;
	onAction?: () => void;
	// 安全な側（右・主ボタン）
	safeLabel: ReactNode;
	onSafe?: () => void;
};

export function Confirm({
	label,
	tone,
	robot,
	message,
	actionLabel,
	onAction,
	safeLabel,
	onSafe,
}: ConfirmProps) {
	return (
		<Sheet label={label} tone={tone}>
			<PixelRobot cell={3} pose={robot} />
			<p className={classes.sheetMessage}>{message}</p>
			<div className={classes.sheetButtons}>
				<Button onClick={onAction}>{actionLabel}</Button>
				<Button tone="instruct" primary onClick={onSafe}>
					{safeLabel}
				</Button>
			</div>
		</Sheet>
	);
}
