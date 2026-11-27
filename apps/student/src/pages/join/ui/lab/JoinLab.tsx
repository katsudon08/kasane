/*
 * 「ロボットの試験場」の授業に参加する画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * カメラとサーバーにはつながない。段階（QRを写す・名前を入れる）と失敗は外から渡す
 * 1. QRを写す: 画面の大部分をカメラにし、写す場所を四隅のかぎ（ピクセルの角）で示す
 * 失敗は、どちらの段階でも、規制線の札を画面の下の真ん中に重ねて出す（LabNoticeDock。中身を押し下げず、ボタンを動かさない）
 * 2. 名前を入れる: 入れた名前が、ホームの左上に出る名札と同じ形で見えるようにする（頭文字の丸と名前）
 *    問いは「名前を入れてね」にし、「自分の本当の名前は入れないでね」は出さない
 *    授業で児童が「本当の名前はだめなの？」と迷い、ニックネームを考える手間もかかったため
 *    （仕様書では本名を入れないよう案内する。本名を入れてよくするには、授業が終わったら児童のデータを消す仕組みが要る）
 *    名前が空のあいだは「この名前で始める」を押せない
 * 押し直してほしいときの文は「「ボタン名」をもう一度おしてね」にそろえ、ボタンの名前は変えない
 */
import { useState } from "react";

import {
	LabButton,
	LabCamera,
	LabLook,
	LabNotice,
	LabNoticeDock,
	LabTitle,
	labStyles,
} from "../../../../shared/ui/lab";
import { NICKNAME_MAX_LENGTH, nicknameOf } from "../../lib/nickname";

import classes from "./JoinLab.module.css";

export type JoinStep = "scan" | "name";

export type ScanFailure = "none" | "invalidLesson" | "cameraUnavailable";

export type NameFailure = "none" | "lessonEnded" | "lessonFull" | "offline";

type Props = {
	step: JoinStep;
	scanFailure: ScanFailure;
	nameFailure: NameFailure;
	initialName: string;
	signature: boolean;
};

export function JoinLab({ step, scanFailure, nameFailure, initialName, signature }: Props) {
	return (
		<LabLook signature={signature}>
			<div
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				{step === "scan" ? (
					<ScanStep failure={scanFailure} />
				) : (
					<NameStep failure={nameFailure} initialName={initialName} />
				)}
			</div>
		</LabLook>
	);
}

/*
 * 1. QRを写す。見出しは何をすればよいかの文にし、その下のカメラを残りの高さいっぱいに映す
 * 写す場所の目安として、真ん中の正方形の四隅にかぎを置く（読み取りは映像全体で行うので、目安だけ）
 */
function ScanStep({ failure }: { failure: ScanFailure }) {
	return (
		<>
			<header className={classes.header}>
				<LabTitle>
					<ruby>
						先生<rt>せんせい</rt>
					</ruby>
					の
					<ruby>
						画面<rt>がめん</rt>
					</ruby>
					のQRコードを
					<ruby>
						写<rt>うつ</rt>
					</ruby>
					してください
				</LabTitle>
			</header>
			<LabCamera />
			{/* 失敗は、どの画面でも同じ、画面の下の真ん中に重ねて出す */}
			<LabNoticeDock>
				{failure === "invalidLesson" && (
					<LabNotice>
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
							写<rt>うつ</rt>
						</ruby>
						してね
					</LabNotice>
				)}
				{failure === "cameraUnavailable" && (
					<LabNotice>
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
					</LabNotice>
				)}
			</LabNoticeDock>
		</>
	);
}

/*
 * 2. 名前を入れる。問い・名札・主ボタンを、画面の上下左右の真ん中に縦に並べる
 * 名札は、ホームの左上の名札と同じ形（紺の丸に頭文字、その横に名前）にして、入れた名前がどう出るかを見せる
 */
function NameStep({ failure, initialName }: { failure: NameFailure; initialName: string }) {
	const [input, setInput] = useState(initialName);
	const nickname = nicknameOf(input);
	// 頭文字は、前後の空白を除いた最初の1文字（絵文字なども1文字として数える）
	const initial = Array.from(input.trim())[0] ?? "";

	return (
		<section className={classes.nameStep} aria-label="名前">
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
				<span className={`${classes.nameTag} ${labStyles.framed}`}>
					<span className={`${classes.initial} ${labStyles.pixel}`} aria-hidden>
						{initial}
					</span>
					<input
						className={classes.nameInput}
						value={input}
						maxLength={NICKNAME_MAX_LENGTH}
						onChange={(event) => setInput(event.currentTarget.value)}
					/>
				</span>
			</label>

			<div className={classes.start}>
				<LabButton tone="go" primary next={nickname !== null} disabled={nickname === null}>
					この
					<ruby>
						名前<rt>なまえ</rt>
					</ruby>
					で
					<ruby>
						始<rt>はじ</rt>
					</ruby>
					める
				</LabButton>
			</div>
			{/* 失敗は、名前の欄とボタンの間に挟まず、画面の下の真ん中に重ねて出す（ボタンを動かさない） */}
			<LabNoticeDock>
				{failure === "lessonEnded" && (
					<LabNotice>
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
					</LabNotice>
				)}
				{failure === "lessonFull" && (
					<LabNotice>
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
					</LabNotice>
				)}
				{failure === "offline" && (
					<LabNotice>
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
					</LabNotice>
				)}
			</LabNoticeDock>
		</section>
	);
}
