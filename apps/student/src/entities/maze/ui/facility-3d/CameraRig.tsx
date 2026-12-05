/*
 * 迷路の3Dのカメラ（仕様書README.mdの「迷路の3D（しょうさいとプレイで共通）」）
 * - 開いたときのカメラは斜め上から全階が見える角度。ズームは全体が収まる距離を上限、その3分の1を下限にする
 * - 3Dは静止していて、児童が指で迷路の中心を軸に回す（自動で回し続けない）
 */
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";

import { CAMERA_FOV, cameraRange, initialCameraPosition, mazeBounds } from "../../lib/camera";

type CameraRigProps = { size: number; layerCount: number };

// カメラを最初の位置に置き、迷路の中心を軸に指で回せるようにする
export function CameraRig({ size, layerCount }: CameraRigProps) {
	const camera = useThree((state) => state.camera);
	const invalidate = useThree((state) => state.invalidate);
	const width = useThree((state) => state.size.width);
	const height = useThree((state) => state.size.height);
	const { center, radius } = useMemo(() => mazeBounds(size, layerCount), [size, layerCount]);
	const { minDistance, maxDistance } = cameraRange(radius, CAMERA_FOV, width / height);
	const placed = useRef(false);

	// 最初の一回だけ置く（画面の大きさが変わっても、児童が回した向きは戻さない）
	useLayoutEffect(() => {
		if (placed.current) return;
		placed.current = true;
		camera.position.set(...initialCameraPosition(center, maxDistance));
		// 描き直しは求めたときだけなので、置いた位置で描き直す
		invalidate();
	}, [camera, invalidate, center, maxDistance]);

	return (
		<OrbitControls
			makeDefault
			target={[...center]}
			enablePan={false}
			minDistance={minDistance}
			maxDistance={maxDistance}
			// 床の下からは見上げない
			maxPolarAngle={Math.PI / 2}
		/>
	);
}
