/*
 * 「管制室」の教師のホーム
 * 仕様書README.mdの「ホーム」と同じ中身（授業を始める・開いている授業の一覧）のまま、見た目を管制室に変える
 * サーバーにはつながない。開いている授業・読み込めなかったか・授業を始められなかったかと、ボタンを押したときの動きは外から渡す（HomePageがつなぐ）
 * 部屋の地・ボタン・注意の札・モニターは、教師画面の共通の部品（shared/ui）を使う
 * - 形はほかの画面と同じにする。上に見出しの行を置き、左に画面の名前、右の端にボタンを置く
 *   - 主ボタン「授業を始める」は、見出しの行の右の端に置く。授業が何件あっても、いつも同じ場所にある
 *   - 画面の名前は「開いている授業」。一覧の見出しを画面の名前にして、見出しを2段に重ねない
 * - 開いている授業は、一件ずつモニター（白い板）にし、進み具合の児童のモニターと同じく左上から並べる
 *   - 板の中は、上に授業の名前（始めた時刻）、下に参加している児童の数。数は表示器と同じ大きな太字の数字にする
 *   - 板全体が進み具合へのリンク。右の端に「＞」を置き、押すと進み具合へ進むことを示す
 * - 年齢層が高めの教師が使うので、字は児童画面より小さくしない（内容は24px・太字、補足でも20px）
 * - 授業を始められなかったときは、ほかの画面と同じく、画面の下の真ん中の注意の札で知らせる
 * - 一覧を読み込めなかったときは、一覧の場所に板を出す（一覧のほかは使えるので、画面ごとは差し替えない）
 */
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { lessonTitle } from "../../../entities/lesson";
import { Button } from "../../../shared/ui/button";
import { Icon } from "../../../shared/ui/icon";
import { Notice, NoticeDock } from "../../../shared/ui/notice";
import { PixelRobot } from "../../../shared/ui/pixel-robot";
import { themeStyles } from "../../../shared/ui/theme";

import classes from "./HomeView.module.css";

// 開いている授業（GET /lessonsの一件）
export type HomeLesson = {
	lessonId: string;
	createdAt: Date;
	studentCount: number;
};

type Props = {
	// 開いている授業（新しい順）。nullは、まだ読み込んでいるとき
	lessons: readonly HomeLesson[] | null;
	// 開いている授業を読み込めなかった
	loadFailed: boolean;
	// 「授業を始める」を押して、授業を作れなかった
	startFailed: boolean;
	onStart?: () => void;
	// 読み込めなかった一覧を、読み込み直す
	onRetry?: () => void;
};

export function HomeView({ lessons, loadFailed, startFailed, onStart, onRetry }: Props) {
	return (
		<div className={`${themeStyles.root} ${classes.screen}`} lang="ja">
			<header className={classes.header}>
				<h1 className={themeStyles.title}>開いている授業</h1>
				<Button
					tone="go"
					primary
					end={<Icon name="chevronRight" size={27} className={themeStyles.pixelInButton} />}
					onClick={onStart}
				>
					授業を始める
				</Button>
			</header>

			<Lessons lessons={lessons} loadFailed={loadFailed} onRetry={onRetry} />

			<NoticeDock>
				{startFailed && (
					<Notice>
						授業を始められませんでした。インターネットにつながっているか確かめて、もう一度「授業を始める」を押してください
					</Notice>
				)}
			</NoticeDock>
		</div>
	);
}

function Lessons({
	lessons,
	loadFailed,
	onRetry,
}: Pick<Props, "lessons" | "loadFailed" | "onRetry">) {
	if (loadFailed) {
		return (
			<Board
				alert
				title="開いている授業を読み込めませんでした"
				action={
					<Button className={classes.boardAction} onClick={onRetry}>
						読み込み直す
					</Button>
				}
			>
				インターネットにつながっているか確かめて、「読み込み直す」を押してください
			</Board>
		);
	}

	/*
	 * 読み込み中は、本物の板と同じ枠の灰色のスケルトンを1枚出す（進み具合の読み込み中と同じ作り）
	 * 開いている授業はふつう0〜2件なので、1行分並べず1枚にする。「まだない」の板と形が違うので、読み間違えない
	 */
	if (lessons === null) {
		return (
			<div role="status" aria-label="開いている授業を読み込んでいます">
				<div className={classes.lessons} aria-hidden>
					<SkeletonLesson />
				</div>
			</div>
		);
	}

	if (lessons.length === 0) {
		return (
			<Board title="開いている授業はありません">
				「授業を始める」を押すと、児童が参加するためのQRコードが表示されます
			</Board>
		);
	}

	return (
		<ul className={classes.lessons} aria-label="開いている授業">
			{lessons.map((lesson) => (
				<li key={lesson.lessonId}>
					<LessonMonitor lesson={lesson} />
				</li>
			))}
		</ul>
	);
}

// 開いている授業1件分のモニター。進み具合へのリンク
function LessonMonitor({ lesson }: { lesson: HomeLesson }) {
	const title = lessonTitle(lesson.createdAt);
	return (
		<Link
			to="/lessons/$lessonId"
			params={{ lessonId: lesson.lessonId }}
			// 中の字をつなげただけだと「授業参加している」と続いて読まれるので、名前と数の間に読点を入れる
			aria-label={`${title}、参加している児童${lesson.studentCount}人`}
			className={`${classes.lesson} ${classes.lessonLink} ${themeStyles.monitor} ${themeStyles.framed}`}
		>
			<span className={classes.lessonBody}>
				<span className={classes.lessonTitle}>{title}</span>
				{/* 表示器と同じく、名前・数字・単位をベースラインをそろえて一行に並べる */}
				<span className={classes.count}>
					<span className={classes.countLabel}>参加している児童</span>
					<span className={classes.countValue}>{lesson.studentCount}</span>
					<span className={classes.countUnit}>人</span>
				</span>
			</span>
			<Icon
				name="chevronRight"
				size={27}
				className={`${themeStyles.pixelInButton} ${classes.lessonArrow}`}
			/>
		</Link>
	);
}

// 読み込み中のスケルトン。本物の板と同じ枠に、授業の名前と児童の数の場所を灰色の形で示す
function SkeletonLesson() {
	return (
		<div className={`${classes.lesson} ${themeStyles.monitor} ${themeStyles.framed}`}>
			<span className={classes.lessonBody}>
				<span className={classes.skeletonTitle} />
				<span className={classes.skeletonCount} />
			</span>
		</div>
	);
}

/*
 * 一覧の代わりに出す板（まだない・読み込めなかった）。進み具合の「まだいない」の板と同じ作り
 * どちらも上にロボットを置き、表情で見分ける
 * - まだない: 目を閉じて休んでいるロボット（まだ何も動いていない。授業がおわりましたと同じ形、ユーザーの判断）
 * - 読み込めなかった: アンテナを見上げ、頭の上に「…」を出してつながるのを待っているロボット
 *   児童画面の読み込めないときと同じ形。注意の黄色の印は使わない（何かを間違えたわけではないので）
 */
function Board({
	alert = false,
	title,
	action,
	children,
}: {
	alert?: boolean;
	title: string;
	action?: ReactNode;
	children: string;
}) {
	return (
		<div
			className={`${classes.board} ${themeStyles.monitor} ${themeStyles.framed}`}
			role={alert ? "alert" : undefined}
		>
			<span className={classes.boardRobot}>
				<PixelRobot cell={3} pose={alert ? "wait" : "rest"} />
			</span>
			<h2 className={classes.boardTitle}>{title}</h2>
			<p className={classes.boardText}>{children}</p>
			{action}
		</div>
	);
}
