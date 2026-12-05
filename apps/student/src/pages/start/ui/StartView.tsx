/*
 * 「ロボットの試験場」の入口の画面
 * - ヒーローエリアは、試験場のコースを大きなドット絵のロボットが駆ける絵（DashScene.tsx）を画面いっぱいに敷く
 *   3Dの背景・こま送り・めいろ・つみあげるの案と見比べて、この形に決めた（2026-12-01）
 * - 並びはスプラトゥーン3のトップを見本にする。絵を画面の端まで埋め、ロゴは左上の台に載せ、ボタンは右下に置く
 *   背景の絵の構図は、星のカービィポータルのトップを見本にする（DashScene.tsx）
 * - 左上の台に、ロゴ「KASANE」と、何ができるかの一文。見出し「KASANE」は読み上げ用にだけ置く（ロゴは絵）
 *   地は壁の色の一色にドットを敷く。色の面を増やさない
 * - 画面の右下に「授業に参加する」と「自由に遊ぶ」を横に並べる。授業に参加するが先（左）
 *   幅が狭い画面では縦に並べ、授業に参加するが上
 *   仕様書と同じく、同じ大きさ・同じ色にして、どちらも主ボタンにしない（重ねはどちらにも付けない）
 *   どちらもこの画面でいちばん押すものなので、大きさと字は主ボタンと同じにする
 *   どちらも次の画面へ進むので、文字の右に「＞」を置く
 * - パソコン（WindowsかMac）で開いたときだけ、右上にデスクトップアプリのダウンロードのボタン（副ボタン）を出す
 */
import type { ReactNode } from "react";

import { ButtonAnchor, ButtonLink } from "../../../shared/ui/button";
import { Icon, pixelArtCells } from "../../../shared/ui/icon";
import { artStyle, themeStyles } from "../../../shared/ui/theme";
import { DashScene } from "./DashScene";
import { DOWNLOAD_ICON, DOWNLOAD_ICON_SIZE } from "./download-icon";
import { KasaneLogo } from "./KasaneLogo";

import classes from "./StartView.module.css";

type Props = {
	// デスクトップアプリのダウンロードのURL。パソコン（WindowsかMac）で開いたときだけ渡す（StartPageが端末の名乗りから決める）
	downloadUrl: string | null;
};

export function StartView({ downloadUrl }: Props) {
	return (
		<main
			className={`${themeStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			{/* ロゴは絵なので、見出しは読み上げ用にだけ置く */}
			<h1 className={classes.visuallyHidden}>KASANE</h1>
			<DashScene />
			<div className={classes.plateLayers}>
				<div className={`${classes.plate} ${themeStyles.framed}`}>
					<KasaneLogo cell={15} className={classes.logo} />
					<Tagline />
				</div>
			</div>
			{downloadUrl !== null && (
				<ButtonAnchor href={downloadUrl} className={classes.download} start={<DownloadIcon />}>
					パソコン
					<ruby>
						用<rt>よう</rt>
					</ruby>
					のKASANEをダウンロードする
				</ButtonAnchor>
			)}
			<div className={classes.choices}>
				<Choice to="/join">
					<ruby>
						授業<rt>じゅぎょう</rt>
					</ruby>
					に
					<ruby>
						参加<rt>さんか</rt>
					</ruby>
					する
				</Choice>
				<Choice to="/free">
					<ruby>
						自由<rt>じゆう</rt>
					</ruby>
					に
					<ruby>
						遊<rt>あそ</rt>
					</ruby>
					ぶ
				</Choice>
			</div>
		</main>
	);
}

/*
 * 何ができるかの一文（見本のNintendo Laboの「自分でコントローラーをつくって、あそぶ。」に当たる）
 * 文言は仮。KAT-54で、ほかの画面の文言とまとめて見直す
 */
function Tagline() {
	return (
		<p className={classes.tagline}>
			{/* 折り返すときは「迷路を作って、」の後だけにする（それぞれのまとまりの中では折り返さない） */}
			<span className={classes.phrase}>
				<ruby>
					迷路<rt>めいろ</rt>
				</ruby>
				を
				<ruby>
					作<rt>つく</rt>
				</ruby>
				って、
			</span>
			<span className={classes.phrase}>
				ロボットを
				<ruby>
					動<rt>うご</rt>
				</ruby>
				かそう
			</span>
		</p>
	);
}

/*
 * 二つの選択肢の一つ。次の画面へのリンク
 * 主ボタンの大きさと緑（進む）で、重ねは付けない（Buttonのprimaryは重ねを付けるので使わない）
 */
function Choice({ to, children }: { to: "/join" | "/free"; children: ReactNode }) {
	return (
		<ButtonLink
			to={to}
			tone="go"
			className={classes.choice}
			end={<Icon name="chevronRight" size={27} className={themeStyles.pixelInButton} />}
		>
			{children}
		</ButtonLink>
	);
}

/*
 * ダウンロードの印。ピクセル絵（9×9マスを27px。--u で伸び縮みする）
 * shared/ui/iconのIconと同じ描き方。この絵は入口だけで使うので、ここに置く
 */
function DownloadIcon() {
	return (
		<svg
			viewBox={`0 0 ${DOWNLOAD_ICON_SIZE} ${DOWNLOAD_ICON_SIZE}`}
			className={themeStyles.pixelArt}
			style={artStyle(27 / DOWNLOAD_ICON_SIZE, DOWNLOAD_ICON_SIZE, DOWNLOAD_ICON_SIZE)}
			fill="currentColor"
			shapeRendering="crispEdges"
			aria-hidden
		>
			{pixelArtCells(DOWNLOAD_ICON).map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
			))}
		</svg>
	);
}
