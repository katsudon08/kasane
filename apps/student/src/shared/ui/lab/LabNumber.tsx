/*
 * 箱の中に置く数字（UI設計の先行作業の試作）
 * KASANEらしさを入れる画面ではピクセルの字、入れない画面ではふつうの字（Digits）で描く
 * size: ふつうの字の大きさ（px）。ピクセルの字は、字の高さ（大文字の高さ）が同じくらいになるマスの大きさにする
 */
import { Digits } from "./Digits";
import { useSignature } from "./LabLook";
import { PixelDigits } from "./PixelDigits";

type Props = {
	value: number | string;
	size: number;
	// ふつうの字のとき、上下を字の高さだけにするか（Digitsのtrim）
	trim?: boolean;
	className?: string;
};

// BIZ UDPGothicの数字の高さ（約0.82em）に、ピクセルの字の8マスをそろえる
const DIGIT_HEIGHT = 0.82;

export function LabNumber({ value, size, trim = true, className }: Props) {
	const signature = useSignature();
	if (signature) {
		const cell = Math.round(((size * DIGIT_HEIGHT) / 8) * 2) / 2;
		return <PixelDigits value={value} cell={cell} className={className} />;
	}
	return <Digits value={value} trim={trim} className={className} />;
}
