/*
 * 「ロボットの試験場」の操作盤としてのプレイ画面
 * 仕様書README.mdの「プレイ」と同じ並び（左にカメラ映像と迷路の3D、右にカードの並びとボタン）のまま、見た目を試験場に変える
 * カメラの映像・3D・カードの並び・ボタンの状態・結果・知らせ・板と、ボタンを押したときの動きは外から渡す（PlayScreenがつなぐ）
 * 色・数字・ボタンは、ホームと共通の部品（shared/ui）を使う
 * KASANEらしさとして、ピクセルの角・重ね（主ボタンだけ）・ピクセルの数字を入れる
 * - 結果は、右半分ではなく画面の横いっぱいの帯で出す（ResultBanner）。帯の間、右半分には「つくる」のボタンを押せないまま置く
 * - くりかえす回数を変える板と、カードを全部消す確認は、ほかの画面の板と確認と同じ形
 */
import type { Command, Maze, Outcome, Program, RubyText as RubyTextValue } from "@kasane/core";
import { useState } from "react";
import type { ReactNode } from "react";

import { MazeMap } from "../../../../entities/maze";
import type { MapRobot } from "../../../../entities/maze";
import { MAX_REPEAT_TIMES, MIN_REPEAT_TIMES } from "../../../../features/edit-program";
import type { Cursor } from "../../../../features/edit-program";
import { pathsOf } from "../../../../shared/lib/student-mode";
import type { StudentMode } from "../../../../shared/lib/student-mode";
import { BackLink } from "../../../../shared/ui/back-button";
import { Button, ButtonLink } from "../../../../shared/ui/button";
import { DisplayNumber } from "../../../../shared/ui/display-number";
import { Icon } from "../../../../shared/ui/icon";
import { Notice, NoticeDock } from "../../../../shared/ui/notice";
import { RubyText } from "../../../../shared/ui/ruby-text";
import { Confirm, Sheet, sheetStyles } from "../../../../shared/ui/sheet";
import { themeStyles } from "../../../../shared/ui/theme";
import { Title } from "../../../../shared/ui/title";
import type { AfterGoal } from "../../lib/outcome";
import type { PlayNotice, Playback } from "../../model/play-reducer";
import { NoticeText, OutcomeText } from "../Messages";
import { ConsoleCards } from "./ConsoleCards";
import type { CurrentCard } from "./ConsoleCards";
import { ResultBanner } from "./ResultBanner";

import classes from "./PlayConsole.module.css";

// 遊んでいる迷路。見出しと、もどるの行き先（しょうさい）を決める
export type PlayTitle =
	| { kind: "tutorial"; no: number; name: RubyTextValue; maxCards: number | null }
	| { kind: "maze"; mazeId: string; name: string };

// ボタンの状態。つくる間と、ロボットを動かしている間（送って結果を待つ間も含む）で、同じ場所の役割が変わる
export type ConsoleControls =
	| {
			kind: "build";
			hasCards: boolean;
			onRemoveLast?: () => void;
			onClear?: () => void;
			onSend?: () => void;
	  }
	| {
			kind: "run";
			// 結果を待つ間・動いている間・止めようとしている間・止めた・止めたまま1つ進めている間
			playback: "sending" | Playback;
			// 最初のターンにいる（それより前にはもどせない）
			atStart: boolean;
			onBack?: () => void;
			onForward?: () => void;
			onPause?: () => void;
			onResume?: () => void;
	  };

export type ConsoleResult = {
	outcome: Outcome;
	// 原因のカードの番号（bumpとfallだけ）
	cardNumber: number | null;
	// ゴールの後の行き先（次の問題か、ホーム）
	afterGoal: AfterGoal;
	onFix?: () => void;
};

type Props = {
	mode: StudentMode;
	title: PlayTitle;
	// 左のモニター。カメラの映像（渡さないStorybookでは、映像の代わりの暗い色）・迷路の3D・右上のミニマップ
	camera?: ReactNode;
	scene: ReactNode;
	map: { maze: Maze; layer: number; robot?: MapRobot };
	// 右のカードの並び
	program: Program;
	cursor: Cursor;
	collapsed: ReadonlySet<Command>;
	// 動かしている・止まったカード
	current: CurrentCard | null;
	arrived: Command | null;
	onCursor?: (cursor: Cursor) => void;
	onToggle?: (path: number[]) => void;
	onRemove?: (path: number[]) => void;
	onTimes?: (path: number[]) => void;
	controls: ConsoleControls;
	// 結果が出たら、画面の横いっぱいの帯で出す
	result: ConsoleResult | null;
	// カードを入れられない・送れないときの知らせ。画面の下の札で出す（ボタンを動かさない）
	notice: PlayNotice | null;
	cameraUnavailable: boolean;
	// くりかえす回数を変える板（開いている間だけ）。閉じるときに、そのときの回数を返す
	times: { value: number; onClose: (times: number) => void } | null;
	// カードを全部消す確認（開いている間だけ）
	clearConfirm: { onClear?: () => void; onCancel?: () => void } | null;
};

export function PlayConsole({
	mode,
	title,
	camera,
	scene,
	map,
	program,
	cursor,
	collapsed,
	current,
	arrived,
	onCursor,
	onToggle,
	onRemove,
	onTimes,
	controls,
	result,
	notice,
	cameraUnavailable,
	times,
	clearConfirm,
}: Props) {
	const paths = pathsOf(mode);
	const editable = controls.kind === "build" && result === null;

	return (
		<div className={`${themeStyles.root} ${classes.screen}`}>
			<header className={classes.header}>
				{title.kind === "tutorial" ? (
					<>
						<BackLink {...paths.tutorial(title.no)} label="問題のしょうさいにもどる" />
						<Title no={title.no}>
							<RubyText value={title.name} />
						</Title>
					</>
				) : (
					<>
						<BackLink {...paths.maze(title.mazeId)} label="迷路のしょうさいにもどる" />
						{/* 児童が入れた名前は、テキストとして描く */}
						<Title>{title.name}</Title>
					</>
				)}
				{title.kind === "tutorial" && title.maxCards !== null && (
					<div className={`${classes.limit} ${themeStyles.framed}`}>
						<span className={classes.limitInner}>
							<span>カードは</span>
							<DisplayNumber value={title.maxCards} size={36} className={classes.limitCount} />
							<span>まいまで</span>
						</span>
					</div>
				)}
			</header>

			<div className={classes.main}>
				<section className={`${classes.monitor} ${themeStyles.pixel}`} aria-label="カメラと迷路">
					{camera}
					{scene}
					{/* 丸みと余白は外側の板に付ける（地図の絵に付けると、四隅のマスが丸く切り取られる） */}
					<div className={`${themeStyles.mapFrame} ${classes.minimap}`}>
						<MazeMap
							maze={map.maze}
							layer={map.layer}
							robot={map.robot}
							className={classes.minimapMap}
						/>
					</div>
				</section>

				<section className={`${classes.console} ${themeStyles.pixel}`} aria-label="カードの並び">
					<div className={`${classes.tray} ${themeStyles.pixel}`}>
						<ConsoleCards
							program={program}
							cursor={cursor}
							collapsed={collapsed}
							current={current}
							arrived={arrived}
							editable={editable}
							onCursor={(next) => onCursor?.(next)}
							onToggle={(path) => onToggle?.(path)}
							onRemove={onRemove}
							onTimes={onTimes}
						/>
					</div>
					{/* 結果を帯で出している間は、右半分には「つくる」のボタンを押せないまま置く（帯を閉じた後と同じ並び） */}
					{result !== null ? (
						<BuildKeys hasCards={false} />
					) : controls.kind === "build" ? (
						<BuildKeys
							hasCards={controls.hasCards}
							onRemoveLast={controls.onRemoveLast}
							onClear={controls.onClear}
							onSend={controls.onSend}
						/>
					) : (
						<RunKeys controls={controls} />
					)}
				</section>
			</div>

			{result !== null && (
				<ResultBanner
					kind={result.outcome === "goal" ? "goal" : "failure"}
					message={<OutcomeText outcome={result.outcome} cardNumber={result.cardNumber} />}
					action={
						result.outcome === "goal" ? (
							<GoalButton mode={mode} afterGoal={result.afterGoal} />
						) : (
							<FixButton onClick={result.onFix} />
						)
					}
				/>
			)}
			{times !== null && <TimesSheet initial={times.value} onClose={times.onClose} />}
			{clearConfirm !== null && (
				<ClearConfirm onClear={clearConfirm.onClear} onCancel={clearConfirm.onCancel} />
			)}
			{/* カードを入れられない・送れない・カメラが使えないときは、ほかの画面と同じく画面の下の真ん中に札を出す */}
			<NoticeDock>
				{cameraUnavailable && (
					<Notice>
						カメラが
						<ruby>
							使<rt>つか</rt>
						</ruby>
						えません。
						<ruby>
							先生<rt>せんせい</rt>
						</ruby>
						に
						<ruby>
							聞<rt>き</rt>
						</ruby>
						いてね
					</Notice>
				)}
				{notice !== null && (
					<Notice>
						<NoticeText notice={notice} />
					</Notice>
				)}
			</NoticeDock>
		</div>
	);
}

const RUN_LABEL = (
	<>
		ロボットを
		<ruby>
			動<rt>うご</rt>
		</ruby>
		かす
	</>
);

// 「ロボットを動かす」の再生の印
function RunIcon() {
	return <Icon name="play" size={27} className={themeStyles.pixelInButton} />;
}

// つくる間のボタン。カードがない間は押せない
function BuildKeys({
	hasCards,
	onRemoveLast,
	onClear,
	onSend,
}: {
	hasCards: boolean;
	onRemoveLast?: () => void;
	onClear?: () => void;
	onSend?: () => void;
}) {
	return (
		<div className={classes.keys}>
			<Button disabled={!hasCards} onClick={onRemoveLast}>
				<ruby>
					最後<rt>さいご</rt>
				</ruby>
				のカードを
				<ruby>
					消<rt>け</rt>
				</ruby>
				す
			</Button>
			<Button disabled={!hasCards} onClick={onClear}>
				カードを
				<ruby>
					全部<rt>ぜんぶ</rt>
				</ruby>
				<ruby>
					消<rt>け</rt>
				</ruby>
				す
			</Button>
			<Button
				tone="go"
				primary
				disabled={!hasCards}
				className={classes.wide}
				start={<RunIcon />}
				onClick={onSend}
			>
				{RUN_LABEL}
			</Button>
		</div>
	);
}

/*
 * 動かしている間のボタン
 * - 前後に動かせるのは、止めている間だけ（最初のターンでは、それより前にはもどせない）
 * - 止めようとしている間と止めた間は「ロボットを動かす」（続きから動かす）、動いている間は「一時停止」
 */
function RunKeys({ controls }: { controls: Extract<ConsoleControls, { kind: "run" }> }) {
	const paused = controls.playback === "paused";
	const stopping = controls.playback === "pausing" || paused;
	return (
		<div className={classes.keys}>
			<Button
				disabled={!paused || controls.atStart}
				start={<Icon name="chevronLeft" size={27} className={themeStyles.pixelInButton} />}
				onClick={controls.onBack}
			>
				{/*
				 * 漢字がなくルビがないので、ルビのある隣の「1つ進める」より字が上に来る
				 * 読みが空白だけのルビで、ルビの分の高さを取り、字の下端をそろえる
				 */}
				<ruby>
					1つもどす<rt aria-hidden>{" "}</rt>
				</ruby>
			</Button>
			<Button
				disabled={!paused}
				end={<Icon name="chevronRight" size={27} className={themeStyles.pixelInButton} />}
				onClick={controls.onForward}
			>
				1つ
				<ruby>
					進<rt>すす</rt>
				</ruby>
				める
			</Button>
			{stopping ? (
				<Button
					tone="go"
					primary
					className={classes.wide}
					start={<RunIcon />}
					onClick={controls.onResume}
				>
					{RUN_LABEL}
				</Button>
			) : (
				<Button
					tone="hold"
					primary
					disabled={controls.playback !== "playing"}
					className={classes.wide}
					start={<Icon name="pause" size={27} className={themeStyles.pixelInButton} />}
					onClick={controls.onPause}
				>
					<ruby>
						一時<rt>いちじ</rt>
					</ruby>
					<ruby>
						停止<rt>ていし</rt>
					</ruby>
				</Button>
			)}
		</div>
	);
}

// ゴールの後に押すボタン。次の問題があれば次の問題のしょうさいへ、最後の問題と自分の迷路はホームへ
function GoalButton({ mode, afterGoal }: { mode: StudentMode; afterGoal: AfterGoal }) {
	const paths = pathsOf(mode);
	if (afterGoal.kind === "home") {
		return (
			<ButtonLink
				{...paths.home()}
				tone="go"
				primary
				next
				start={<Icon name="chevronLeft" size={27} className={themeStyles.pixelInButton} />}
			>
				ホームにもどる
			</ButtonLink>
		);
	}
	return (
		<ButtonLink
			{...paths.tutorial(afterGoal.no)}
			tone="go"
			primary
			next
			end={<Icon name="chevronRight" size={27} className={themeStyles.pixelInButton} />}
		>
			<ruby>
				次<rt>つぎ</rt>
			</ruby>
			の
			<ruby>
				問題<rt>もんだい</rt>
			</ruby>
			に
			<ruby>
				進<rt>すす</rt>
			</ruby>
			む
		</ButtonLink>
	);
}

// 失敗の後に押すボタン。カードの並びを残したまま「つくる」へ戻る
function FixButton({ onClick }: { onClick?: () => void }) {
	return (
		<Button tone="instruct" primary next onClick={onClick}>
			プログラムを
			<ruby>
				直<rt>なお</rt>
			</ruby>
			す
		</Button>
	);
}

/*
 * くりかえす回数を変える板。「＜」「＞」で回数を2〜10に変え（2で「＜」、10で「＞」は押せない）、「この回数にする」で閉じる
 * 回数は、カードの回数と同じドット絵のフォントで大きく見せる
 */
function TimesSheet({ initial, onClose }: { initial: number; onClose: (times: number) => void }) {
	const [times, setTimes] = useState(initial);
	return (
		<Sheet label="くりかえす回数を変える">
			<p className={sheetStyles.sheetMessage}>
				<ruby>
					何<rt>なん</rt>
				</ruby>
				<ruby>
					回<rt>かい</rt>
				</ruby>
				くりかえす？
			</p>
			<div className={classes.timesPicker}>
				<Button
					className={classes.timesStep}
					onClick={() => setTimes(times - 1)}
					disabled={times <= MIN_REPEAT_TIMES}
					aria-label="回数を1へらす"
				>
					<Icon name="chevronLeft" size={36} />
				</Button>
				<span className={classes.timesValue} aria-live="polite">
					<DisplayNumber value={times} size={64} />
					<ruby>
						回<rt>かい</rt>
					</ruby>
				</span>
				<Button
					className={classes.timesStep}
					onClick={() => setTimes(times + 1)}
					disabled={times >= MAX_REPEAT_TIMES}
					aria-label="回数を1ふやす"
				>
					<Icon name="chevronRight" size={36} />
				</Button>
			</div>
			<Button tone="instruct" primary className={classes.timesDone} onClick={() => onClose(times)}>
				この
				<ruby>
					回数<rt>かいすう</rt>
				</ruby>
				にする
			</Button>
		</Sheet>
	);
}

// カードを全部消す確認。もどせない操作なので、迷路を消す確認と同じく、赤い縁と、頭の上に「！」を出したロボット
function ClearConfirm({ onClear, onCancel }: { onClear?: () => void; onCancel?: () => void }) {
	return (
		<Confirm
			label="カードを全部消す確認"
			tone="danger"
			robot="caution"
			message={
				<>
					カードを
					<ruby>
						全部<rt>ぜんぶ</rt>
					</ruby>
					<ruby>
						消<rt>け</rt>
					</ruby>
					すと、
					<ruby>
						元<rt>もと</rt>
					</ruby>
					にもどせないよ
				</>
			}
			actionLabel={
				<>
					カードを
					<ruby>
						全部<rt>ぜんぶ</rt>
					</ruby>
					<ruby>
						消<rt>け</rt>
					</ruby>
					す
				</>
			}
			onAction={onClear}
			safeLabel={
				<>
					カードを
					<ruby>
						残<rt>のこ</rt>
					</ruby>
					す
				</>
			}
			onSafe={onCancel}
		/>
	);
}
