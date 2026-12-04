/*
 * 「ロボットの試験場」の授業に参加する画面
 * カメラとサーバーにはつながない。段階（QRを読み取る・名前を入れる）・失敗・カメラの映像・入れている名前と、ボタンを押したときの動きは外から渡す（JoinPageがつなぐ）
 * 1. QRを読み取る: 画面の大部分をカメラにし、読み取る場所を四隅のかぎ（ピクセルの角）で示す
 * 失敗は、どちらの段階でも、規制線の札を画面の下の真ん中に重ねて出す（NoticeDock。中身を押し下げず、ボタンを動かさない）
 * 2. 名前を入れる: 入れた名前が、ホームの左上に出る名札と同じ形で見えるようにする
 *    問いは「名前を入れてね」にし、「自分の本当の名前は入れないでね」は出さない
 *    授業で児童が「本当の名前はだめなの？」と迷い、ニックネームを考える手間もかかったため
 *    （仕様書では本名を入れないよう案内する。本名を入れてよくするには、授業が終わったら児童のデータを消す仕組みが要る）
 *    名前が空のあいだは「この名前で始める」を押せない
 * 押し直してほしいときの文は「「ボタン名」をもう一度おしてね」にそろえ、ボタンの名前は変えない
 */
import type { ReactNode, SubmitEvent } from "react";

import { Button } from "../../../shared/ui/button";
import { Camera } from "../../../shared/ui/camera";
import { Notice, NoticeDock } from "../../../shared/ui/notice";
import { themeStyles } from "../../../shared/ui/theme";
import { Title } from "../../../shared/ui/title";
import { NICKNAME_MAX_LENGTH, nicknameOf } from "../lib/nickname";

import classes from "./JoinView.module.css";

export type JoinStep = "scan" | "name";

export type ScanFailure = "none" | "invalidLesson" | "cameraUnavailable";

export type NameFailure = "none" | "lessonEnded" | "lessonFull" | "offline";

type Props = {
	step: JoinStep;
	scanFailure: ScanFailure;
	nameFailure: NameFailure;
	// 1. カメラの映像（QRを読み取る部品）。渡さないとき（Storybook）は、映像の代わりに暗い色のまま
	camera?: ReactNode;
	// 2. 入れている名前
	name: string;
	onNameChange?: (name: string) => void;
	// 「この名前で始める」。名前が空のあいだと、送っている間は押せない
	onStart?: () => void;
	starting?: boolean;
};

export function JoinView({
	step,
	scanFailure,
	nameFailure,
	camera,
	name,
	onNameChange,
	onStart,
	starting = false,
}: Props) {
	return (
		<div
			className={`${themeStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			{step === "scan" ? (
				<ScanStep failure={scanFailure} camera={camera} />
			) : (
				<NameStep
					failure={nameFailure}
					name={name}
					onNameChange={onNameChange}
					onStart={onStart}
					starting={starting}
				/>
			)}
		</div>
	);
}

/*
 * 1. QRを読み取る。見出しは何をすればよいかの文にし、その下のカメラを残りの高さいっぱいに映す
 * 読み取る場所の目安として、真ん中の正方形の四隅にかぎを置く（読み取りは映像全体で行うので、目安だけ）
 */
function ScanStep({ failure, camera }: { failure: ScanFailure; camera: ReactNode }) {
	return (
		<>
			<header className={classes.header}>
				<Title>
					<ruby>
						先生<rt>せんせい</rt>
					</ruby>
					の
					<ruby>
						画面<rt>がめん</rt>
					</ruby>
					のQRコードを
					<ruby>
						読<rt>よ</rt>
					</ruby>
					み
					<ruby>
						取<rt>と</rt>
					</ruby>
					ってね
				</Title>
			</header>
			<Camera>{camera}</Camera>
			{/* 失敗は、どの画面でも同じ、画面の下の真ん中に重ねて出す */}
			<NoticeDock>
				{failure === "invalidLesson" && (
					<Notice>
						このQRコードでは
						<ruby>
							参加<rt>さんか</rt>
						</ruby>
						できません。
						<ruby>
							先生<rt>せんせい</rt>
						</ruby>
						の
						<ruby>
							画面<rt>がめん</rt>
						</ruby>
						のQRコードをもう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
						<ruby>
							読<rt>よ</rt>
						</ruby>
						み
						<ruby>
							取<rt>と</rt>
						</ruby>
						ってね
					</Notice>
				)}
				{failure === "cameraUnavailable" && (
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
			</NoticeDock>
		</>
	);
}

/*
 * 2. 名前を入れる。問い・名札・主ボタンを、画面の上下左右の真ん中に縦に並べる
 * 名札は、ホームの左上の名札と同じ形（白い面に名前）にして、入れた名前がどう出るかを見せる
 */
function NameStep({
	failure,
	name,
	onNameChange,
	onStart,
	starting,
}: {
	failure: NameFailure;
	name: string;
	onNameChange?: (name: string) => void;
	onStart?: () => void;
	starting: boolean;
}) {
	const nickname = nicknameOf(name);
	const ready = nickname !== null && !starting;
	// 名前の欄でEnterを押しても始められるよう、フォームにする
	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (ready) onStart?.();
	};

	return (
		<form className={classes.nameStep} aria-label="名前" onSubmit={handleSubmit}>
			<label className={classes.nameField}>
				<span className={classes.nameQuestion}>
					<ruby>
						名前<rt>なまえ</rt>
					</ruby>
					を
					<ruby>
						入<rt>い</rt>
					</ruby>
					れてね
				</span>
				<span className={`${classes.nameTag} ${themeStyles.framed}`}>
					<input
						className={classes.nameInput}
						value={name}
						maxLength={NICKNAME_MAX_LENGTH}
						onChange={(event) => onNameChange?.(event.currentTarget.value)}
					/>
				</span>
			</label>

			<div className={classes.start}>
				<Button type="submit" tone="go" primary next={ready} disabled={!ready}>
					この
					<ruby>
						名前<rt>なまえ</rt>
					</ruby>
					で
					<ruby>
						始<rt>はじ</rt>
					</ruby>
					める
				</Button>
			</div>
			{/* 失敗は、名前の欄とボタンの間に挟まず、画面の下の真ん中に重ねて出す（ボタンを動かさない） */}
			<NoticeDock>
				{failure === "lessonEnded" && (
					<Notice>
						この
						<ruby>
							授業<rt>じゅぎょう</rt>
						</ruby>
						は
						<ruby>
							終<rt>お</rt>
						</ruby>
						わっています。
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
				{failure === "lessonFull" && (
					<Notice>
						この
						<ruby>
							授業<rt>じゅぎょう</rt>
						</ruby>
						にはこれ
						<ruby>
							以上<rt>いじょう</rt>
						</ruby>
						<ruby>
							参加<rt>さんか</rt>
						</ruby>
						できません。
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
				{failure === "offline" && (
					<Notice>
						インターネットにつながっていません。「この
						<ruby>
							名前<rt>なまえ</rt>
						</ruby>
						で
						<ruby>
							始<rt>はじ</rt>
						</ruby>
						める」をもう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
						おしてね
					</Notice>
				)}
			</NoticeDock>
		</form>
	);
}
