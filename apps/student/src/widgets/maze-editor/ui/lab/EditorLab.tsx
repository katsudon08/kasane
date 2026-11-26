/*
 * 「ロボットの試験場」のめいろをつくる / 変える画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 編集は本物の処理（editorReducer・features/edit-maze）を使うので、Storybookの中で実際にマスを塗れる。サーバーには送らない
 * - 上部はプレイ画面・しょうさい画面と同じ（もどる・画面の名前）。右の端に「迷路の名前」の入力欄
 * - 迷路のマス（マス目と道具の印）は、迷路の2Dと同じ四角のまま。マス目を囲む枠は、ほかの板と同じくピクセルの角にする
 * - 左はマス目の板: 階の切り替え（−・1F 2F 3F・＋）とマス目。置けないときは、マス目の下に規制線のテープの札で理由を出す
 *   （プレイ画面の失敗の帯と同じ言葉の小さな形。モーダルにはせず、3秒ほどで消す）
 * - 右は道具の板: 大きさ（新しく作るときだけ）・道具・主ボタン「できあがり」
 * - もどるを押すと、やめる確認を出す（注意なので黄色）
 */
import { WALL } from "@kasane/core";
import type { Cell, Maze } from "@kasane/core";
import { Minus, Plus, TriangleAlert } from "lucide-react";
import { memo, useCallback, useEffect, useReducer, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { CellIcon, MazeMap } from "../../../../entities/maze";
import { EditErrorText, MAX_LAYERS } from "../../../../features/edit-maze";
import type { EditError, MazeSize } from "../../../../features/edit-maze";
import { NAME_MAX_LENGTH, nameOf } from "../../../../shared/lib/name";
import {
	LabBackButton,
	LabButton,
	LabConfirm,
	LabIcon,
	LabLook,
	LabNumber,
	LabTitle,
	labStyles,
} from "../../../../shared/ui/lab";
import { editorReducer, initialEditorState } from "../../model/editor-reducer";

import classes from "./EditorLab.module.css";

// 置けない理由を出しておく時間（モーダルにせず、しばらくしたら消す）
const ERROR_DURATION_MS = 3000;

const SIZES: readonly MazeSize[] = [5, 6, 7];

const TOOLS: readonly { cell: Cell; label: ReactNode }[] = [
	{ cell: "floor", label: "ゆか" },
	{ cell: "wall", label: "かべ" },
	{
		cell: "hole",
		label: (
			<ruby>
				穴<rt>あな</rt>
			</ruby>
		),
	},
	{ cell: "start", label: "スタート" },
	{ cell: "goal", label: "ゴール" },
	{
		cell: "teleportUp",
		label: (
			<>
				<ruby>
					上<rt>うえ</rt>
				</ruby>
				へテレポート
			</>
		),
	},
	{
		cell: "teleportDown",
		label: (
			<>
				<ruby>
					下<rt>した</rt>
				</ruby>
				へテレポート
			</>
		),
	},
	{ cell: "key", label: "かぎ" },
];

type Props = {
	kind: "new" | "edit";
	initialName: string;
	initialMaze: Maze;
	// 最初からやめる確認を開いておくか
	leaving: boolean;
	// 見比べるため、置けない理由を出したままにする（渡さなければ、ふつうに3秒で消える）
	pinnedError: EditError | null;
	signature: boolean;
};

export function EditorLab({
	kind,
	initialName,
	initialMaze,
	leaving: initialLeaving,
	pinnedError,
	signature,
}: Props) {
	const [state, dispatch] = useReducer(editorReducer, initialMaze, initialEditorState);
	const { maze, layer, edited, error } = state;
	const [tool, setTool] = useState<Cell>(WALL);
	const [input, setInput] = useState(initialName);
	const [leaving, setLeaving] = useState(initialLeaving);
	const reason = pinnedError ?? error?.reason ?? null;

	useEffect(() => {
		if (error === null) return;
		const timer = setTimeout(() => dispatch({ type: "errorExpired", error }), ERROR_DURATION_MS);
		return () => clearTimeout(timer);
	}, [error]);

	const size = maze.layers[0]?.length ?? 0;
	// マス目を描き直さないよう、道具が変わったときだけ関数を作り直す
	const onTap = useCallback(
		(y: number, x: number) => dispatch({ type: "cellTapped", y, x, tool }),
		[tool],
	);

	return (
		<LabLook signature={signature}>
			<div
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				<header className={classes.header}>
					<LabBackButton
						label={kind === "new" ? "ホームにもどる" : "迷路のしょうさいにもどる"}
						onClick={() => setLeaving(true)}
					/>
					<LabTitle>
						<ruby>
							迷路<rt>めいろ</rt>
						</ruby>
						を
						{kind === "new" ? (
							<>
								<ruby>
									作<rt>つく</rt>
								</ruby>
								る
							</>
						) : (
							<>
								<ruby>
									変<rt>か</rt>
								</ruby>
								える
							</>
						)}
					</LabTitle>
					<label className={classes.nameField}>
						<span className={classes.nameLabel}>
							<ruby>
								迷路<rt>めいろ</rt>
							</ruby>
							の
							<ruby>
								名前<rt>なまえ</rt>
							</ruby>
						</span>
						<span className={`${classes.nameBox} ${labStyles.framed}`}>
							<input
								className={classes.nameInput}
								value={input}
								maxLength={NAME_MAX_LENGTH}
								onChange={(event) => setInput(event.currentTarget.value)}
							/>
						</span>
					</label>
				</header>

				<div className={classes.main}>
					<section className={`${classes.board} ${labStyles.pixel}`} aria-label="マス目">
						<div className={classes.layerControls}>
							<StepButton label="階を減らす" onClick={() => dispatch({ type: "layerRemoved" })}>
								<LabIcon name="minus" size={27} fallback={<Minus aria-hidden size={32} />} />
							</StepButton>
							<div className={classes.tabs} role="group" aria-label="階">
								{Array.from({ length: MAX_LAYERS }, (_, index) => (
									<button
										// 階は並びが変わらないので、位置をkeyにする
										key={index}
										type="button"
										className={`${classes.tab} ${labStyles.framed}`}
										data-selected={index === layer || undefined}
										disabled={index >= maze.layers.length}
										aria-pressed={index === layer}
										onClick={() => dispatch({ type: "layerChosen", layer: index })}
									>
										<LabNumber value={`${index + 1}F`} size={28} />
									</button>
								))}
							</div>
							<StepButton label="階を足す" onClick={() => dispatch({ type: "layerAdded" })}>
								<LabIcon name="plus" size={27} fallback={<Plus aria-hidden size={32} />} />
							</StepButton>
						</div>
						<div className={classes.gridArea}>
							<EditableGrid maze={maze} layer={layer} onTap={onTap} />
						</div>
						{/* 置けない理由。マス目の下の端に重ねて出し、下のマスのタップは邪魔しない */}
						<div className={classes.notice}>
							{reason !== null && <EditNotice reason={reason} />}
						</div>
					</section>

					<section className={`${classes.console} ${labStyles.pixel}`} aria-label="道具">
						{kind === "new" && (
							<div className={classes.section}>
								<span className={classes.sectionLabel}>
									<ruby>
										大<rt>おお</rt>
									</ruby>
									きさ
								</span>
								<div className={classes.sizes} role="group" aria-label="大きさ">
									{SIZES.map((candidate) => (
										<button
											key={candidate}
											type="button"
											className={`${classes.size} ${labStyles.framed}`}
											data-selected={candidate === size || undefined}
											// 一度でも形を変えた後は、今の大きさのほかは選べない（途中で変えると形が崩れるため）
											disabled={edited && candidate !== size}
											aria-pressed={candidate === size}
											onClick={() => dispatch({ type: "sizeChosen", size: candidate })}
										>
											<SizeGrid size={candidate} />
											<span>
												{candidate}×{candidate}
											</span>
										</button>
									))}
								</div>
							</div>
						)}
						<div className={classes.section}>
							<span className={classes.sectionLabel}>
								<ruby>
									道具<rt>どうぐ</rt>
								</ruby>
							</span>
							<div className={classes.palette} role="group" aria-label="道具">
								{TOOLS.map(({ cell, label }) => (
									<button
										key={cell}
										type="button"
										className={`${classes.tool} ${labStyles.framed}`}
										data-selected={cell === tool || undefined}
										aria-pressed={cell === tool}
										onClick={() => setTool(cell)}
									>
										<span className={classes.toolIcon}>
											<CellIcon cell={cell} startDirection={maze.startDirection} />
										</span>
										<span>{label}</span>
									</button>
								))}
							</div>
						</div>
						<div className={classes.save}>
							<LabButton tone="go" primary disabled={nameOf(input) === null}>
								できあがり
							</LabButton>
						</div>
					</section>
				</div>

				{leaving && <LeaveConfirm onStay={() => setLeaving(false)} />}
			</div>
		</LabLook>
	);
}

function StepButton({
	label,
	onClick,
	children,
}: {
	label: string;
	onClick: () => void;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			className={`${classes.step} ${labStyles.framed}`}
			aria-label={label}
			onClick={onClick}
		>
			{children}
		</button>
	);
}

/*
 * 今見ている階のマス目。タップで正確に塗れるよう3Dにせず、迷路の2D（MazeMap）の上に、マスと同じ大きさの透明なボタンを重ねる
 * 部品を描き直さないよう、迷路と階が変わったときだけ描き直す
 */
const EditableGrid = memo(function EditableGrid({
	maze,
	layer,
	onTap,
}: {
	maze: Maze;
	layer: number;
	onTap: (y: number, x: number) => void;
}) {
	const rows = maze.layers[layer] ?? [];
	return (
		<div className={`${labStyles.mapFrame} ${classes.grid}`}>
			<div className={classes.gridInner}>
				<MazeMap maze={maze} layer={layer} className={classes.gridMap} />
				<div className={classes.gridCells} style={{ "--cells": rows.length } as CSSProperties}>
					{rows.map((cells, y) =>
						cells.map((_, x) => (
							<button
								// マスは並びが変わらないので、位置をkeyにする
								key={`${y}-${x}`}
								type="button"
								className={classes.gridCell}
								aria-label={`${y + 1}行${x + 1}列`}
								onClick={() => onTap(y, x)}
							/>
						)),
					)}
				</div>
			</div>
		</div>
	);
});

// 大きさの見本。一辺のマスの数だけ、小さな方眼を描く（数字を読まなくても、大きさの違いが分かる）
function SizeGrid({ size }: { size: number }) {
	const cells = Array.from({ length: size * size }, (_, index) => index);
	return (
		<svg
			width={28}
			height={28}
			viewBox={`0 0 ${size * 4} ${size * 4}`}
			className={classes.sizeGrid}
			shapeRendering="crispEdges"
			aria-hidden
		>
			{cells.map((index) => (
				<rect
					key={index}
					x={(index % size) * 4}
					y={Math.floor(index / size) * 4}
					width={3}
					height={3}
					fill="currentColor"
				/>
			))}
		</svg>
	);
}

/*
 * 置けない・減らせないときの理由の札。プレイ画面の失敗の帯と同じく、黄と黒の規制線の縞で縁取る
 * 帯より小さく、モーダルにはしない（編集中に何度も起きるので、そのたびに閉じさせない）
 */
function EditNotice({ reason }: { reason: EditError }) {
	return (
		<div className={`${classes.noticeCard} ${labStyles.framed}`} role="alert">
			<span className={`${classes.noticeIcon} ${labStyles.pixel}`}>
				<LabIcon
					name="alert"
					size={27}
					fallback={<TriangleAlert aria-hidden size={28} strokeWidth={2.5} />}
				/>
			</span>
			<p className={classes.noticeText}>
				<EditErrorText reason={reason} />
			</p>
		</div>
	);
}

// 作っている途中で画面を離れようとしたときの確認。注意なので黄色の縁と、黄色の面の注意の印
function LeaveConfirm({ onStay }: { onStay: () => void }) {
	return (
		<LabConfirm
			label="迷路を作るのをやめる確認"
			tone="caution"
			icon={
				<LabIcon
					name="alert"
					size={45}
					fallback={<TriangleAlert aria-hidden size={40} strokeWidth={2.5} />}
				/>
			}
			message={
				<>
					まだ
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					ができあがっていないよ。やめると、
					<ruby>
						今<rt>いま</rt>
					</ruby>
					の
					<ruby>
						形<rt>かたち</rt>
					</ruby>
					は
					<ruby>
						消<rt>き</rt>
					</ruby>
					えるよ
				</>
			}
			actionLabel={
				<>
					<ruby>
						作<rt>つく</rt>
					</ruby>
					るのをやめる
				</>
			}
			safeLabel={
				<>
					<ruby>
						作<rt>つく</rt>
					</ruby>
					り
					<ruby>
						続<rt>つづ</rt>
					</ruby>
					ける
				</>
			}
			onSafe={onStay}
		/>
	);
}
