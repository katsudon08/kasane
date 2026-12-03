/*
 * アイコン（UI設計の先行作業の試作）
 * KASANEらしさを入れる画面ではピクセル絵（9×9マス）、入れない画面ではlucideの線のアイコン（fallback）を描く
 * 色は文字の色（currentColor）
 */
import type { ReactNode } from "react";

import { artStyle } from "./art-size";
import { useSignature } from "./LabLook";
import { PIXEL_ICON_SIZE, pixelIconCells } from "./pixel-icons";
import type { PixelIconName } from "./pixel-icons";

import classes from "./lab.module.css";

type Props = {
	name: PixelIconName;
	/*
	 * ピクセル絵の大きさ（1180×820の画面でのpx）。9の倍数にすると、1マスがちょうどのpxになって階段がそろう
	 * 映す画面の大きさに合わせて --u で伸び縮みし、1マスを整数のpxに丸める
	 */
	size: number;
	fallback: ReactNode;
	// ピクセル絵のときだけ付けるクラス
	className?: string;
};

export function LabIcon({ name, size, fallback, className }: Props) {
	const signature = useSignature();
	if (!signature) return fallback;
	return <PixelIcon name={name} size={size} className={className} />;
}

export function PixelIcon({
	name,
	size,
	className,
}: {
	name: PixelIconName;
	size: number;
	className?: string;
}) {
	return (
		<svg
			viewBox={`0 0 ${PIXEL_ICON_SIZE} ${PIXEL_ICON_SIZE}`}
			className={[classes.pixelArt, className].filter(Boolean).join(" ")}
			style={artStyle(size / PIXEL_ICON_SIZE, PIXEL_ICON_SIZE, PIXEL_ICON_SIZE)}
			fill="currentColor"
			shapeRendering="crispEdges"
			aria-hidden
		>
			{pixelIconCells(name).map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
			))}
		</svg>
	);
}
