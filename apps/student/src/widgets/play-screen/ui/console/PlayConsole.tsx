/*
 * 「ロボットの試験場」の操作盤としてのプレイ画面（UI設計の先行作業の試作）
 * 仕様書README.mdの「プレイ」と同じ並び（左にカメラ映像と迷路の3D、右にカードの並びとボタン）のまま、見た目を試験場に変える
 * サーバーとカメラにはつながず、状態（つくる・動かす・ゴール・失敗）は外から渡す
 * 押しボタンの文言は一つのspanにまとめる（flexの子が文字とルビに分かれると、間にgapが入ってルビの前後が空く）
 */
import type { Outcome, Program, Tutorial } from "@kasane/core";
import { BatteryFull, ChevronLeft, ChevronRight, Pause, Play, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { FacilityScene, MazeMap, startLayer } from "../../../../entities/maze";
import type { CurrentCard, Cursor } from "../../../../features/edit-program";
import { RubyText } from "../../../../shared/ui/ruby-text";
import { OutcomeText } from "../Messages";
import { ConsoleCards } from "./ConsoleCards";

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
};

export function PlayConsole({
	tutorial,
	program,
	initialCursor,
	phase,
	current,
	outcome,
	cardNumber,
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
		<div className={classes.screen}>
			<header className={classes.header}>
				<button type="button" className={classes.back} aria-label="もどる">
					<ChevronLeft aria-hidden size={40} strokeWidth={3} />
				</button>
				<h1 className={classes.sign}>
					<span className={classes.signNumber}>{tutorial.no}</span>
					<RubyText value={tutorial.name} />
				</h1>
				{tutorial.maxCards !== null && (
					<div className={classes.limit}>
						<span className={classes.limitInner}>
							<span>カードは</span>
							<span className={`${classes.limitCount} ${classes.digits}`}>{tutorial.maxCards}</span>
							<span>まいまで</span>
						</span>
					</div>
				)}
			</header>

			<div className={classes.main}>
				<section className={classes.monitor} aria-label="カメラと迷路">
					<FacilityScene maze={tutorial.maze} holeStyle="pit" className={classes.scene} />
					{/* 丸みと余白は外側の板に付ける（地図の絵に付けると、四隅のマスが丸く切り取られる） */}
					<div className={classes.minimap}>
						<MazeMap
							maze={tutorial.maze}
							layer={startLayer(tutorial.maze)}
							className={classes.minimapMap}
						/>
					</div>
				</section>

				<section className={classes.console} aria-label="カードの並び">
					<div className={classes.tray}>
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
					<Controls phase={phase} outcome={outcome} cardNumber={cardNumber} />
				</section>
			</div>
		</div>
	);
}

type ControlsProps = { phase: ConsolePhase; outcome: Outcome; cardNumber: number | null };

function Controls({ phase, outcome, cardNumber }: ControlsProps) {
	if (phase === "goal" || phase === "failure") {
		const goal = phase === "goal";
		return (
			<div className={classes.keys}>
				<div
					role="status"
					className={`${classes.result} ${classes.primary}`}
					data-tone={goal ? "goal" : "failure"}
				>
					<span className={classes.resultIcon}>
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
				{goal ? (
					<button
						type="button"
						className={`${classes.key} ${classes.primary} ${classes.next}`}
						data-tone="go"
					>
						<span>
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
						</span>
						<ChevronRight aria-hidden size={30} strokeWidth={3} className={classes.chevronIcon} />
					</button>
				) : (
					<button
						type="button"
						className={`${classes.key} ${classes.primary} ${classes.next}`}
						data-tone="instruct"
					>
						<span>
							プログラムを
							<ruby>
								直<rt>なお</rt>
							</ruby>
							す
						</span>
					</button>
				)}
			</div>
		);
	}

	if (phase === "build") {
		return (
			<div className={classes.keys}>
				<button type="button" className={classes.key}>
					<span>
						<ruby>
							最後<rt>さいご</rt>
						</ruby>
						のカードを
						<ruby>
							消<rt>け</rt>
						</ruby>
						す
					</span>
				</button>
				<button type="button" className={classes.key}>
					<span>
						カードを
						<ruby>
							全部<rt>ぜんぶ</rt>
						</ruby>
						<ruby>
							消<rt>け</rt>
						</ruby>
						す
					</span>
				</button>
				<button type="button" className={`${classes.key} ${classes.primary}`} data-tone="go">
					<Play aria-hidden size={30} fill="currentColor" className={classes.playIcon} />
					<span>
						ロボットを
						<ruby>
							動<rt>うご</rt>
						</ruby>
						かす
					</span>
				</button>
			</div>
		);
	}

	// 動かしている間は、止めたときだけ前後に動かせる
	const paused = phase === "paused";
	return (
		<div className={classes.keys}>
			<button type="button" className={classes.key} disabled={!paused}>
				<ChevronLeft aria-hidden size={30} strokeWidth={3} className={classes.chevronIcon} />
				<span>
					<ruby>
						前<rt>まえ</rt>
					</ruby>
					にもどる
				</span>
			</button>
			<button type="button" className={classes.key} disabled={!paused}>
				<span>
					<ruby>
						次<rt>つぎ</rt>
					</ruby>
					に
					<ruby>
						進<rt>すす</rt>
					</ruby>
					む
				</span>
				<ChevronRight aria-hidden size={30} strokeWidth={3} className={classes.chevronIcon} />
			</button>
			{paused ? (
				<button type="button" className={`${classes.key} ${classes.primary}`} data-tone="go">
					<Play aria-hidden size={30} fill="currentColor" className={classes.playIcon} />
					<span>
						ロボットを
						<ruby>
							動<rt>うご</rt>
						</ruby>
						かす
					</span>
				</button>
			) : (
				<button type="button" className={`${classes.key} ${classes.primary}`} data-tone="hold">
					<Pause aria-hidden size={30} fill="currentColor" className={classes.pauseIcon} />
					<span>
						<ruby>
							一時<rt>いちじ</rt>
						</ruby>
						<ruby>
							停止<rt>ていし</rt>
						</ruby>
					</span>
				</button>
			)}
		</div>
	);
}
