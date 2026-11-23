/*
 * 鍵の印（UI設計の先行作業の試作）
 * lucideの鍵は横長（幅18・高さ11の胴）で、カードの中で間延びして見えたので、縦長の形を描く
 * 大きさ・線の太さの渡し方はlucideのアイコンと同じにする
 */
type Props = {
	size?: number;
	strokeWidth?: number;
	className?: string;
};

export function LockIcon({ size = 24, strokeWidth = 2.5, className }: Props) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden
		>
			{/* 胴（幅12・高さ10）と、その上の掛け金 */}
			<rect x={6} y={11} width={12} height={10} rx={2} />
			<path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" />
		</svg>
	);
}
