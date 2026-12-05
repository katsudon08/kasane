/*
 * プレイ（仕様書README.mdの「プレイ」「プログラムをつくる」「ロボットを動かす」）
 * 一つの画面の中で「プログラムをつくる」と「ロボットを動かす」が切り替わる
 * 見た目は「試験場」の操作盤（PlayConsole）。ここでは、カードの並び・送る・動かす・結果をつなぐ
 * カードの並びはこの画面のuseReducerで持ち、カメラは並びの変化で描き直さない
 */
import type { Card, Maze, Program } from "@kasane/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";

import { PlayScene, boardAt, robotAt } from "../../../entities/maze";
import type { PlayAnimation } from "../../../entities/maze";
import { meQueries } from "../../../entities/student";
import { commandAt } from "../../../features/edit-program";
import type { Cursor } from "../../../features/edit-program";
import { StudentAccessLost } from "../../../shared/api";
import { networkModeOf, useStudentMode } from "../../../shared/lib/student-mode";
import { sendProgram } from "../api/send-program";
import { afterGoal, failedCardNumber } from "../lib/outcome";
import type { PlayTarget } from "../lib/outcome";
import { playScanSound } from "../lib/scan-sound";
import { currentCard, initialPlayState, isAnimating, playReducer } from "../model/play-reducer";
import type { Run } from "../model/play-reducer";
import { CardCamera } from "./CardCamera";
import { PlayConsole } from "./console/PlayConsole";
import type { ConsoleControls, ConsoleResult, PlayTitle } from "./console/PlayConsole";

type Props = {
	maze: Maze;
	// 見出し（問題の番号と名前・迷路の名前）と、もどるの行き先。問題の上限枚数もここから決める
	title: PlayTitle;
};

// 3Dに渡す、今どのターンをどう動かしているか
function animationOf(run: Run | null): PlayAnimation | null {
	if (run === null || run.phase === "sending") return null;
	const { steps, outcome } = run.result;
	if (run.phase === "done") return { steps, outcome, turn: steps.length, animating: false };
	return { steps, outcome, turn: run.turn, animating: isAnimating(run) };
}

// 送る先（チュートリアルの番号か、自分の迷路のID）
function targetOf(title: PlayTitle): PlayTarget {
	return title.kind === "tutorial"
		? { kind: "tutorial", no: title.no }
		: { kind: "maze", mazeId: title.mazeId };
}

export function PlayScreen({ maze, title }: Props) {
	// 自分の迷路には枚数の上限がない（domain.mdの「プログラムの正しさ」）
	const maxCards = title.kind === "tutorial" ? title.maxCards : null;
	const [state, dispatch] = useReducer(playReducer, maxCards, initialPlayState);
	const { program, cursor, collapsed, arrived, scans, notice, run } = state;
	// 回数を変えているくりかえし（板を開いている間だけ）
	const [timesPath, setTimesPath] = useState<number[] | null>(null);
	const [confirmingClear, setConfirmingClear] = useState(false);
	const [cameraUnavailable, setCameraUnavailable] = useState(false);
	/*
	 * 板を開いている間は、読み取ったカードを入れない
	 * 回数を変えているくりかえしは位置で覚えているので、前にカードが入ると別のくりかえしを指してしまう
	 */
	const modalOpen = useRef(false);
	useEffect(() => {
		modalOpen.current = timesPath !== null || confirmingClear;
	}, [timesPath, confirmingClear]);

	// カードを読み取れたら、短い効果音
	useEffect(() => {
		if (scans > 0) playScanSound();
	}, [scans]);

	const mode = useStudentMode();
	const target = targetOf(title);
	const queryClient = useQueryClient();
	const send = useMutation({
		mutationFn: async (sentProgram: Program) => {
			const sent = await sendProgram(mode, target, sentProgram);
			// クリア数が変わるのはチュートリアルに挑戦したときだけ。次の問題が解放されてから結果を出す
			if (sent.ok && target.kind === "tutorial") {
				await queryClient.invalidateQueries({ queryKey: meQueries.me(mode).queryKey });
			}
			return sent;
		},
		networkMode: networkModeOf(mode),
		onSuccess: (sent) => {
			dispatch(sent.ok ? { type: "received", result: sent.result } : { type: "sendFailed" });
		},
		// 授業を続けられないとき（401・410）は/joinか/endedへ移る。それ以外の想定外はエラーバウンダリーで受け止める
		throwOnError: (error) => !(error instanceof StudentAccessLost),
	});

	// 並びの変化で描き直さない部品に渡すので、関数を作り直さない
	const onCards = useCallback((cards: Card[]) => {
		if (!modalOpen.current) dispatch({ type: "scanned", cards });
	}, []);
	const onCameraUnavailable = useCallback(() => setCameraUnavailable(true), []);
	const onCursor = useCallback(
		(next: Cursor) => dispatch({ type: "cursorMoved", cursor: next }),
		[],
	);
	const onRemove = useCallback((path: number[]) => dispatch({ type: "removed", path }), []);
	const onToggle = useCallback((path: number[]) => dispatch({ type: "toggled", path }), []);
	const onTurnEnd = useCallback((turn: number) => dispatch({ type: "turnEnded", turn }), []);

	const animation = useMemo(() => animationOf(run), [run]);
	/*
	 * 結果を出している間は、止まったカード（bumpとfall）だけを赤で示す
	 * tooLongなどは最後に動かしたカードが原因ではないので、原因に見えないように示さない（README.mdの「結果」）
	 */
	const current = useMemo(() => {
		const card = currentCard(run);
		return run?.phase === "done" && card?.failed !== true ? null : card;
	}, [run]);
	const steps = animation?.steps;
	const turn = animation?.turn ?? 0;

	// ミニマップは、ロボットが今いる階を、ターンごとに描き直す
	const robot = useMemo(() => robotAt(maze, steps ?? [], turn), [maze, steps, turn]);
	const board = useMemo(() => boardAt(maze, steps ?? [], turn), [maze, steps, turn]);

	const controls: ConsoleControls =
		run === null
			? {
					kind: "build",
					hasCards: program.length > 0,
					onRemoveLast: () => dispatch({ type: "lastRemoved" }),
					onClear: () => setConfirmingClear(true),
					onSend: () => {
						dispatch({ type: "sent" });
						// 持っている木構造をそのまま送る
						send.mutate(program);
					},
				}
			: {
					kind: "run",
					playback: run.phase === "running" ? run.playback : "sending",
					atStart: run.phase !== "running" || run.turn === 0,
					onBack: () => dispatch({ type: "steppedBack" }),
					onForward: () => dispatch({ type: "steppedForward" }),
					onPause: () => dispatch({ type: "paused" }),
					onResume: () => dispatch({ type: "resumed" }),
				};
	const result: ConsoleResult | null =
		run?.phase === "done"
			? {
					outcome: run.result.outcome,
					cardNumber: failedCardNumber(program, run.result),
					afterGoal: afterGoal(target),
					onFix: () => dispatch({ type: "fixing" }),
				}
			: null;

	const repeat = timesPath === null ? null : commandAt(program, timesPath);

	return (
		<PlayConsole
			mode={mode}
			title={title}
			camera={<CardCamera onCards={onCards} onUnavailable={onCameraUnavailable} />}
			scene={
				<PlayScene
					maze={maze}
					animation={animation}
					// 自由モードは端末でコンパイルするので、準備の動きを挟まない（free-mode.mdの「画面ごとの違い」）
					preparing={mode === "lesson" && run?.phase === "sending"}
					onTurnEnd={onTurnEnd}
				/>
			}
			map={{
				maze: board,
				layer: robot.layer,
				robot: robot.visible ? { x: robot.x, y: robot.y, direction: robot.direction } : undefined,
			}}
			program={program}
			cursor={cursor}
			collapsed={collapsed}
			current={current}
			arrived={arrived}
			onCursor={onCursor}
			onToggle={onToggle}
			onRemove={onRemove}
			onTimes={setTimesPath}
			controls={controls}
			result={result}
			// 動かしている間と結果の間は、つくるときの知らせを出さない
			notice={run === null ? notice : null}
			cameraUnavailable={cameraUnavailable}
			times={
				timesPath !== null && repeat?.type === "repeat"
					? {
							value: repeat.times,
							onClose: (times) => {
								dispatch({ type: "timesChanged", path: timesPath, times });
								setTimesPath(null);
							},
						}
					: null
			}
			clearConfirm={
				confirmingClear
					? {
							onClear: () => {
								dispatch({ type: "cleared" });
								setConfirmingClear(false);
							},
							onCancel: () => setConfirmingClear(false),
						}
					: null
			}
		/>
	);
}
