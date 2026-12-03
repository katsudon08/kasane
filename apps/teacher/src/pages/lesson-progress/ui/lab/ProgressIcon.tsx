/*
 * 進み具合で使うピクセル絵のアイコン（UI設計の先行作業の試作）
 * 色は文字の色（currentColor）
 * size: 1280×720の画面でのpx（9の倍数）。共通の部品のLabIconと同じく、映す画面の大きさに合わせて --u で伸び縮みする
 *   伸び縮みした大きさは、9pxの倍数に丸める（1マスが整数のpxになり、階段がそろう）
 */
import { PROGRESS_ICON_SIZE, progressIconCells } from "./progress-icons";
import type { ProgressIconName } from "./progress-icons";

type Props = {
	name: ProgressIconName;
	size: number;
	className?: string;
};

export function ProgressIcon({ name, size, className }: Props) {
	const length = `max(${PROGRESS_ICON_SIZE}px, round(var(--u) * ${size}, ${PROGRESS_ICON_SIZE}px))`;
	return (
		<svg
			viewBox={`0 0 ${PROGRESS_ICON_SIZE} ${PROGRESS_ICON_SIZE}`}
			className={className}
			style={{ width: length, height: length }}
			fill="currentColor"
			shapeRendering="crispEdges"
			aria-hidden
		>
			{progressIconCells(name).map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
			))}
		</svg>
	);
}
