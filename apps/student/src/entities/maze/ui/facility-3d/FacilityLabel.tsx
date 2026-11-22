/*
 * 試験場の「1F」「2F」の看板。紺の板に白い字で、施設の階の案内のように見せる
 * 文字は、画面と同じBIZ UDPGothicを読み込んでから板に描く（外部からフォントを取りに行かない）
 */
import { Billboard } from "@react-three/drei";
import { use } from "react";
import { CanvasTexture, DoubleSide, MeshStandardMaterial, SRGBColorSpace } from "three";

import { layerLabelPosition } from "../../lib/scene-layout";
import { LABEL_SIGN_GEOMETRY } from "./facility-parts";

const FONT = '700 84px "BIZ UDPGothic", sans-serif';

async function createSignMaterial(text: string): Promise<MeshStandardMaterial> {
	// 読み込めなくても解決するので、そのときは代わりのフォントで描く
	await document.fonts.load(FONT);
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 128;
	const context = canvas.getContext("2d");
	if (context === null) throw new Error("2Dの描画ができない");
	context.fillStyle = "#17305a";
	context.beginPath();
	context.roundRect(4, 4, 248, 120, 14);
	context.fill();
	context.strokeStyle = "rgba(255,255,255,0.35)";
	context.lineWidth = 3;
	context.beginPath();
	context.roundRect(12, 12, 232, 104, 9);
	context.stroke();
	context.font = FONT;
	context.textAlign = "center";
	context.textBaseline = "alphabetic";
	const { actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } =
		context.measureText(text);
	context.fillStyle = "#ffffff";
	context.fillText(text, canvas.width / 2, (canvas.height + ascent - descent) / 2);

	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	return new MeshStandardMaterial({
		map: texture,
		emissive: "#ffffff",
		emissiveMap: texture,
		emissiveIntensity: 0.2,
		transparent: true,
		side: DoubleSide,
		roughness: 0.6,
	});
}

// 階の看板は1F〜3Fの3つだけなので、一度作った材質を使い回す
const signMaterials = new Map<string, Promise<MeshStandardMaterial>>();

function signMaterial(text: string): Promise<MeshStandardMaterial> {
	const cached = signMaterials.get(text);
	if (cached !== undefined) return cached;
	const created = createSignMaterial(text);
	signMaterials.set(text, created);
	return created;
}

type Props = { size: number; layer: number };

export function FacilityLabel({ size, layer }: Props) {
	const material = use(signMaterial(`${layer + 1}F`));

	return (
		<Billboard position={layerLabelPosition(size, layer)}>
			<mesh geometry={LABEL_SIGN_GEOMETRY} material={material} />
		</Billboard>
	);
}
