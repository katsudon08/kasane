/*
 * 箱の中に置く数字（UI設計の先行作業の試作）
 * - KASANEらしさを入れる画面では、見出しと同じドット絵のフォント（DotGothic16）の字で描く
 *   このフォントは16pxの方眼で描かれているので、大きさは16pxの倍数にして、点をにじませない
 * - pixelを付けると、3Dの階の札と同じピクセルの字で描く（「1F」「5×5」のように、3Dの札とそろえたい札だけ）
 * - 入れない画面では、ふつうの字（Digits）で描く
 * size: ふつうの字の大きさ（1180×820の画面でのpx）。ドット絵のフォントとピクセルの字は、これに近い大きさにする
 * どれも映す画面の大きさに合わせて --u で伸び縮みする
 * - ドット絵のフォントは、1180×820では16pxの倍数、ほかの画面では8pxの倍数に丸める（1点が0.5pxの倍数になり、1pxに2画素の画面でにじまない）
 */
import { Digits } from "./Digits";
import { useSignature } from "./LabLook";
import { PixelDigits } from "./PixelDigits";

import classes from "./lab.module.css";

type Props = {
	value: number | string;
	size: number;
	// ふつうの字のとき、上下を字の高さだけにするか（Digitsのtrim）
	trim?: boolean;
	pixel?: boolean;
	className?: string;
};

// BIZ UDPGothicの数字の高さ（約0.82em）に、ピクセルの字の8マスをそろえる
const DIGIT_HEIGHT = 0.82;

// ドット絵のフォントの方眼（px）
const DOT_GRID = 16;

export function LabNumber({ value, size, trim = true, pixel = false, className }: Props) {
	const signature = useSignature();
	if (signature && pixel) {
		const cell = Math.round(((size * DIGIT_HEIGHT) / 8) * 2) / 2;
		return <PixelDigits value={value} cell={cell} className={className} />;
	}
	if (signature) {
		const fontSize = Math.max(DOT_GRID, Math.round(size / DOT_GRID) * DOT_GRID);
		return (
			<span
				className={[classes.display, classes.dotDigits, className].filter(Boolean).join(" ")}
				style={{
					fontSize: `max(${DOT_GRID}px, round(var(--u, 1px) * ${fontSize}, ${DOT_GRID / 2}px))`,
				}}
			>
				{value}
			</span>
		);
	}
	return <Digits value={value} trim={trim} className={className} />;
}
