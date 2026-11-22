/*
 * 試験場の3Dを、描くときに初めて読み込む（今の迷路の3DのLazyMazeSceneと同じ理由）
 * three.jsと模様（canvasで描く）を読み込むので、3Dを描かない画面やテストでは読み込まない
 * 読み込む間は、3Dを描く場所だけを先に出して、画面がずれないようにする
 */
import type { Maze } from "@kasane/core";
import { Suspense, lazy, memo } from "react";

import type { HoleStyle } from "./FacilityLayer";

import classes from "./FacilityScene.module.css";

const FacilityScene = lazy(async () => {
	const module = await import("./FacilityScene");
	return { default: module.FacilityScene };
});

type Props = { maze: Maze; holeStyle: HoleStyle; className?: string };

export const LazyFacilityScene = memo(function LazyFacilityScene(props: Props) {
	return (
		<Suspense fallback={<div className={props.className ?? classes.stage} />}>
			<FacilityScene {...props} />
		</Suspense>
	);
});
