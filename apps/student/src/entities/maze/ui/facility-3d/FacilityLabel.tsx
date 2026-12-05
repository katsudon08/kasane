/*
 * 試験場の「1F」「2F」の表示
 * 入口の背景の「KASANE」の文字と同じく、立方体を並べたピクセルの文字を、ずらして重ねる（KASANE＝重ね）
 * 読みやすさのために、次のようにする
 * - 字の線は立方体2つ分の太さにする（1つ分の細い線だと、小さく見えたときにかすれる）
 * - 手前の白い字のまわりを、立方体1つ分の紺で縁取る（明るい試験場の地でも、暗いカメラ映像の上でも字の形が分かる）
 * - 縁取りの後ろに、青をもう1枚、右下へずらして重ねる（3枚の重ね）
 * - 立方体のすき間はほとんど空けない（すき間が目立つと、字が点の集まりに見える）
 * - 常にカメラのほうを向かせる（どの向きから見ても読める）
 * - 立方体は層ごとにInstancedMesh一つで描く
 */
import { Billboard } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, Matrix4, MeshStandardMaterial } from "three";
import type { InstancedMesh } from "three";

import { layerLabelPosition } from "../../lib/scene-layout";

// 6×8マスの太いピクセルの字（#が立方体）。階は1〜3階
const GLYPHS: Readonly<Record<string, readonly string[]>> = {
	"1": ["..##..", ".###..", "####..", "..##..", "..##..", "..##..", "..##..", "######"],
	"2": [".####.", "##..##", "....##", "...##.", "..##..", ".##...", "##....", "######"],
	"3": ["#####.", "....##", "....##", ".####.", "....##", "....##", "....##", "#####."],
	F: ["######", "##....", "##....", "#####.", "##....", "##....", "##....", "##...."],
};
const GLYPH_WIDTH = 6;
const GLYPH_HEIGHT = 8;
// 字と字の間（マス）
const LETTER_SPACING = 1;

// 立方体1つの大きさ。8マスで約0.7の高さの文字にする
const CUBE = 0.085;
const CUBE_GEOMETRY = new BoxGeometry(CUBE * 0.97, CUBE * 0.97, CUBE * 0.97);

function material(color: string, emissive: number): MeshStandardMaterial {
	return new MeshStandardMaterial({
		color,
		emissive: color,
		emissiveIntensity: emissive,
		roughness: 0.5,
	});
}

// 手前の白い字。少し光らせて、明るさが場所で変わらないようにする
const FACE = material("#ffffff", 0.3);
// 字のまわりの紺の縁取り
const OUTLINE = material("#17305a", 0);
// いちばん後ろの、右下へずらした青
const SHADOW = material("#1c7ed6", 0.1);

type Cell = readonly [number, number];

// 字の立方体のマス（左上を0とし、右と下へ数える）
function glyphCells(letters: readonly string[]): Cell[] {
	const cells: Cell[] = [];
	letters.forEach((letter, index) => {
		const left = index * (GLYPH_WIDTH + LETTER_SPACING);
		(GLYPHS[letter] ?? []).forEach((row, y) => {
			for (let x = 0; x < row.length; x++) {
				if (row.charAt(x) === "#") cells.push([left + x, y]);
			}
		});
	});
	return cells;
}

// 縁取りのマス。字のマスと、その上下左右・斜めに隣り合うマス
function outlineCells(cells: readonly Cell[]): Cell[] {
	const keys = new Set<string>();
	const out: Cell[] = [];
	for (const [x, y] of cells) {
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const key = `${x + dx},${y + dy}`;
				if (keys.has(key)) continue;
				keys.add(key);
				out.push([x + dx, y + dy]);
			}
		}
	}
	return out;
}

type Layer = {
	material: MeshStandardMaterial;
	cells: Cell[];
	// 手前の字からのずれ（立方体いくつ分か。右・下・奥）
	shift: readonly [number, number, number];
};

type Props = { size: number; layer: number };

export function FacilityLabel({ size, layer }: Props) {
	const layers = useMemo<Layer[]>(() => {
		const letters = [String(layer + 1), "F"];
		const face = glyphCells(letters);
		const outline = outlineCells(face);
		return [
			{ material: SHADOW, cells: outline, shift: [0.6, 0.6, -1.4] },
			{ material: OUTLINE, cells: outline, shift: [0, 0, -0.7] },
			{ material: FACE, cells: face, shift: [0, 0, 0] },
		];
	}, [layer]);
	const width = 2 * GLYPH_WIDTH + LETTER_SPACING;

	return (
		<Billboard position={layerLabelPosition(size, layer)}>
			{layers.map(({ material: layerMaterial, cells, shift }) => (
				<CubeLayer
					key={layerMaterial.uuid}
					cells={cells}
					material={layerMaterial}
					shift={shift}
					width={width}
				/>
			))}
		</Billboard>
	);
}

type CubeLayerProps = {
	cells: Cell[];
	material: MeshStandardMaterial;
	shift: readonly [number, number, number];
	// 字全体の幅（マス）。字全体の真ん中を原点にする
	width: number;
};

function CubeLayer({ cells, material: layerMaterial, shift, width }: CubeLayerProps) {
	const ref = useRef<InstancedMesh>(null);
	const invalidate = useThree((state) => state.invalidate);

	useLayoutEffect(() => {
		const mesh = ref.current;
		if (mesh === null) return;
		const matrix = new Matrix4();
		cells.forEach(([x, y], index) => {
			mesh.setMatrixAt(
				index,
				matrix.makeTranslation(
					(x + shift[0] - (width - 1) / 2) * CUBE,
					((GLYPH_HEIGHT - 1) / 2 - y - shift[1]) * CUBE,
					shift[2] * CUBE,
				),
			);
		});
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
		invalidate();
	}, [cells, shift, width, invalidate]);

	return (
		<instancedMesh
			key={cells.length}
			ref={ref}
			args={[undefined, undefined, cells.length]}
			geometry={CUBE_GEOMETRY}
			material={layerMaterial}
		/>
	);
}
