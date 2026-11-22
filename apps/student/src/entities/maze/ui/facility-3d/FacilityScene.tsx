/*
 * 「ロボットの試験場」の見た目で描いた迷路の3D（UI設計の先行作業の試作）
 * 置き方・カメラ・ロボットは今の迷路の3D（MazeScene）と同じで、マスの見た目と光と背景だけを変える
 * - 明るくきれいな試験場にする（白いコンクリートと青。暗い工場にはしない）
 * - <Canvas>は一画面に一つ、frameloop="demand"、影と後処理は使わない
 */
import type { Maze } from "@kasane/core";
import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo } from "react";

import { CAMERA_FOV } from "../../lib/camera";
import { cellPositionsByLayer } from "../../lib/layers";
import { DIRECTION_ANGLES, cellCenter } from "../../lib/scene-layout";
import { CameraRig } from "../maze-3d/MazeScene";
import { SEE_THROUGH_MATERIALS, SOLID_MATERIALS } from "../maze-3d/parts";
import { RobotModel } from "../maze-3d/Robot";
import { SEE_THROUGH_FACILITY, SOLID_FACILITY } from "./facility-parts";
import { FacilityLayer } from "./FacilityLayer";
import type { HoleStyle } from "./FacilityLayer";

import classes from "./FacilityScene.module.css";

type Props = { maze: Maze; holeStyle: HoleStyle };

type SceneProps = Props & {
	// 描く場所の見た目。渡さなければ、明るい灰色の背景の枠（プレイ画面ではカメラ映像に重ねるので、背景なしの場所を渡す）
	className?: string;
};

export function FacilityScene({ maze, holeStyle, className }: SceneProps) {
	return (
		<div className={className ?? classes.stage}>
			<Canvas
				frameloop="demand"
				// 白いコンクリートが灰色にくすまないよう、明るさを抑える変換（トーンマッピング）をかけない
				flat
				dpr={[1, 1.5]}
				camera={{ fov: CAMERA_FOV, near: 0.1, far: 500 }}
				aria-label="迷路の3D（試験場）"
			>
				<FacilityModel maze={maze} holeStyle={holeStyle} />
			</Canvas>
		</div>
	);
}

function FacilityModel({ maze, holeStyle }: Props) {
	const size = maze.layers[0]?.length ?? 0;
	const layerCount = maze.layers.length;
	const layers = useMemo(() => cellPositionsByLayer(maze), [maze]);
	const start = layers.flatMap(({ byCell }) => byCell.start)[0];

	return (
		<>
			{/* 天井の照明で全体を明るくし、斜め上からの光で箱の面の明暗を付ける */}
			<hemisphereLight args={["#ffffff", "#8e99a5", 1.1]} />
			<directionalLight position={[4, 12, 7]} intensity={1.5} />
			<directionalLight position={[-8, 5, 2]} intensity={0.3} />
			<CameraRig size={size} layerCount={layerCount} />

			{layers.map((positions, layer) => (
				<FacilityLayer
					// 階は並びが変わらないので、階の番号をkeyにする
					key={layer}
					size={size}
					layer={layer}
					positions={positions}
					startDirection={maze.startDirection}
					materials={layer === 0 ? SOLID_FACILITY : SEE_THROUGH_FACILITY}
					holeStyle={holeStyle}
					holeMaterials={layer === 0 ? SOLID_MATERIALS : SEE_THROUGH_MATERIALS}
				/>
			))}

			{start !== undefined && (
				<Suspense fallback={null}>
					<group
						position={cellCenter(size, start)}
						rotation-y={DIRECTION_ANGLES[maze.startDirection]}
					>
						<RobotModel />
					</group>
				</Suspense>
			)}
		</>
	);
}
