/*
 * KASANEらしさ（ピクセルの角・重ね・ピクセルの数字）を入れるかどうか（UI設計の先行作業の試作）
 * 今の形と見比べるため、画面ごとに切り替えられるようにする
 * - 色や形の切り替えは、画面の一番外に付けたdata-signatureを見て、CSSで行う
 * - 数字の描き方（ピクセルの字かどうか）は、部品がこの値を読んで選ぶ
 */
import { createContext, use } from "react";
import type { ReactNode } from "react";

// 見出しのドット絵のフォント（KASANEらしさを入れる画面で、見出しだけに使う）
import "./lab-fonts.css";

const SignatureContext = createContext(false);

export function LabLook({ signature, children }: { signature: boolean; children: ReactNode }) {
	return <SignatureContext value={signature}>{children}</SignatureContext>;
}

export function useSignature(): boolean {
	return use(SignatureContext);
}
