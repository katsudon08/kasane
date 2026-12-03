/*
 * ピクセル絵（アイコン・ロボット・ピクセルの字）の大きさを、--u から計算するCSSの式（UI設計の先行作業の試作）
 * 1180×820の画面での大きさに --u を掛け、マスが画素の境目にそろうよう丸める
 * 画面の一番外（共通の部品のroot）の外で使っても描けるよう、--u がないときは1pxにする
 */
import type { CSSProperties } from "react";

/*
 * 1マスの大きさ
 * - 整数のpxのマスは整数のpxに、0.5pxきざみのマスは0.5pxきざみに丸める（1pxに2画素の画面で、階段がにじまない）
 * - それ以外のマス（24pxのアイコンの1マスなど）は、もともと画素にそろわないので、丸めずに伸び縮みさせる
 */
export function cellLength(cell: number): string {
	if (Number.isInteger(cell * 2)) {
		const step = Number.isInteger(cell) ? 1 : 0.5;
		return `max(${step}px, round(var(--u, 1px) * ${cell}, ${step}px))`;
	}
	return `calc(var(--u, 1px) * ${cell})`;
}

/*
 * マスの数（横・縦）に1マスの大きさを掛けた、絵の幅と高さ
 * styleに直接書かず、共通の部品のpixelArtのクラスが読む変数にする（画面ごとのCSSで大きさを決め直せるように）
 */
export function artStyle(cell: number, columns: number, rows: number): CSSProperties {
	const unit = cellLength(cell);
	return {
		"--art-width": `calc(${unit} * ${columns})`,
		"--art-height": `calc(${unit} * ${rows})`,
	} as CSSProperties;
}
