/*
 * 試験場の一つの階のマス
 * 床・壁・穴は数が多いのでInstancedMeshで描き、スタート・ゴール・エレベーター・カードキーは数が少ないので一つずつ置く
 * 穴は、落とし穴と今のブラックホールを切り替えて比べられるようにする
 */
import type { Direction, Position } from "@kasane/core";
import { useFrame } from "@react-three/fiber";
import { memo, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { Vector3 } from "three";
import type { Group } from "three";

import { DIRECTION_ANGLES, cellCenter } from "../../lib/scene-layout";
import type { CellPositions } from "../../lib/scene-layout";
import { Instances } from "../maze-3d/Instances";
import { HOLE_GEOMETRY, HOLE_GLOW_GEOMETRY, START_GEOMETRY } from "../maze-3d/parts";
import type { PartMaterials } from "../maze-3d/parts";
import {
	BATTERY_BOTTOM_CAP_GEOMETRY,
	BATTERY_CELL_GEOMETRY,
	BATTERY_CELL_OFFSETS,
	BATTERY_SHELL_GEOMETRY,
	BATTERY_SPACER_GEOMETRY,
	BATTERY_SPACER_OFFSETS,
	BATTERY_TERMINAL_GEOMETRY,
	BATTERY_TOP_CAP_GEOMETRY,
	DECK_GEOMETRY,
	GOAL_PAD_GEOMETRY,
	GOAL_RING_GEOMETRY,
	KEY_CARD_GEOMETRY,
	KEY_CARD_HEIGHT,
	KEY_CARD_ROTATION,
	KEY_SPOT_GEOMETRY,
	LIFT_BEAM_X_GEOMETRY,
	LIFT_BEAM_Z_GEOMETRY,
	LIFT_PLATE_GEOMETRY,
	LIFT_RAIL_OFFSET,
	LIFT_RAIL_GEOMETRY,
	LIFT_RAIL_POSITIONS,
	LIFT_ARROW_DOWN_GEOMETRY,
	LIFT_ARROW_UP_GEOMETRY,
	LIFT_BEZEL_GEOMETRY,
	LIFT_BUTTON_GEOMETRY,
	MARKER_HEIGHT,
	MARKER_TILT,
	PIT_HAZARD_GEOMETRY,
	PIT_INNER_GEOMETRY,
	PIT_RIM_GEOMETRY,
	START_FRAME_GEOMETRY,
	WALL_GEOMETRY,
} from "./facility-parts";
import type { FacilityMaterials } from "./facility-parts";
import { FacilityLabel } from "./FacilityLabel";

export type HoleStyle = "pit" | "blackHole";

type Props = {
	size: number;
	layer: number;
	positions: CellPositions;
	startDirection: Direction;
	materials: FacilityMaterials;
	holeStyle: HoleStyle;
	// ブラックホールを選んだときの、今の見た目の材質
	holeMaterials: PartMaterials;
};

const keyOf = ({ y, x }: Position) => `${y}-${x}`;

export const FacilityLayer = memo(function FacilityLayer({
	size,
	layer,
	positions,
	startDirection,
	materials,
	holeStyle,
	holeMaterials,
}: Props) {
	const { tiles, byCell } = positions;
	// 落とし穴のマスには床のパネルを敷かない（穴の箱が床の代わりになる）
	const decks = useMemo(
		() =>
			holeStyle === "pit"
				? tiles.filter((tile) => !byCell.hole.some((hole) => keyOf(hole) === keyOf(tile)))
				: tiles,
		[holeStyle, tiles, byCell.hole],
	);

	return (
		<group>
			<Instances size={size} positions={decks} geometry={DECK_GEOMETRY} material={materials.deck} />
			<Instances
				size={size}
				positions={byCell.wall}
				geometry={WALL_GEOMETRY}
				material={materials.wall}
			/>

			{holeStyle === "pit" ? (
				<>
					<Instances
						size={size}
						positions={byCell.hole}
						geometry={DECK_GEOMETRY}
						material={materials.pitShell}
					/>
					<Instances
						size={size}
						positions={byCell.hole}
						geometry={PIT_INNER_GEOMETRY}
						material={materials.pitInner}
					/>
					<Instances
						size={size}
						positions={byCell.hole}
						geometry={PIT_RIM_GEOMETRY}
						material={materials.pitRim}
					/>
					<Instances
						size={size}
						positions={byCell.hole}
						geometry={PIT_HAZARD_GEOMETRY}
						material={materials.pitHazard}
					/>
				</>
			) : (
				<>
					<Instances
						size={size}
						positions={byCell.hole}
						geometry={HOLE_GEOMETRY}
						material={holeMaterials.hole}
					/>
					<Instances
						size={size}
						positions={byCell.hole}
						geometry={HOLE_GLOW_GEOMETRY}
						material={holeMaterials.holeGlow}
					/>
				</>
			)}

			{byCell.start.map((position) => (
				<group key={keyOf(position)} position={cellCenter(size, position)}>
					<mesh geometry={START_FRAME_GEOMETRY} material={materials.startPaint} />
					<mesh
						geometry={START_GEOMETRY}
						material={materials.startPaint}
						rotation-y={DIRECTION_ANGLES[startDirection]}
					/>
				</group>
			))}

			{byCell.goal.map((position) => (
				<group key={keyOf(position)} position={cellCenter(size, position)}>
					<mesh geometry={GOAL_PAD_GEOMETRY} material={materials.goalPad} />
					<mesh geometry={GOAL_RING_GEOMETRY} material={materials.goalRing} />
					{/* 窓を縦の軸だけでカメラのほうへ回し、どこから見ても電池の印に見えるようにする */}
					<FaceCameraYaw height={MARKER_HEIGHT}>
						<group rotation-x={MARKER_TILT}>
							<mesh geometry={BATTERY_SHELL_GEOMETRY} material={materials.batteryFrame} />
							<mesh geometry={BATTERY_TOP_CAP_GEOMETRY} material={materials.batteryFrame} />
							<mesh geometry={BATTERY_BOTTOM_CAP_GEOMETRY} material={materials.batteryFrame} />
							<mesh geometry={BATTERY_TERMINAL_GEOMETRY} material={materials.batteryFrame} />
							{BATTERY_SPACER_OFFSETS.map((offset) => (
								<mesh
									key={offset}
									geometry={BATTERY_SPACER_GEOMETRY}
									material={materials.batteryFrame}
									position-y={offset}
								/>
							))}
							{BATTERY_CELL_OFFSETS.map((offset) => (
								<mesh
									key={offset}
									geometry={BATTERY_CELL_GEOMETRY}
									material={materials.batteryCell}
									position-y={offset}
								/>
							))}
						</group>
					</FaceCameraYaw>
				</group>
			))}

			{byCell.teleportUp.map((position) => (
				<Lift key={keyOf(position)} size={size} position={position} up materials={materials} />
			))}
			{byCell.teleportDown.map((position) => (
				<Lift
					key={keyOf(position)}
					size={size}
					position={position}
					up={false}
					materials={materials}
				/>
			))}

			{byCell.key.map((position) => (
				<group key={keyOf(position)} position={cellCenter(size, position)}>
					<mesh geometry={KEY_SPOT_GEOMETRY} material={materials.keySpot} />
					<mesh
						geometry={KEY_CARD_GEOMETRY}
						material={materials.keyCard}
						position-y={KEY_CARD_HEIGHT}
						rotation={KEY_CARD_ROTATION}
					/>
				</group>
			))}

			<FacilityLabel size={size} layer={layer} />
		</group>
	);
});

type LiftProps = {
	size: number;
	position: Position;
	up: boolean;
	materials: FacilityMaterials;
};

// 階を移るエレベーター。鉄の床板と四隅の柱と上の枠、その上に上下の印のボタン
function Lift({ size, position, up, materials }: LiftProps) {
	return (
		<group position={cellCenter(size, position)}>
			<mesh geometry={LIFT_PLATE_GEOMETRY} material={materials.liftPlate} />
			{LIFT_RAIL_POSITIONS.map((offset) => (
				<mesh
					key={offset.join(",")}
					geometry={LIFT_RAIL_GEOMETRY}
					material={materials.liftRail}
					position={offset}
				/>
			))}
			<mesh
				geometry={LIFT_BEAM_X_GEOMETRY}
				material={materials.liftRail}
				position-z={LIFT_RAIL_OFFSET}
			/>
			<mesh
				geometry={LIFT_BEAM_X_GEOMETRY}
				material={materials.liftRail}
				position-z={-LIFT_RAIL_OFFSET}
			/>
			<mesh
				geometry={LIFT_BEAM_Z_GEOMETRY}
				material={materials.liftRail}
				position-x={LIFT_RAIL_OFFSET}
			/>
			<mesh
				geometry={LIFT_BEAM_Z_GEOMETRY}
				material={materials.liftRail}
				position-x={-LIFT_RAIL_OFFSET}
			/>
			{/* ボタンは縦の軸だけでカメラのほうへ回し、少し後ろに倒して表を見せる（電池と同じ） */}
			<FaceCameraYaw height={MARKER_HEIGHT}>
				<group rotation-x={MARKER_TILT}>
					<mesh geometry={LIFT_BEZEL_GEOMETRY} material={materials.liftBezel} />
					<mesh geometry={LIFT_BUTTON_GEOMETRY} material={materials.liftButton} />
					<mesh
						geometry={up ? LIFT_ARROW_UP_GEOMETRY : LIFT_ARROW_DOWN_GEOMETRY}
						material={up ? materials.liftArrowUp : materials.liftArrowDown}
					/>
				</group>
			</FaceCameraYaw>
		</group>
	);
}

type FaceCameraYawProps = { height: number; children: ReactNode };

/*
 * 縦の軸だけで、表（+z）をカメラのほうへ回す
 * dreiのBillboardのlockX・lockZは、見下ろしているカメラでは向きがずれるので、カメラとの水平の向きから角度を求める
 */
function FaceCameraYaw({ height, children }: FaceCameraYawProps) {
	const ref = useRef<Group>(null);
	const world = useMemo(() => new Vector3(), []);

	useFrame(({ camera }) => {
		const group = ref.current;
		if (group === null) return;
		group.getWorldPosition(world);
		group.rotation.y = Math.atan2(camera.position.x - world.x, camera.position.z - world.z);
	});

	return (
		<group ref={ref} position-y={height}>
			{children}
		</group>
	);
}
