/*
 * 「ロボットの試験場」の入口の画面の試作（UI設計の先行作業。仕様書free-mode.mdの「入口（/start）」の見た目とは別）
 * - ヒーローエリアは、ドット絵のロボット（PixelRobot）を使う2Dの案が四つと、前の3Dの案（facility）から選ぶ（StartHeroes.tsx）
 *   ダッシュ（こま送りを、斜めの帯と大きなロボットで迫力のある1枚の絵にしたもの）を既定にする
 *   3Dの案は、作った絵が「AIスロップの雰囲気」と言われたので、見比べるためだけに残す
 * - 2Dの案: 上にロゴ「KASANE」と、何ができるかの一文。真ん中にヒーローエリア。下に二つのボタン
 *   地は壁の色の一色（KASANEらしさを入れる画面ではドットを敷く）。色の面を増やさない
 * - 3Dの案: 背景は動かない1枚の画像（scripts/start-background/で書き出す）。見出し「KASANE」は読み上げ用にだけ置く
 * - 画面の下に「授業に参加する」と「自由に遊ぶ」を横に並べる。授業に参加するが先（左）
 *   幅が狭い画面では縦に並べ、授業に参加するが上
 *   仕様書と同じく、同じ大きさ・同じ色にして、どちらも主ボタンにしない（重ねはどちらにも付けない）
 *   どちらもこの画面でいちばん押すものなので、大きさと字は主ボタンと同じにする
 *   どちらも次の画面へ進むので、文字の右に「＞」を置く
 * - パソコン（WindowsかMac）で開いたときだけ、右上にデスクトップアプリのダウンロードのボタン（副ボタン）を出す
 */
import { ChevronRight, Download } from "lucide-react";
import type { ReactNode } from "react";

import {
	LabButton,
	LabIcon,
	LabLook,
	labStyles,
	pixelArtCells,
	useSignature,
} from "../../../../shared/ui/lab";
import { DOWNLOAD_ICON, DOWNLOAD_ICON_SIZE } from "./download-icon";
import { KasaneLogo } from "./KasaneLogo";
import { DashScene, HeroMaze, HeroStack, HeroSteps } from "./StartHeroes";

import classes from "./StartLab.module.css";

export type ChoiceTone = "go" | "plain";

export type Hero = "dash" | "steps" | "maze" | "stack" | "facility";

type Props = {
	hero: Hero;
	// ヒーローエリアを動かすか（こま送りだけ）。動きを減らす設定の端末では、これに関わらず止まった形にする
	motion: boolean;
	// パソコン（WindowsかMac）で開いたか。実物の画面は端末の名乗りから決める（lib/desktop-download.ts）
	desktop: boolean;
	choiceTone: ChoiceTone;
	signature: boolean;
};

export function StartLab({ hero, motion, desktop, choiceTone, signature }: Props) {
	const flat = hero !== "facility";
	return (
		<LabLook signature={signature}>
			<main
				className={[
					labStyles.root,
					flat ? classes.flatScreen : classes.screen,
					hero === "dash" && classes.dashScreen,
				]
					.filter(Boolean)
					.join(" ")}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				{/* ロゴは絵なので、見出しは読み上げ用にだけ置く */}
				<h1 className={classes.visuallyHidden}>KASANE</h1>
				{hero === "dash" && <DashScene />}
				{hero === "dash" && (
					// ダッシュでは、ロゴを大きくして左上に置き、絵の上に重ねる
					<div className={`${classes.top} ${classes.dashTop}`}>
						<KasaneLogo cell={15} />
						<Tagline />
					</div>
				)}
				{flat && hero !== "dash" && (
					<div className={classes.top}>
						{hero === "stack" ? <HeroStack /> : <KasaneLogo cell={12} />}
						<Tagline />
					</div>
				)}
				{/* ダッシュでは、絵が画面いっぱいに広がるので、真ん中の段は空ける */}
				{hero === "dash" && <div />}
				{hero === "steps" && (
					<div className={classes.hero}>
						<HeroSteps motion={motion} />
					</div>
				)}
				{hero === "maze" && (
					<div className={classes.hero}>
						<HeroMaze />
					</div>
				)}
				{desktop && (
					<LabButton className={classes.download} start={<DownloadIcon />}>
						パソコン
						<ruby>
							用<rt>よう</rt>
						</ruby>
						のKASANEをダウンロードする
					</LabButton>
				)}
				<div className={classes.choices}>
					<Choice tone={choiceTone}>
						<ruby>
							授業<rt>じゅぎょう</rt>
						</ruby>
						に
						<ruby>
							参加<rt>さんか</rt>
						</ruby>
						する
					</Choice>
					<Choice tone={choiceTone}>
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
		</LabLook>
	);
}

/*
 * 何ができるかの一文（見本のNintendo Laboの「自分でコントローラーをつくって、あそぶ。」に当たる）
 * 文言は仮。KAT-54で、ほかの画面の文言とまとめて見直す
 */
function Tagline() {
	return (
		<p className={classes.tagline}>
			<ruby>
				迷路<rt>めいろ</rt>
			</ruby>
			を
			<ruby>
				作<rt>つく</rt>
			</ruby>
			って、ロボットを
			<ruby>
				動<rt>うご</rt>
			</ruby>
			かそう
		</p>
	);
}

// 二つの選択肢の一つ。主ボタンの大きさで、重ねは付けない（LabButtonのprimaryは重ねを付けるので使わない）
function Choice({ tone, children }: { tone: ChoiceTone; children: ReactNode }) {
	return (
		<LabButton
			tone={tone === "go" ? "go" : undefined}
			className={classes.choice}
			end={
				<LabIcon
					name="chevronRight"
					size={27}
					className={labStyles.pixelInButton}
					fallback={
						<ChevronRight aria-hidden size={30} strokeWidth={3} className={labStyles.chevronIcon} />
					}
				/>
			}
		>
			{children}
		</LabButton>
	);
}

/*
 * ダウンロードの印。KASANEらしさを入れる画面ではピクセル絵（9×9マスを27px）、入れない画面ではlucideの線のアイコン
 * shared/ui/labのLabIconと同じ描き分け。この絵は入口だけで使うので、ここに置く
 */
function DownloadIcon() {
	const signature = useSignature();
	if (!signature) return <Download aria-hidden size={26} />;
	return (
		<svg
			width={27}
			height={27}
			viewBox={`0 0 ${DOWNLOAD_ICON_SIZE} ${DOWNLOAD_ICON_SIZE}`}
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
