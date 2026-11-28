/*
 * ピクセル絵のアイコン（UI設計の先行作業の試作）
 * 色は文字の色（currentColor）
 * size: 1280×720の画面でのpx（9の倍数）。映す画面の大きさに合わせて --u で伸び縮みする
 *   伸び縮みした大きさは、9pxの倍数に丸める（1マスが整数のpxになり、階段がそろう）
 */
import { PIXEL_ICON_SIZE, pixelIconCells } from "./pixel-icons";
import type { PixelIconName } from "./pixel-icons";

type Props = {
	name: PixelIconName;
	size: number;
	className?: string;
};

export function LabIcon({ name, size, className }: Props) {
	const length = `max(${PIXEL_ICON_SIZE}px, round(var(--u) * ${size}, ${PIXEL_ICON_SIZE}px))`;
	return (
		<svg
			viewBox={`0 0 ${PIXEL_ICON_SIZE} ${PIXEL_ICON_SIZE}`}
			className={className}
			style={{ width: length, height: length }}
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
