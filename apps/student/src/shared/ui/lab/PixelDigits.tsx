/*
 * ピクセルの字で描く数字（UI設計の先行作業の試作）
 * マスを正方形で埋めて描く。マスの大きさ（cell）で字の大きさを決める（高さ = 8マス）
 * 色は文字の色（currentColor）。インラインに置くと、字の下端がベースラインに乗る
 */
import { artStyle } from "./art-size";
import { pixelCells } from "./pixel-font";

import classes from "./lab.module.css";

type Props = {
	value: number | string;
	// 1マスの大きさ（1180×820の画面でのpx）。映す画面の大きさに合わせて --u で伸び縮みし、画素の境目に丸める
	cell: number;
	className?: string;
};

export function PixelDigits({ value, cell, className }: Props) {
	const text = String(value);
	const { cells, width, height } = pixelCells(text);
	return (
		<svg
			viewBox={`0 0 ${width} ${height}`}
			className={[classes.pixelArt, className].filter(Boolean).join(" ")}
			style={artStyle(cell, width, height)}
			fill="currentColor"
			shapeRendering="crispEdges"
			role="img"
			aria-label={text}
		>
			{cells.map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
			))}
		</svg>
	);
}
