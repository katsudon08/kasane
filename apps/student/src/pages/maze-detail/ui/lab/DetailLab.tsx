/*
 * 「ロボットの試験場」のしょうさい画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * もんだいのしょうさいと、じぶんのめいろのしょうさいを一つで描く（違いは見出しとボタンだけ）
 * サーバーには、つながない。QRコードで見せる・消す確認は、外から渡した状態で開く
 * - 上部はプレイ画面と同じ（もどる・番号の札・画面の名前）。しょうさいからプレイへ進んでも、上部が変わらない
 * - 画面の大部分は試験場の3D。迷路の形を確かめる画面なので、3Dを一番大きく置く
 * - 下にボタンを1行に並べ、主ボタン「この迷路で遊ぶ」を右の端に置く（目が左から右へ動く順の最後）
 *   消すは、主ボタンから一番遠い左の端に離して置く（間違えて押さないように）
 */
import type { Maze, Tutorial } from "@kasane/core";
import { ChevronRight, Pencil, QrCode, Trash2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useMemo, useState } from "react";

import { FacilityScene } from "../../../../entities/maze";
import { encodeMazeQr } from "../../../../features/share-maze";
import {
	LabBackButton,
	LabButton,
	LabConfirm,
	LabIcon,
	LabLook,
	LabNotice,
	LabNoticeDock,
	LabOffline,
	LabSheet,
	LabTitle,
	labStyles,
} from "../../../../shared/ui/lab";
import { RubyText } from "../../../../shared/ui/ruby-text";

import classes from "./DetailLab.module.css";

export type DetailTarget =
	| { kind: "tutorial"; no: number; name: Tutorial["name"]; maze: Maze }
	| { kind: "maze"; name: string; maze: Maze };

// deleteOffline: 消す確認で「迷路を消す」を押したが、送れなかった
export type DetailOverlay = "none" | "qr" | "delete" | "deleteOffline";

type Props = {
	target: DetailTarget;
	// 最初に開いておくもの（QRコード・消す確認）
	initialOverlay: DetailOverlay;
	// 開いたときに読み込めなかった（迷路を出せないので、もどるだけを残して「つながらない」に差し替える）
	loadFailed: boolean;
	signature: boolean;
};

export function DetailLab({ target, initialOverlay, loadFailed, signature }: Props) {
	const [overlay, setOverlay] = useState<DetailOverlay>(initialOverlay);
	const close = () => setOverlay("none");

	if (loadFailed) {
		return (
			<LabLook signature={signature}>
				<div className={`${labStyles.root} ${classes.screen}`} data-signature={signature} lang="ja">
					{/* 迷路の名前も分からないので、題は出さず、ホームへもどれるようにだけしておく */}
					<header className={classes.header}>
						<LabBackButton label="ホームにもどる" />
					</header>
					<LabOffline />
				</div>
			</LabLook>
		);
	}

	return (
		<LabLook signature={signature}>
			<div
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				<header className={classes.header}>
					<LabBackButton label="ホームにもどる" />
					{target.kind === "tutorial" ? (
						<LabTitle no={target.no}>
							<RubyText value={target.name} />
						</LabTitle>
					) : (
						/*
						 * 児童が入れた名前は、テキストとして描く
						 * 画面の名前なので、問題と同じくドット絵のフォントにする。このフォントにない字は、BIZ UDPGothicで描かれる
						 */
						<LabTitle>{target.name}</LabTitle>
					)}
				</header>

				<section className={`${classes.stage} ${labStyles.pixel}`} aria-label="迷路の3D">
					<FacilityScene maze={target.maze} holeStyle="pit" className={classes.scene} />
				</section>

				<div className={classes.actions} data-kind={target.kind}>
					{target.kind === "maze" && (
						<>
							<LabButton
								className={classes.delete}
								onClick={() => setOverlay("delete")}
								start={
									<LabIcon
										name="trash"
										size={27}
										className={classes.deleteIcon}
										fallback={<Trash2 aria-hidden size={26} className={classes.deleteIcon} />}
									/>
								}
							>
								この
								<ruby>
									迷路<rt>めいろ</rt>
								</ruby>
								を
								<ruby>
									消<rt>け</rt>
								</ruby>
								す
							</LabButton>
							<LabButton
								start={
									<LabIcon name="pencil" size={27} fallback={<Pencil aria-hidden size={26} />} />
								}
							>
								この
								<ruby>
									迷路<rt>めいろ</rt>
								</ruby>
								を
								<ruby>
									作<rt>つく</rt>
								</ruby>
								り
								<ruby>
									変<rt>か</rt>
								</ruby>
								える
							</LabButton>
							<LabButton
								onClick={() => setOverlay("qr")}
								start={<LabIcon name="qr" size={27} fallback={<QrCode aria-hidden size={26} />} />}
							>
								この
								<ruby>
									迷路<rt>めいろ</rt>
								</ruby>
								をQRコードで
								<ruby>
									見<rt>み</rt>
								</ruby>
								せる
							</LabButton>
						</>
					)}
					<LabButton
						tone="go"
						primary
						// ほかに開いているものがなければ、次に押すボタン
						next={overlay === "none"}
						className={classes.play}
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
						この
						<ruby>
							迷路<rt>めいろ</rt>
						</ruby>
						で
						<ruby>
							遊<rt>あそ</rt>
						</ruby>
						ぶ
					</LabButton>
				</div>

				{target.kind === "maze" && overlay === "qr" && (
					<QrSheet name={target.name} maze={target.maze} onClose={close} />
				)}
				{target.kind === "maze" && (overlay === "delete" || overlay === "deleteOffline") && (
					<DeleteSheet onCancel={close} />
				)}
				{/* 送れなかったときは、板の中ではなく、ほかの画面と同じく画面の下の真ん中に札を出す（板より上に重ねる） */}
				<LabNoticeDock>
					{overlay === "deleteOffline" && (
						<LabNotice>
							インターネットにつながっていません。「
							<ruby>
								迷路<rt>めいろ</rt>
							</ruby>
							を
							<ruby>
								消<rt>け</rt>
							</ruby>
							す」をもう
							<ruby>
								一度<rt>いちど</rt>
							</ruby>
							おしてね
						</LabNotice>
					)}
				</LabNoticeDock>
			</div>
		</LabLook>
	);
}

// QRの周りの白い余白（マスの数）。カメラがQRの端を見分けられるようにする
const QUIET_ZONE = 4;

/*
 * 「この迷路をQRコードで見せる」。QRは画面の短い辺の7割を上限に、文言・ボタンの分を引いた高さに収める
 * QRの下に迷路の名前は出さない（見せる側は名前の出るしょうさい画面から開き、もらう側も読み取るとすぐ名前の出る画面へ移る）
 * 名前を出さない分、QRを大きくして、教室でも読み取りやすくする（仕様書ではQRの下に名前を出すので、試作だけの変更）
 */
function QrSheet({ name, maze, onClose }: { name: string; maze: Maze; onClose: () => void }) {
	const value = useMemo(() => encodeMazeQr(name, maze), [name, maze]);
	return (
		<LabSheet label="迷路のQRコード">
			<p className={labStyles.sheetMessage}>
				<ruby>
					友<rt>とも</rt>
				</ruby>
				だちのタブレットで、このQRコードを
				<ruby>
					読<rt>よ</rt>
				</ruby>
				み
				<ruby>
					取<rt>と</rt>
				</ruby>
				ってもらってね
			</p>
			<QRCodeSVG
				value={value}
				marginSize={QUIET_ZONE}
				title="迷路のQRコード"
				role="img"
				className={classes.qr}
			/>
			<LabButton tone="instruct" primary className={classes.sheetButton} onClick={onClose}>
				<ruby>
					閉<rt>と</rt>
				</ruby>
				じる
			</LabButton>
		</LabSheet>
	);
}

// 「この迷路を消す」の確認。もどせない操作なので、赤い縁と、頭の上に「！」を出したロボットで注意を示す
function DeleteSheet({ onCancel }: { onCancel: () => void }) {
	return (
		<LabConfirm
			label="迷路を消す確認"
			tone="danger"
			robot="caution"
			plainIcon={<Trash2 aria-hidden size={40} />}
			message={
				<>
					この
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					を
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
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					を
					<ruby>
						消<rt>け</rt>
					</ruby>
					す
				</>
			}
			safeLabel={
				<>
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					を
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
