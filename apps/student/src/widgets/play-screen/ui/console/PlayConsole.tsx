/*
 * 「ロボットの試験場」の操作盤としてのプレイ画面（UI設計の先行作業の試作）
 * 仕様書README.mdの「プレイ」と同じ並び（左にカメラ映像と迷路の3D、右にカードの並びとボタン）のまま、見た目を試験場に変える
 * サーバーとカメラにはつながず、状態（つくる・動かす・ゴール・失敗）は外から渡す
 * 色・数字・ボタンは、ホームと共通の部品（shared/ui/lab）を使う
 * KASANEらしさ（signature）を入れると、ピクセルの角・重ね（主ボタンだけ）・ピクセルの数字を足す（今の形と見比べるため切り替えられる）
 */
import type { Outcome, Program, Tutorial } from "@kasane/core";
import { BatteryFull, ChevronLeft, ChevronRight, Pause, Play, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { FacilityScene, MazeMap, startLayer } from "../../../../entities/maze";
import type { CurrentCard, Cursor } from "../../../../features/edit-program";
import {
	LabBackButton,
	LabButton,
	LabIcon,
	LabLook,
	LabNotice,
	LabNoticeDock,
	LabNumber,
	LabTitle,
	labStyles,
} from "../../../../shared/ui/lab";
import { RubyText } from "../../../../shared/ui/ruby-text";
import type { Notice } from "../../model/play-reducer";
import { NoticeText, OutcomeText } from "../Messages";
import { ConsoleCards } from "./ConsoleCards";
import { ResultBanner } from "./ResultBanner";

import classes from "./PlayConsole.module.css";

export type ConsolePhase = "build" | "running" | "paused" | "goal" | "failure";

type Props = {
	tutorial: Tutorial;
	program: Program;
	// 最初の差し込み位置
	initialCursor: Cursor;
	phase: ConsolePhase;
	// 動かしている・止まったカード
	current: CurrentCard | null;
	// 失敗したときの理由と、止まったカードの番号
	outcome: Outcome;
	cardNumber: number | null;
	// カードを入れられない・送れないときの知らせ。画面の下の札で出す（ボタンを動かさない）
	notice: Notice | null;
	signature: boolean;
};

export function PlayConsole({
	tutorial,
	program,
	initialCursor,
	phase,
	current,
	outcome,
	cardNumber,
	notice,
	signature,
}: Props) {
	const [cursor, setCursor] = useState<Cursor>(initialCursor);
	const [collapsed, setCollapsed] = useState<ReadonlySet<Program[number]>>(new Set());
	const editable = phase === "build";

	const toggle = (path: number[]) => {
		let command: Program[number] | undefined = program[path[0] ?? 0];
		for (const index of path.slice(1)) {
			command = command?.type === "repeat" ? command.body[index] : undefined;
		}
		if (command === undefined) return;
		const next = new Set(collapsed);
		if (!next.delete(command)) next.add(command);
		setCollapsed(next);
	};

	return (
		<LabLook signature={signature}>
			<div className={`${labStyles.root} ${classes.screen}`} data-signature={signature}>
				<header className={classes.header}>
					<LabBackButton label="もどる" />
					<LabTitle no={tutorial.no}>
						<RubyText value={tutorial.name} />
					</LabTitle>
					{tutorial.maxCards !== null && (
						<div className={`${classes.limit} ${labStyles.framed}`}>
							<span className={classes.limitInner}>
								<span>カードは</span>
								<LabNumber value={tutorial.maxCards} size={36} className={classes.limitCount} />
								<span>まいまで</span>
							</span>
						</div>
					)}
				</header>

				<div className={classes.main}>
					<section className={`${classes.monitor} ${labStyles.pixel}`} aria-label="カメラと迷路">
						<FacilityScene maze={tutorial.maze} holeStyle="pit" className={classes.scene} />
						{/* 丸みと余白は外側の板に付ける（地図の絵に付けると、四隅のマスが丸く切り取られる） */}
						<div className={`${labStyles.mapFrame} ${classes.minimap}`}>
							<MazeMap
								maze={tutorial.maze}
								layer={startLayer(tutorial.maze)}
								className={classes.minimapMap}
							/>
						</div>
					</section>

					<section className={`${classes.console} ${labStyles.pixel}`} aria-label="カードの並び">
						<div className={`${classes.tray} ${labStyles.pixel}`}>
							<ConsoleCards
								program={program}
								cursor={cursor}
								collapsed={collapsed}
								current={current}
								editable={editable}
								onCursor={setCursor}
								onToggle={toggle}
							/>
						</div>
						<Controls
							phase={phase}
							outcome={outcome}
							cardNumber={cardNumber}
							signature={signature}
						/>
					</section>
				</div>
				{/* KASANEらしさを入れる画面では、結果を右半分ではなく画面の横いっぱいの帯で出す */}
				{signature && (phase === "goal" || phase === "failure") && (
					<ResultBanner
						kind={phase}
						message={
							<OutcomeText outcome={phase === "goal" ? "goal" : outcome} cardNumber={cardNumber} />
						}
						action={phase === "goal" ? <NextButton /> : <FixButton />}
					/>
				)}
				{/* カードを入れられない・送れないときは、ほかの画面と同じく画面の下の真ん中に札を出す */}
				<LabNoticeDock>
					{notice !== null && (
						<LabNotice>
							<NoticeText notice={notice} />
						</LabNotice>
					)}
				</LabNoticeDock>
			</div>
		</LabLook>
	);
}

type ControlsProps = {
	phase: ConsolePhase;
	outcome: Outcome;
	cardNumber: number | null;
	signature: boolean;
};

const RUN_LABEL = (
	<>
		ロボットを
		<ruby>
			動<rt>うご</rt>
		</ruby>
		かす
	</>
);

function Controls({ phase, outcome, cardNumber, signature }: ControlsProps) {
	// 結果を帯で出すときは、右半分には「つくる」のボタンを押せないまま置く（帯を閉じた後と同じ並び）
	if (signature && (phase === "goal" || phase === "failure")) return <BuildKeys disabled />;
	if (phase === "goal" || phase === "failure") {
		const goal = phase === "goal";
		return (
			<div className={classes.keys}>
				<div
					role="status"
					className={`${classes.result} ${labStyles.framed} ${classes.wide}`}
					data-tone={goal ? "goal" : "failure"}
				>
					<span className={`${classes.resultIcon} ${labStyles.pixel}`}>
						{goal ? (
							// 3Dのゴールの電池と同じく、縦に立てる
							<BatteryFull
								aria-hidden
								size={36}
								strokeWidth={2.5}
								style={{ transform: "rotate(-90deg)" }}
							/>
						) : (
							<TriangleAlert aria-hidden size={34} strokeWidth={2.5} />
						)}
					</span>
					<span>
						<OutcomeText outcome={goal ? "goal" : outcome} cardNumber={cardNumber} />
					</span>
				</div>
				{goal ? <NextButton className={classes.wide} /> : <FixButton className={classes.wide} />}
			</div>
		);
	}

	if (phase === "build") return <BuildKeys disabled={false} />;

	// 動かしている間は、止めたときだけ前後に動かせる
	const paused = phase === "paused";
	return (
		<div className={classes.keys}>
			<LabButton
				disabled={!paused}
				start={
					<LabIcon
						name="chevronLeft"
						size={27}
						className={labStyles.pixelInButton}
						fallback={
							<ChevronLeft
								aria-hidden
								size={30}
								strokeWidth={3}
								className={labStyles.chevronIcon}
							/>
						}
					/>
				}
			>
				{/*
				 * 漢字がなくルビがないので、ルビのある隣の「1つ進める」より字が上に来る
				 * 読みが空白だけのルビで、ルビの分の高さを取り、字の下端をそろえる
				 */}
				<ruby>
					1つもどす<rt aria-hidden>{" "}</rt>
				</ruby>
			</LabButton>
			<LabButton
				disabled={!paused}
				end={
					<LabIcon
						name="chevronRight"
						size={27}
						className={labStyles.pixelInButton}
						fallback={
							<ChevronRight
								aria-hidden
								size={30}
								strokeWidth={3}
								className={labStyles.chevronIcon}
							/>
						}
					/>
				}
			>
				1つ
				<ruby>
					進<rt>すす</rt>
				</ruby>
				める
			</LabButton>
			{paused ? (
				<LabButton tone="go" primary className={classes.wide} start={<RunIcon />}>
					{RUN_LABEL}
				</LabButton>
			) : (
				<LabButton
					tone="hold"
					primary
					className={classes.wide}
					start={
						<LabIcon
							name="pause"
							size={27}
							className={labStyles.pixelInButton}
							fallback={
								<Pause aria-hidden size={30} fill="currentColor" className={labStyles.pauseIcon} />
							}
						/>
					}
				>
					<ruby>
						一時<rt>いちじ</rt>
					</ruby>
					<ruby>
						停止<rt>ていし</rt>
					</ruby>
				</LabButton>
			)}
		</div>
	);
}

// 「ロボットを動かす」の再生の印
function RunIcon() {
	return (
		<LabIcon
			name="play"
			size={27}
			className={labStyles.pixelInButton}
			fallback={<Play aria-hidden size={30} fill="currentColor" className={labStyles.playIcon} />}
		/>
	);
}

function BuildKeys({ disabled }: { disabled: boolean }) {
	return (
		<div className={classes.keys}>
			<LabButton disabled={disabled}>
				<ruby>
					最後<rt>さいご</rt>
				</ruby>
				のカードを
				<ruby>
					消<rt>け</rt>
				</ruby>
				す
			</LabButton>
			<LabButton disabled={disabled}>
				カードを
				<ruby>
					全部<rt>ぜんぶ</rt>
				</ruby>
				<ruby>
					消<rt>け</rt>
				</ruby>
				す
			</LabButton>
			<LabButton tone="go" primary disabled={disabled} className={classes.wide} start={<RunIcon />}>
				{RUN_LABEL}
			</LabButton>
		</div>
	);
}

// ゴールの後に押すボタン
function NextButton({ className }: { className?: string }) {
	return (
		<LabButton
			tone="go"
			primary
			next
			className={className}
			end={
				<LabIcon
					name="chevronRight"
					size={27}
					className={labStyles.pixelInButton}
					fallback={
						<ChevronRight aria-hidden size={30} strokeWidth={3} className={labStyles.chevronIcon} />
					}
				/>
			}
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
		</LabButton>
	);
}

// 失敗の後に押すボタン
function FixButton({ className }: { className?: string }) {
	return (
		<LabButton tone="instruct" primary next className={className}>
			プログラムを
			<ruby>
				直<rt>なお</rt>
			</ruby>
			す
		</LabButton>
	);
}
