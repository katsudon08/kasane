/*
 * 進み具合で使うピクセル絵のアイコン（UI設計の先行作業の試作）
 * 色は文字の色（currentColor）。sizeは9の倍数にすると、1マスがちょうどのpxになって階段がそろう
 */
import { PROGRESS_ICON_SIZE, progressIconCells } from "./progress-icons";
import type { ProgressIconName } from "./progress-icons";

type Props = {
	name: ProgressIconName;
	size: number;
	className?: string;
};

export function ProgressIcon({ name, size, className }: Props) {
	return (
		<svg
			width={size}
			height={size}
			viewBox={`0 0 ${PROGRESS_ICON_SIZE} ${PROGRESS_ICON_SIZE}`}
			className={className}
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
