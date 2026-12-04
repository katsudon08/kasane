/*
 * 「管制室」のQRコードを見せる画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * サーバーにはつながない。参加している児童の数・つながっているか・授業が終わっているかと、ボタンを押したときの動きは外から渡す（LessonInvitePageがつなぐ）
 * - プロジェクターや大型テレビに映す前提で、1280×720の画面を、どの大きさの画面にも同じ割合で映す（--u）
 * - 形はほかの画面と同じにする。上に見出しの行を置き、その下の中身を画面の下の端まで広げる
 * - 中身は、左にQRコードのモニター、右に説明・参加している児童の表示器・主ボタンを並べる
 *   左右に分けるのは、QRコードを中身の高さいっぱいにするため。横長の画面に正方形のQRコードを置くと横に帯が余るので、そこに文を置く
 *   QRコードを左に置くのは、主ボタン（進むボタン）を右下に置けるのと、横書きでは児童が探しているQRコードが先に目に入るため
 * - 右の列は、上に児童に向けた説明、下に教師に向けた表示器と主ボタンを置く
 *   見出しと説明は、映した画面を読む児童に向けた言葉にしてルビを振り、説明を右の列で一番目立たせる
 *   説明の動詞は、児童の画面の「先生の画面のQRコードを読み取ってね」と同じ「読み取る」にそろえる
 *   表示器と主ボタンは教師に向けた言葉のまま（ルビなし）。表示器は主ボタンと同じ高さにして、横に並べる
 * - つながっていないときは、ほかの画面と同じく、注意の札を画面の下の真ん中に重ねて出す（ボタンを動かさない）
 *   QRコードに重なってもよい。つながっていない間に参加されても困るので、読み取りにくくてよい（ユーザーの判断）
 */
import { QRCodeSVG } from "qrcode.react";

import {
	LabButton,
	LabIcon,
	LabMeter,
	LabNotice,
	LabNoticeDock,
	PixelRobot,
	labStyles,
} from "../../../../shared/ui/lab";

import classes from "./InviteLab.module.css";

type Props = {
	// 児童が読み取るURL（児童の画面の/join?lesson=授業のID）
	joinUrl: string;
	// 参加している児童の数。まだ分からない（最初の全児童の状態が届いていない）ときはnull
	studentCount: number | null;
	disconnected: boolean;
	ended: boolean;
	onProgress?: () => void;
	onHome?: () => void;
};

// QRの周りの白い余白（マスの数）。カメラがQRの端を見分けられるようにする（児童画面のQRと同じ）
const QUIET_ZONE = 4;

export function InviteLab({
	joinUrl,
	studentCount,
	disconnected,
	ended,
	onProgress,
	onHome,
}: Props) {
	if (ended) return <InviteEndedLab onHome={onHome} />;
	return (
		<div
			className={`${labStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			<Invite
				joinUrl={joinUrl}
				studentCount={studentCount}
				disconnected={disconnected}
				onProgress={onProgress}
			/>
		</div>
	);
}

// 授業が終わっているときの画面。授業のIDの形が正しくないとき（ルートで判定する）にも、これだけを出す
export function InviteEndedLab({ onHome }: { onHome?: () => void }) {
	return (
		<div className={`${labStyles.root} ${classes.screen}`} lang="ja">
			<Ended onHome={onHome} />
		</div>
	);
}

function Invite({
	joinUrl,
	studentCount,
	disconnected,
	onProgress,
}: Pick<Props, "joinUrl" | "studentCount" | "disconnected" | "onProgress">) {
	return (
		<>
			<header className={classes.header}>
				<h1 className={labStyles.title}>
					<ruby>
						授業<rt>じゅぎょう</rt>
					</ruby>
					に
					<ruby>
						参加<rt>さんか</rt>
					</ruby>
					する
				</h1>
			</header>

			<div className={classes.body}>
				<div className={`${labStyles.monitor} ${labStyles.framed}`}>
					{/*
					 * QRの絵の背景は透明にし、白い地はモニターの面に任せる
					 * 絵は四角いままモニターいっぱいに広がるので、背景を白で塗ると、角の階段の所で枠の内側を塗りつぶし、枠が途切れる
					 */}
					<QRCodeSVG
						value={joinUrl}
						bgColor="transparent"
						marginSize={QUIET_ZONE}
						title="授業に参加するためのQRコード"
						role="img"
						className={classes.qr}
					/>
				</div>

				<div className={classes.side}>
					<p className={classes.lead}>
						タブレットで、
						{/*
						 * 「この」と「QRコード」の間などで切れないよう、折り返すなら「タブレットで、」と「このQRコードを」の後だけにする
						 * 「このQRコードを読み取ってください」は右の列が一番狭いと1行に入らないので、「このQRコードを」の後でも折り返せるようにする
						 */}
						<span className={classes.nowrap}>このQRコードを</span>
						{/* 折り返さないまとまりが続くと、間で折り返されないので、折り返してよい所を示す */}
						<wbr />
						<span className={classes.nowrap}>
							<ruby>
								読<rt>よ</rt>
							</ruby>
							み
							<ruby>
								取<rt>と</rt>
							</ruby>
							ってください
						</span>
					</p>

					<div className={classes.teacher}>
						<LabMeter
							label="参加している児童"
							value={studentCount}
							unit="人"
							className={classes.teacherPart}
						/>
						<LabButton
							tone="go"
							primary
							className={classes.teacherPart}
							end={<LabIcon name="chevronRight" size={27} className={labStyles.pixelInButton} />}
							onClick={onProgress}
						>
							進み具合を見る
						</LabButton>
					</div>
				</div>
			</div>

			<LabNoticeDock>
				{disconnected && (
					<LabNotice>インターネットにつながっていません。つなぎ直しています</LabNotice>
				)}
			</LabNoticeDock>
		</>
	);
}

/*
 * 授業が終わっている（他人の授業・存在しない授業も含む）。ロボット・題・ホームへ戻るボタンを真ん中に出す
 * ロボットは、進み具合の「この授業は終わっています」と同じく、目を閉じて明かりを消し、休んでいる形
 */
function Ended({ onHome }: { onHome?: () => void }) {
	return (
		<section className={classes.ended}>
			<PixelRobot cell={4} pose="rest" className={classes.endedRobot} />
			<h1 className={`${labStyles.title} ${classes.endedTitle}`}>この授業は終わっています</h1>
			<LabButton
				tone="instruct"
				primary
				className={classes.endedAction}
				start={<LabIcon name="chevronLeft" size={27} className={labStyles.pixelInButton} />}
				onClick={onHome}
			>
				ホームへ戻る
			</LabButton>
		</section>
	);
}
