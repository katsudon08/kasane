/*
 * 「管制室」の進み具合の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 試験場（児童画面）を見守る部屋として描く。部屋の地・ボタン・注意の札・モニターは、教師画面の共通の部品を使う
 * サーバーにはつながない。児童の状態・確認の板・注意の札は、外から渡した状態で出す
 * - この画面の目的は、支援が必要な児童を見つけること（仕様書の「進み具合」）
 *   - レベルごとの人数（表示器）で、低いレベルに残っている児童がいるかを、一目で分かるようにする
 *   - 児童ごとのモニターは参加した順に並べ、並びを変えない（同じ児童はいつも同じ場所にいる）
 *   - 今の問題で失敗している児童は、結果の面を赤くして目立たせる
 * - 進みは、児童画面と同じ「Lv.」の言葉で見せる（教師と児童が「Lv.3」で話せる）
 */
import { TUTORIALS } from "@kasane/core";
import { useState } from "react";
import type { CSSProperties } from "react";

import type { StudentStatus } from "../../../../entities/lesson";
import { LabButton, LabNotice, labStyles } from "../../../../shared/ui/lab";
import { ProgressIcon } from "./ProgressIcon";

import classes from "./ProgressLab.module.css";

export type ProgressOverlay = "none" | "confirmClose" | "closeFailed";

type Props = {
	room: "navy" | "light";
	// 授業の名前（「11月28日10:40に始めた授業」）。nullは、授業を始めた時刻を読み込めなかったとき
	lessonName: string | null;
	// 参加した順の児童。nullは、開いた直後でまだ受け取っていないとき
	students: readonly StudentStatus[] | null;
	// 5秒以上サーバーとつながっていない
	disconnected: boolean;
	// 授業が終わっている（ほかの画面で終えた・作成から5時間たった）
	ended: boolean;
	// 最初に開いておくもの（授業を終える確認・終えられなかった）
	initialOverlay: ProgressOverlay;
};

const TUTORIAL_COUNT = TUTORIALS.length;

export function ProgressLab({
	room,
	lessonName,
	students,
	disconnected,
	ended,
	initialOverlay,
}: Props) {
	const [overlay, setOverlay] = useState<ProgressOverlay>(initialOverlay);

	if (ended) {
		return (
			<div className={`${labStyles.root} ${classes.screen}`} data-room={room} lang="ja">
				<div className={classes.ended}>
					<span className={`${classes.endedIcon} ${labStyles.pixel}`}>
						<ProgressIcon name="stop" size={36} />
					</span>
					<h1 className={`${labStyles.title} ${labStyles.display}`}>この授業は終わっています</h1>
					<LabButton tone="instruct" primary className={classes.endedAction}>
						ホームへ戻る
					</LabButton>
				</div>
			</div>
		);
	}

	return (
		<div className={`${labStyles.root} ${classes.screen}`} data-room={room} lang="ja">
			<header className={classes.header}>
				<div className={classes.heading}>
					<h1 className={`${labStyles.title} ${labStyles.display}`}>進み具合</h1>
					{lessonName !== null && <p className={classes.lessonName}>{lessonName}</p>}
				</div>
				<div className={classes.headerActions}>
					<LabButton start={<ProgressIcon name="qr" size={27} />}>
						QRコードをもう一度表示する
					</LabButton>
					<LabButton
						className={classes.endButton}
						start={<ProgressIcon name="stop" size={27} />}
						onClick={() => setOverlay("confirmClose")}
					>
						授業を終える
					</LabButton>
				</div>
			</header>

			<LevelOverview students={students} />

			{students === null && (
				<Waiting title="児童の様子を読み込んでいます">
					少し待つと、参加している児童が表示されます
				</Waiting>
			)}
			{students !== null && students.length === 0 && (
				<Waiting title="まだ参加している児童はいません">
					「QRコードをもう一度表示する」を押して、児童のタブレットのカメラでQRコードを読み取ってもらってください
				</Waiting>
			)}
			{students !== null && students.length > 0 && (
				<ol className={classes.students} aria-label="児童の進み具合">
					{students.map((student) => (
						<li key={student.studentId}>
							<StudentMonitor student={student} />
						</li>
					))}
				</ol>
			)}

			{overlay !== "none" && (
				<CloseConfirm
					onClose={() => setOverlay("closeFailed")}
					onContinue={() => setOverlay("none")}
				/>
			)}

			<div className={classes.noticeDock}>
				{disconnected && (
					<LabNotice>
						つながっていません。つなぎ直しています。つながるまで、進み具合は古いままです
					</LabNotice>
				)}
				{lessonName === null && (
					<LabNotice>
						授業を始めた時刻を読み込めませんでした。インターネットにつながっているか確かめて、ページを読み込み直してください
					</LabNotice>
				)}
				{overlay === "closeFailed" && (
					<LabNotice>
						授業を終えられませんでした。インターネットにつながっているか確かめて、もう一度「授業を終える」を押してください
					</LabNotice>
				)}
			</div>
		</div>
	);
}

/*
 * レベルごとの人数（表示器）。Lv.1〜最後の問題と、全問クリアの人数を並べる
 * まだ受け取っていないときは、0と見分けられるよう、数字の代わりに棒を2本出す（QRコードを見せる画面の表示器と同じ）
 */
function LevelOverview({ students }: { students: readonly StudentStatus[] | null }) {
	const counts = Array.from({ length: TUTORIAL_COUNT + 1 }, () => 0);
	for (const student of students ?? []) {
		counts[Math.min(student.clearedCount, TUTORIAL_COUNT)]! += 1;
	}
	const columns = { "--columns": TUTORIAL_COUNT + 1 } as CSSProperties;

	return (
		<section className={`${classes.overview} ${labStyles.pixel}`} aria-labelledby="level-overview">
			<h2 id="level-overview" className={classes.overviewTitle}>
				レベルごとの人数
			</h2>
			<ol className={classes.levels} style={columns}>
				{counts.map((count, cleared) => {
					const allCleared = cleared === TUTORIAL_COUNT;
					return (
						<li
							key={cleared}
							className={classes.levelCount}
							data-empty={students !== null && count === 0}
						>
							<span className={classes.levelName}>
								{allCleared ? (
									<>
										<ProgressIcon name="star" size={18} className={classes.overviewStar} />
										全問クリア
									</>
								) : (
									`Lv.${cleared + 1}`
								)}
							</span>
							<span className={classes.count}>
								{students === null ? (
									<span className={classes.countBlank} role="img" aria-label="まだ分かりません" />
								) : (
									<span className={`${labStyles.display} ${classes.countValue}`}>{count}</span>
								)}
								<span className={classes.countUnit}>人</span>
							</span>
						</li>
					);
				})}
			</ol>
		</section>
	);
}

const RESULTS = {
	notSent: { label: "まだ動かしていない", icon: "minus" },
	succeeded: { label: "成功", icon: "check" },
	failed: { label: "失敗", icon: "cross" },
} as const;

// 児童1人分のモニター。名前・レベル・今の問題の結果
function StudentMonitor({ student }: { student: StudentStatus }) {
	const { name, clearedCount, lastResult } = student;
	const allCleared = clearedCount >= TUTORIAL_COUNT;
	const result = RESULTS[lastResult];
	const track = { "--count": TUTORIAL_COUNT } as CSSProperties;

	return (
		<article className={`${classes.student} ${labStyles.monitor} ${labStyles.framed}`}>
			<h3 className={classes.nameRow}>
				{/* 頭文字の札。児童のホームの名前の札と同じ */}
				<span className={`${classes.initial} ${labStyles.pixel}`} aria-hidden>
					{Array.from(name)[0]}
				</span>
				{/* 名前は利用者の入力なので、テキストとして描く */}
				<span className={classes.name}>{name}</span>
			</h3>

			{allCleared ? (
				<div className={classes.progress}>
					<span className={classes.allCleared}>
						<ProgressIcon name="star" size={27} className={classes.allClearedStar} />
						全問クリア
					</span>
				</div>
			) : (
				<div
					className={classes.progress}
					role="img"
					aria-label={`Lv.${clearedCount + 1}（全${TUTORIAL_COUNT}問）`}
				>
					<LevelBadge no={clearedCount + 1} />
					<span className={classes.track} style={track} aria-hidden>
						{Array.from({ length: TUTORIAL_COUNT }, (_, index) => (
							<span
								key={index}
								className={classes.cell}
								data-state={
									index < clearedCount ? "cleared" : index === clearedCount ? "current" : "ahead"
								}
							/>
						))}
					</span>
				</div>
			)}

			<p className={`${classes.result} ${labStyles.pixel}`} data-result={lastResult}>
				<ProgressIcon name={result.icon} size={18} />
				<span className={classes.resultLabel}>{result.label}</span>
			</p>
		</article>
	);
}

// レベルの札（紺の面に「Lv.」と番号）。児童画面の問題の題の札と同じ言葉
function LevelBadge({ no }: { no: number }) {
	return (
		<span className={`${classes.level} ${labStyles.pixel}`} aria-hidden>
			<span className={`${classes.levelLabel} ${labStyles.display}`}>Lv.</span>
			<span className={`${classes.levelNumber} ${labStyles.display}`}>{no}</span>
		</span>
	);
}

// 児童がまだいない・まだ受け取っていないときの板
function Waiting({ title, children }: { title: string; children: string }) {
	return (
		<div className={`${classes.waiting} ${labStyles.monitor} ${labStyles.framed}`}>
			<h2 className={classes.waitingTitle}>{title}</h2>
			<p className={classes.waitingText}>{children}</p>
		</div>
	);
}

/*
 * 授業を終える前の確認。もどせない側（授業を終える）は左の副ボタン、安全な側（授業を続ける）は右の主ボタンにする
 * どちらのボタンも、押した結果が分かる言葉にする（「はい」「いいえ」は使わない）
 */
function CloseConfirm({ onClose, onContinue }: { onClose: () => void; onContinue: () => void }) {
	return (
		<div
			className={classes.sheetBackdrop}
			role="dialog"
			aria-modal="true"
			aria-label="授業を終えますか"
		>
			<div className={`${classes.sheet} ${labStyles.framed}`}>
				<span className={`${classes.sheetIcon} ${labStyles.pixel}`}>
					<ProgressIcon name="stop" size={36} />
				</span>
				<h2 className={classes.sheetTitle}>授業を終えますか</h2>
				<p className={classes.sheetMessage}>
					授業を終えると、児童のタブレットに「この授業は終わりました」と表示され、この授業の続きはできなくなります
				</p>
				<div className={classes.sheetButtons}>
					<LabButton className={classes.sheetButton} onClick={onClose}>
						授業を終える
					</LabButton>
					<LabButton tone="instruct" primary className={classes.sheetButton} onClick={onContinue}>
						授業を続ける
					</LabButton>
				</div>
			</div>
		</div>
	);
}
