/*
 * 「管制室」の進み具合の試作（UI設計の先行作業。仕様書の見た目とは別）
 * 試験場（児童画面）を見守る部屋として描く。部屋の地・ボタン・注意の札・モニターは、教師画面の共通の部品を使う
 * サーバーにはつながない。児童の状態・確認の板・注意の札は、外から渡した状態で出し、ボタンを押したときの動きも外から受け取る（LessonProgressPageがつなぐ）
 * - この画面の目的は、支援が必要な児童を見つけること（仕様書の「進み具合」）
 *   - 児童ごとのモニターは参加した順に並べ、並びを変えない（同じ児童はいつも同じ場所にいる）
 *   - 今の問題で失敗している児童は、結果の字を赤くし、×の印を付けて目立たせる（面は塗らない）
 * - 進みは、児童画面と同じ「Lv.」の言葉で、今のレベル/全体の数（例: Lv.4/7）として大きく見せる
 *   教師が自分で見るときも、大きいモニターに映すときも、ぱっと見で今どこにいるかが分かるようにする
 */
import { TUTORIALS } from "@kasane/core";
import { memo } from "react";

import type { StudentStatus } from "../../../../entities/lesson";
import {
	LabButton,
	LabNotice,
	LabNoticeDock,
	PixelRobot,
	labStyles,
} from "../../../../shared/ui/lab";
import { ProgressIcon } from "./ProgressIcon";

import classes from "./ProgressLab.module.css";

type Props = {
	// 参加した順の児童。nullは、開いた直後でまだ受け取っていないとき
	students: readonly StudentStatus[] | null;
	// 5秒以上サーバーとつながっていない
	disconnected: boolean;
	// 授業が終わっている（ほかの画面で終えた・作成から5時間たった）
	ended: boolean;
	// 授業を終える前の確認の板を開いている
	confirmingClose: boolean;
	// 確認の板で「授業を終える」を押したが、終えられなかった
	closeFailed: boolean;
	onShowQr?: () => void;
	// 見出しの行の「授業を終える」（確認の板を開く）
	onAskClose?: () => void;
	// 確認の板の「授業を終える」
	onClose?: () => void;
	// 確認の板の「授業を続ける」
	onContinue?: () => void;
	onHome?: () => void;
};

const TUTORIAL_COUNT = TUTORIALS.length;

// 読み込み中に並べるスケルトンの数。見せるのは1行分だけなので、広い画面の1行（7枚）より多く作っておく
const SKELETON_COUNT = 12;

export function ProgressLab({
	students,
	disconnected,
	ended,
	confirmingClose,
	closeFailed,
	onShowQr,
	onAskClose,
	onClose,
	onContinue,
	onHome,
}: Props) {
	if (ended) return <ProgressEndedLab onHome={onHome} />;

	return (
		<div className={`${labStyles.root} ${classes.screen}`} lang="ja">
			<header className={classes.header}>
				<h1 className={labStyles.title}>進み具合</h1>
				<div className={classes.headerActions}>
					<LabButton start={<ProgressIcon name="qr" size={27} />} onClick={onShowQr}>
						QRコードをもう一度表示する
					</LabButton>
					<LabButton
						className={classes.endButton}
						start={<ProgressIcon name="stop" size={27} />}
						onClick={onAskClose}
					>
						授業を終える
					</LabButton>
				</div>
			</header>

			{/*
			 * 読み込み中は、本物のカードと同じ枠の灰色のスケルトンを1行分並べる
			 * 「まだいない」の板と形が違うので、読み込み中を「誰も参加していない」と読み間違えない
			 */}
			{students === null && (
				<div role="status" aria-label="児童の様子を読み込んでいます">
					<div className={`${classes.students} ${classes.skeletons}`} aria-hidden>
						{Array.from({ length: SKELETON_COUNT }, (_, index) => (
							<SkeletonMonitor key={index} />
						))}
					</div>
				</div>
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

			{confirmingClose && <CloseConfirm onClose={onClose} onContinue={onContinue} />}

			<LabNoticeDock>
				{disconnected && (
					<LabNotice>
						インターネットにつながっていません。つなぎ直しています。つながるまで、進み具合は古いままです
					</LabNotice>
				)}
				{closeFailed && (
					<LabNotice>
						授業を終えられませんでした。インターネットにつながっているか確かめて、もう一度「授業を終える」を押してください
					</LabNotice>
				)}
			</LabNoticeDock>
		</div>
	);
}

// 授業が終わっているときの画面。授業のIDの形が正しくないとき（ルートで判定する）にも、これだけを出す
export function ProgressEndedLab({ onHome }: { onHome?: () => void }) {
	return (
		<div className={`${labStyles.root} ${classes.screen}`} lang="ja">
			<div className={classes.ended}>
				{/* 児童画面の授業がおわりましたと同じく、目を閉じて明かりを消し、休んでいるロボット（今日の試験はここまで） */}
				<PixelRobot cell={4} pose="rest" className={classes.endedRobot} />
				<h1 className={`${labStyles.title} ${classes.endedTitle}`}>この授業は終わっています</h1>
				<LabButton tone="instruct" primary className={classes.endedAction} onClick={onHome}>
					ホームへ戻る
				</LabButton>
			</div>
		</div>
	);
}

// 今の問題の結果の文言と印。まだ動かしていないときは、印を付けない
const RESULTS = {
	notSent: { label: "まだ動かしていない", icon: null },
	succeeded: { label: "成功", icon: "check" },
	failed: { label: "失敗", icon: "cross" },
} as const;

/*
 * 児童1人分のモニター。名前・レベル・今の問題の結果
 * 状態が変わっていない児童は描き直さない（変わった児童だけ、新しい状態の値に置き換わって届く）
 */
const StudentMonitor = memo(function StudentMonitor({ student }: { student: StudentStatus }) {
	const { name, clearedCount, lastResult } = student;
	const allCleared = clearedCount >= TUTORIAL_COUNT;
	const result = RESULTS[lastResult];

	return (
		<article className={`${classes.student} ${labStyles.monitor} ${labStyles.framed}`}>
			{/* 名前は利用者の入力なので、テキストとして描く */}
			<h3 className={classes.name}>{name}</h3>

			{allCleared ? (
				<p className={classes.progress} data-all-cleared="true">
					<ProgressIcon name="star" size={36} className={classes.allClearedStar} />
					<span className={classes.allClearedLabel}>全問クリア</span>
				</p>
			) : (
				// 今のレベル/全体の数（例: Lv.4/7）。児童画面の問題の番号と同じ「Lv.」の言葉
				<p className={classes.progress}>
					<span className={classes.levelLabel}>Lv.</span>
					<span className={classes.levelNumber}>{clearedCount + 1}</span>
					<span className={classes.levelTotal}>/{TUTORIAL_COUNT}</span>
				</p>
			)}

			<p className={classes.result} data-result={lastResult}>
				{result.icon !== null && <ProgressIcon name={result.icon} size={18} />}
				<span className={classes.resultLabel}>{result.label}</span>
			</p>
		</article>
	);
});

// 読み込み中のスケルトン。本物のカードと同じ枠に、名前・レベル・結果の場所を灰色の形で示す
function SkeletonMonitor() {
	return (
		<div className={`${classes.student} ${labStyles.monitor} ${labStyles.framed}`}>
			<span className={classes.skeletonName} />
			<span className={classes.skeletonLevel} />
			<span className={classes.skeletonResult} />
		</div>
	);
}

/*
 * 児童がまだいないときの板
 * 上に、目を閉じて休んでいるロボットを置く（まだ誰も試験を始めていない。ホームの「開いている授業はありません」と同じ形）
 */
function Waiting({ title, children }: { title: string; children: string }) {
	return (
		<div className={`${classes.waiting} ${labStyles.monitor} ${labStyles.framed}`}>
			<span className={classes.waitingRobot}>
				<PixelRobot cell={3} pose="rest" />
			</span>
			<h2 className={classes.waitingTitle}>{title}</h2>
			<p className={classes.waitingText}>{children}</p>
		</div>
	);
}

/*
 * 授業を終える前の確認。もどせない側（授業を終える）は左の副ボタン、安全な側（授業を続ける）は右の主ボタンにする
 * どちらのボタンも、押した結果が分かる言葉にする（「はい」「いいえ」は使わない）
 */
function CloseConfirm({ onClose, onContinue }: { onClose?: () => void; onContinue?: () => void }) {
	return (
		<div
			className={classes.sheetBackdrop}
			role="dialog"
			aria-modal="true"
			aria-label="授業を終えますか"
		>
			<div className={`${classes.sheet} ${labStyles.framed}`}>
				{/* 児童画面の確認の板と同じく、頭の上に「！」を出したロボットで、もどせない操作の前の注意を伝える */}
				<PixelRobot cell={3} pose="caution" />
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
