/*
 * 「管制室」のQRコードを見せる画面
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

import { LessonEndedView } from "../../../entities/lesson";
import { Button } from "../../../shared/ui/button";
import { Icon } from "../../../shared/ui/icon";
import { Meter } from "../../../shared/ui/meter";
import { Notice, NoticeDock } from "../../../shared/ui/notice";
import { themeStyles } from "../../../shared/ui/theme";

import classes from "./InviteView.module.css";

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

export function InviteView({
	joinUrl,
	studentCount,
	disconnected,
	ended,
	onProgress,
	onHome,
}: Props) {
	if (ended) return <LessonEndedView onHome={onHome} />;
	return (
		<div
			className={`${themeStyles.root} ${classes.screen}`}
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

function Invite({
	joinUrl,
	studentCount,
	disconnected,
	onProgress,
}: Pick<Props, "joinUrl" | "studentCount" | "disconnected" | "onProgress">) {
	return (
		<>
			<header className={classes.header}>
				<h1 className={themeStyles.title}>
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
				<div className={`${themeStyles.monitor} ${themeStyles.framed}`}>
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
						<Meter
							label="参加している児童"
							value={studentCount}
							unit="人"
							className={classes.teacherPart}
						/>
						<Button
							tone="go"
							primary
							className={classes.teacherPart}
							end={<Icon name="chevronRight" size={27} className={themeStyles.pixelInButton} />}
							onClick={onProgress}
						>
							進み具合を見る
						</Button>
					</div>
				</div>
			</div>

			<NoticeDock>
				{disconnected && <Notice>インターネットにつながっていません。つなぎ直しています</Notice>}
			</NoticeDock>
		</>
	);
}
