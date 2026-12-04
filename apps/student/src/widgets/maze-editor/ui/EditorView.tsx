/*
 * 「ロボットの試験場」のめいろをつくる / 変える画面
 * 編集は本物の処理（editorReducer・features/edit-maze）を使うので、Storybookの中で実際にマスを塗れる。サーバーには送らない
 * 段階・やめる確認の状態・保存の状態と、ボタンを押したときの動きは外から渡す（MazeNewPage・MazeEditPageが、MazeEditorでつなぐ）
 * - もどるは、新しく作るときはホーム、作り変えるときはしょうさいへのリンク。作っている間に押すと、外（ルーターのuseBlocker）がやめる確認を出す
 * 一度しか使わないものを、作っている間の画面から外し、作る流れを3つに分ける（仕様書では同じ画面に置く。ここは仕様書と違う）
 * 1. 作り始め（新しく作るときだけ）: 「どの大きさの迷路を作る？」と聞き、大きさの見本を押すと作り始める
 * 2. 作っている間: 階の切り替え・マス目・3Dの見本・道具・「できあがり」だけを置く
 * 3. できあがり: 名前を決める板を出し、名前を決めてから終える
 * - 上部はプレイ画面・しょうさい画面と同じ（もどる・画面の名前）
 * - 迷路のマス（マス目と道具の印）は、迷路の2Dと同じ四角のまま。マス目を囲む枠は、ほかの板と同じくピクセルの角にする
 * - 選んでいるものの色を分ける。塗る道具は青、今の階は紺（どちらも青だと、どれが塗る道具か一目で分からなかった）
 * - 置けないときは、ほかの画面と同じく、画面の下の真ん中に規制線の札で理由を出す（モーダルにはせず、3秒ほどで消す）
 * - もどるを押すと、作っている間はやめる確認を出す（注意なので黄色）
 */
import { WALL } from "@kasane/core";
import type { Cell, Maze } from "@kasane/core";
import { memo, useCallback, useEffect, useReducer, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { CellIcon, FacilityScene, MazeMap } from "../../../entities/maze";
import { EditErrorText, MAX_LAYERS, createMaze } from "../../../features/edit-maze";
import type { EditError, MazeSize } from "../../../features/edit-maze";
import { NAME_MAX_LENGTH, nameOf } from "../../../shared/lib/name";
import { pathsOf } from "../../../shared/lib/student-mode";
import type { StudentMode } from "../../../shared/lib/student-mode";
import { BackLink } from "../../../shared/ui/back-button";
import { Button } from "../../../shared/ui/button";
import { DisplayNumber } from "../../../shared/ui/display-number";
import { Icon } from "../../../shared/ui/icon";
import { Notice, NoticeDock } from "../../../shared/ui/notice";
import { Confirm, Sheet, sheetStyles } from "../../../shared/ui/sheet";
import { themeStyles } from "../../../shared/ui/theme";
import { Title } from "../../../shared/ui/title";
import type { SaveTarget } from "../api/save-maze";
import { editorReducer, initialEditorState } from "../model/editor-reducer";

import classes from "./EditorView.module.css";

// 置けない理由を出しておく時間（モーダルにせず、しばらくしたら消す）
const ERROR_DURATION_MS = 3000;

const SIZES: readonly MazeSize[] = [5, 6, 7];

/*
 * 道具の名前。どれも札の中で1行に収まる短さにする
 * テレポートは、絵（▲・▼）で行き先が分かるので「上へ」「下へ」だけにし、読み上げには「上へテレポート」と付ける
 * （仕様書の名前は「上へテレポート」「下へテレポート」。ここは仕様書と違う）
 */
const TOOLS: readonly { cell: Cell; label: ReactNode; spoken?: string }[] = [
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
				へ
			</>
		),
		spoken: "上へテレポート",
	},
	{
		cell: "teleportDown",
		label: (
			<>
				<ruby>
					下<rt>した</rt>
				</ruby>
				へ
			</>
		),
		spoken: "下へテレポート",
	},
	{ cell: "key", label: "かぎ" },
];

// 作る流れの段階。size: 大きさを選ぶ、edit: 作っている間、name: 名前を決める
export type EditorPhase = "size" | "edit" | "name";

// 大きさの見本。大きさごとの、作り始めの迷路（すべてゆか・左上にスタート・右下にゴール）
const SIZE_PREVIEWS = SIZES.map((size) => ({ size, maze: createMaze(size) }));

type Props = {
	mode: StudentMode;
	// 新しく作るか、作り変えるか（作り変えるときは、もどるの行き先にする迷路）
	target: SaveTarget;
	// 段階（作り変えるときは、大きさを選ばないので edit か name）
	phase: EditorPhase;
	onPhaseChange?: (phase: EditorPhase) => void;
	initialName: string;
	initialMaze: Maze;
	// 作るのをやめる確認を開いている（作っている途中で画面を離れようとした）
	leaving: boolean;
	// やめる確認の「作るのをやめる」「作り続ける」
	onLeave?: () => void;
	onStay?: () => void;
	// 見比べるため、置けない理由を出したままにする（渡さなければ、ふつうに3秒で消える）
	pinnedError?: EditError | null;
	// 名前を決める板の「できあがり」
	onSave?: (content: { name: string; data: Maze }) => void;
	// 保存を送っている
	saving: boolean;
	// 名前を決める板で「できあがり」を押したが、送れなかった
	saveFailed: boolean;
};

export function EditorView({
	mode,
	target,
	phase,
	onPhaseChange,
	initialName,
	initialMaze,
	leaving,
	onLeave,
	onStay,
	pinnedError = null,
	onSave,
	saving,
	saveFailed,
}: Props) {
	const [state, dispatch] = useReducer(editorReducer, initialMaze, initialEditorState);
	const { maze, layer, error } = state;
	const [tool, setTool] = useState<Cell>(WALL);
	const [input, setInput] = useState(initialName);
	const reason = pinnedError ?? error?.reason ?? null;
	const paths = pathsOf(mode);

	useEffect(() => {
		if (error === null) return;
		const timer = setTimeout(() => dispatch({ type: "errorExpired", error }), ERROR_DURATION_MS);
		return () => clearTimeout(timer);
	}, [error]);

	// マス目を描き直さないよう、道具が変わったときだけ関数を作り直す
	const onTap = useCallback(
		(y: number, x: number) => dispatch({ type: "cellTapped", y, x, tool }),
		[tool],
	);

	return (
		<div
			className={`${themeStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			<header className={classes.header}>
				{target.kind === "new" ? (
					<BackLink {...paths.home()} label="ホームにもどる" />
				) : (
					<BackLink {...paths.maze(target.mazeId)} label="迷路のしょうさいにもどる" />
				)}
				<Title>
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					を
					{target.kind === "new" ? (
						<>
							<ruby>
								作<rt>つく</rt>
							</ruby>
							る
						</>
					) : (
						<>
							<ruby>
								作<rt>つく</rt>
							</ruby>
							り
							<ruby>
								変<rt>か</rt>
							</ruby>
							える
						</>
					)}
				</Title>
			</header>

			{phase === "size" ? (
				<SizeStep
					onChoose={(size) => {
						dispatch({ type: "sizeChosen", size });
						onPhaseChange?.("edit");
					}}
				/>
			) : (
				<div className={classes.main}>
					<section className={`${classes.board} ${themeStyles.pixel}`} aria-label="マス目">
						<div className={classes.layerControls}>
							<StepButton label="階を減らす" onClick={() => dispatch({ type: "layerRemoved" })}>
								<Icon name="minus" size={27} />
							</StepButton>
							<div className={classes.tabs} role="group" aria-label="階">
								{Array.from({ length: MAX_LAYERS }, (_, index) => (
									<button
										// 階は並びが変わらないので、位置をkeyにする
										key={index}
										type="button"
										className={`${classes.tab} ${themeStyles.framed}`}
										data-selected={index === layer || undefined}
										disabled={index >= maze.layers.length}
										aria-pressed={index === layer}
										onClick={() => dispatch({ type: "layerChosen", layer: index })}
									>
										<DisplayNumber value={`${index + 1}F`} size={28} pixel />
									</button>
								))}
							</div>
							<StepButton label="階を足す" onClick={() => dispatch({ type: "layerAdded" })}>
								<Icon name="plus" size={27} />
							</StepButton>
						</div>
						<div className={classes.gridArea}>
							<EditableGrid maze={maze} layer={layer} onTap={onTap} />
						</div>
					</section>

					<section className={`${classes.console} ${themeStyles.pixel}`} aria-label="道具">
						{/*
						 * 作っている迷路の3Dの見本。塗るたびに形が変わり、指で回して確かめられる
						 * 仕様書では3Dはしょうさいとプレイだけだが、作りながら試せるようにした（この画面の<Canvas>はこれ一つ）
						 */}
						<div className={`${classes.preview} ${themeStyles.pixel}`}>
							<FacilityScene maze={maze} className={classes.previewScene} />
						</div>
						{/* 道具は、ボタンの形と絵で分かるので、見出しを置かない（読み上げには名前を付ける） */}
						<div className={classes.palette} role="group" aria-label="道具">
							{TOOLS.map(({ cell, label, spoken }) => (
								<button
									key={cell}
									type="button"
									className={`${classes.tool} ${themeStyles.framed}`}
									data-selected={cell === tool || undefined}
									aria-pressed={cell === tool}
									aria-label={spoken}
									onClick={() => setTool(cell)}
								>
									<span className={classes.toolIcon}>
										<CellIcon cell={cell} startDirection={maze.startDirection} />
									</span>
									{/* 名前の行は、ルビのある名前と同じ高さを取り、下端にそろえる（絵の位置を札どうしでそろえる） */}
									<span className={classes.toolName}>
										<span>{label}</span>
									</span>
								</button>
							))}
						</div>
						<div className={classes.save}>
							<Button tone="go" primary onClick={() => onPhaseChange?.("name")}>
								できあがり
							</Button>
						</div>
					</section>
				</div>
			)}

			{/*
			 * 置けない理由。ほかの画面と同じく、画面の下の真ん中に重ねて出す（NoticeDock）
			 * 下のマスやボタンのタップは邪魔しない。板の中に置くと、板のピクセルの角の切り抜きで札も切れるので、画面の一番外に置く
			 */}
			<NoticeDock>
				{reason !== null && <EditNotice reason={reason} />}
				{/* 送れなかったときも、名前の板の中ではなく、画面の下の真ん中に札を出す（板より上に重ねる） */}
				{phase === "name" && saveFailed && (
					<Notice>
						インターネットにつながっていません。「できあがり」をもう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
						おしてね
					</Notice>
				)}
			</NoticeDock>

			{phase === "name" && (
				<NameSheet
					value={input}
					onChange={setInput}
					onBack={() => onPhaseChange?.("edit")}
					saving={saving}
					onSave={(name) => onSave?.({ name, data: maze })}
				/>
			)}
			{leaving && <LeaveConfirm onLeave={onLeave} onStay={onStay} />}
		</div>
	);
}

/*
 * 作り始め: 大きさを選ぶ。見本は、作り始めの迷路そのもの（左上にスタート・右下にゴール）
 * 1マスの大きさをそろえて描くので、大きい迷路ほど見本も大きくなり、数字を読まなくても大きさの違いが分かる
 * 押すとすぐに作り始める（大きさは、塗った後は変えられないので、ここで一度だけ選ぶ）
 */
function SizeStep({ onChoose }: { onChoose: (size: MazeSize) => void }) {
	return (
		<section className={classes.sizeStep} aria-label="大きさ">
			<p className={classes.sizeQuestion}>
				どの
				<ruby>
					大<rt>おお</rt>
				</ruby>
				きさの
				<ruby>
					迷路<rt>めいろ</rt>
				</ruby>
				を
				<ruby>
					作<rt>つく</rt>
				</ruby>
				る？
			</p>
			<div className={classes.sizeChoices}>
				{SIZE_PREVIEWS.map(({ size, maze }) => (
					<button
						key={size}
						type="button"
						className={`${classes.sizeChoice} ${themeStyles.framed}`}
						onClick={() => onChoose(size)}
					>
						<span className={classes.sizeStage}>
							<span
								className={`${themeStyles.mapFrame} ${classes.sizeMap}`}
								style={{ "--cells": size } as CSSProperties}
							>
								<MazeMap maze={maze} layer={0} className={classes.sizeMapImage} />
							</span>
						</span>
						{/* 階の「1F」と同じピクセルの字で描く */}
						<DisplayNumber value={`${size}×${size}`} size={36} pixel />
					</button>
				))}
			</div>
		</section>
	);
}

/*
 * できあがり: 名前を決める板。名前は、作り終えるときに一度だけ決める
 * 名前が空のあいだは、できあがりを押せない
 */
function NameSheet({
	value,
	onChange,
	onBack,
	saving,
	onSave,
}: {
	value: string;
	onChange: (value: string) => void;
	onBack: () => void;
	saving: boolean;
	onSave: (name: string) => void;
}) {
	const name = nameOf(value);
	return (
		<Sheet label="迷路の名前を決める">
			<label className={classes.nameField}>
				<span className={sheetStyles.sheetMessage}>
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					に
					<ruby>
						名前<rt>なまえ</rt>
					</ruby>
					をつけてね
				</span>
				<span className={`${classes.nameBox} ${themeStyles.framed}`}>
					<input
						className={classes.nameInput}
						value={value}
						maxLength={NAME_MAX_LENGTH}
						onChange={(event) => onChange(event.currentTarget.value)}
					/>
				</span>
			</label>
			<div className={sheetStyles.sheetButtons}>
				<Button onClick={onBack}>
					<ruby>
						作<rt>つく</rt>
					</ruby>
					るのにもどる
				</Button>
				<Button
					tone="go"
					primary
					disabled={name === null || saving}
					onClick={() => {
						if (name !== null) onSave(name);
					}}
				>
					できあがり
				</Button>
			</div>
		</Sheet>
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
			className={`${classes.step} ${themeStyles.framed}`}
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
		<div className={`${themeStyles.mapFrame} ${classes.grid}`}>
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

/*
 * 置けない・減らせないときの理由の札。プレイ画面の失敗の帯と同じく、黄と黒の規制線の縞で縁取る
 * 帯より小さく、モーダルにはしない（編集中に何度も起きるので、そのたびに閉じさせない）
 */
function EditNotice({ reason }: { reason: EditError }) {
	return (
		<Notice>
			<EditErrorText reason={reason} />
		</Notice>
	);
}

// 作っている途中で画面を離れようとしたときの確認。注意なので黄色の縁と、頭の上に「！」を出したロボット
function LeaveConfirm({ onLeave, onStay }: { onLeave?: () => void; onStay?: () => void }) {
	return (
		<Confirm
			label="迷路を作るのをやめる確認"
			tone="caution"
			robot="caution"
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
			onAction={onLeave}
			onSafe={onStay}
		/>
	);
}
