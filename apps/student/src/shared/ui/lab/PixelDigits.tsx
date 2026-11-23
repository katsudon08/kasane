/*
 * ピクセルの字で描く数字（UI設計の先行作業の試作）
 * マスを正方形で埋めて描く。マスの大きさ（cell）で字の大きさを決める（高さ = 8マス）
 * 色は文字の色（currentColor）。インラインに置くと、字の下端がベースラインに乗る
 */
import { pixelCells } from "./pixel-font";

type Props = {
	value: number | string;
	// 1マスの大きさ（px）
	cell: number;
	className?: string;
};

export function PixelDigits({ value, cell, className }: Props) {
	const text = String(value);
	const { cells, width, height } = pixelCells(text);
	return (
		<svg
			width={width * cell}
			height={height * cell}
			viewBox={`0 0 ${width} ${height}`}
			className={className}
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
