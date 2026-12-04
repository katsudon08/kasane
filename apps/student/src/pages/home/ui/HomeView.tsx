/*
 * 「ロボットの試験場」のホーム
 * 仕様書README.mdの「ホーム」と同じ中身（名前・問題の並び・問題を飛ばす・自分の迷路）のまま、見た目を試験場に変える
 * サーバーにはつながず、名前・クリア数・自分の迷路・板の状態と、ボタンを押したときの動きは外から渡す（HomePageがつなぐ）
 * 問題・自分の迷路・「作る」「もらう」のカードは、しょうさい・めいろをつくる・めいろをもらうへのリンク。行き先はモードで変わる
 *
 * 自由モードの違い（仕様書free-mode.mdの「画面ごとの違い」）
 * - 名前がないので、名前の札の場所（左上）に、入口へもどる「＜」を置く（ほかの画面のもどると同じ形と場所）
 *   デスクトップアプリには入口がないので、何も置かない
 * - 「問題を飛ばす」の右に「問題をリセットする」を置く（1問以上クリアしているときだけ）。押すと、もどせない操作の確認を出す
 * 色・数字・ボタンは、プレイ画面と共通の部品（shared/ui）を使う
 *
 * 「問題」と「自分の迷路」は、どちらも横に送る棚にする（配置の案B）
 * - 棚に並ぶカードは、問題・自分の迷路・「作る」「もらう」のどれも、同じ大きさ・同じ作りにする
 *   - 上にサムネイル（問題は大きな番号、迷路は2Dの地図、「作る」「もらう」はアイコン）
 *   - サムネイルの右上に状態の印（クリア済みの星・次に解く問題の再生・まだ使えない鍵）
 *   - 下に名前。長い名前は「…」で省略し、カーソルを当てると全部出す
 * - 自分の迷路の棚の先頭に「新しい迷路を作る」「QRコードで迷路をもらう」を置く。どの状態でも同じ場所にある
 *   - 作れない間は鍵、全部クリアした直後は「作る」を緑にしてゆっくり拡大縮小する
 *   - 「問題を全部クリアすると作れるよ」などの補足は、見出しの横に、見出しとベースラインをそろえて出す
 *     - 見出しを読んだ流れのまま、カードを見る前に状態の理由が目に入る（見出し → 補足 → カード）
 *     - 見出しの行に置くので、補足が出たり消えたりしても棚の位置はずれない
 *
 * KASANEらしさとして、次の3つを入れる
 * - ピクセルの角: 棚・カード・サムネイル・名前の札・ボタンの角を、丸ではなく2段の階段で欠く
 * - 重ね: 主に押すもの一つ（次の問題のカード、全部クリアした直後の「作る」のカード）だけに、色の層をずらして重ねる
 * - ピクセルの数字: 問題の番号を、3Dの「1F」と同じピクセルの字で描く
 */
import type { Maze, RubyText as RubyTextValue } from "@kasane/core";
import { TUTORIALS, canCreateMaze } from "@kasane/core";
import { Link } from "@tanstack/react-router";
import type { LinkOptions } from "@tanstack/react-router";
import { useState } from "react";
import type { ReactNode } from "react";

import { MazeMap, startLayer } from "../../../entities/maze";
import { pathsOf } from "../../../shared/lib/student-mode";
import type { StudentMode } from "../../../shared/lib/student-mode";
import { BackLink } from "../../../shared/ui/back-button";
import { Button } from "../../../shared/ui/button";
import { DisplayNumber } from "../../../shared/ui/display-number";
import { Icon } from "../../../shared/ui/icon";
import { Notice, NoticeDock } from "../../../shared/ui/notice";
import { Offline } from "../../../shared/ui/offline";
import { RubyText } from "../../../shared/ui/ruby-text";
import { Confirm, Sheet, sheetStyles } from "../../../shared/ui/sheet";
import { themeStyles } from "../../../shared/ui/theme";
import { ALL_SKIPPED, skipTargets } from "../lib/skip-targets";
import { tutorialCardState } from "../lib/tutorial-card-state";

import classes from "./HomeView.module.css";

export type HomeMaze = { mazeId: string; name: string; data: Maze };

// 問題を飛ばすの段階（閉じている・先生に確認したかを聞く・始める問題を選ぶ）
export type SkipStep = "closed" | "ask" | "choose";

// 問題を飛ばすの板の状態と、押したときの動き
export type SkipControl = {
	step: SkipStep;
	// 選んだ問題を送っている
	pending: boolean;
	// 選んだ問題を送れなかった
	failed: boolean;
	// 板を開いたときに選んでおく問題（Storybookで、送れなかった場面を見せるとき）
	initialTo?: number | null;
	// 見出しの行の「問題を飛ばす」
	onOpen?: () => void;
	// 「先生に確認した」
	onConfirmed?: () => void;
	// 「まだ確認していない」「閉じる」
	onClose?: () => void;
	// 始める問題を選び直した
	onSelect?: () => void;
	// 板の「問題を飛ばす」
	onSkip?: (to: number) => void;
};

// 問題をリセットする（自由モードだけ）の確認の状態と、押したときの動き
export type ResetControl = {
	confirming: boolean;
	// 見出しの行の「問題をリセットする」
	onOpen?: () => void;
	// 確認の「問題をリセットする」
	onConfirm?: () => void;
	// 確認の「このまま続ける」
	onClose?: () => void;
};

type Props = {
	mode: StudentMode;
	// 名前の札に出す名前。自由モードは名前がないのでnull
	name: string | null;
	// 名前の札の代わりに、入口へもどる「＜」を出すか（自由モードで、デスクトップアプリでないとき）
	backToStart: boolean;
	clearedCount: number;
	mazes: readonly HomeMaze[];
	// 開いたときに読み込めなかった（名前もクリア数もないので、画面ごと「つながらない」に差し替える）
	loadFailed: boolean;
	onRetry?: () => void;
	skip: SkipControl;
	// 問題をリセットするを出すとき（自由モードで、1問以上クリアしているとき）だけ渡す
	reset: ResetControl | null;
};

// 自分の迷路の場所の状態。作れない・まだ一つもない（全部クリアした直後）・ある
type MazesState = "locked" | "empty" | "filled";

function mazesStateOf(clearedCount: number, mazes: readonly HomeMaze[]): MazesState {
	if (!canCreateMaze(clearedCount)) return "locked";
	return mazes.length === 0 ? "empty" : "filled";
}

// ルビ付きの名前を、カーソルを当てたときに出すふつうの文にする（読みは付けない）
function plainText(value: RubyTextValue): string {
	return value.map(({ text }) => text).join("");
}

export function HomeView({
	mode,
	name,
	backToStart,
	clearedCount,
	mazes,
	loadFailed,
	onRetry,
	skip,
	reset,
}: Props) {
	const allCleared = clearedCount >= TUTORIALS.length;
	const mazesState = mazesStateOf(clearedCount, mazes);
	const paths = pathsOf(mode);
	// 全部クリアしていれば飛ばす先がないので、問題を飛ばすのボタンを出さず、板も札も出さない
	const skipStep: SkipStep = allCleared ? "closed" : skip.step;

	if (loadFailed) {
		return (
			<main className={`${themeStyles.root} ${classes.screen}`} lang="ja">
				<Offline onRetry={onRetry} />
			</main>
		);
	}

	return (
		<main
			className={`${themeStyles.root} ${classes.screen}`}
			// 問題と自分の迷路の棚は横に送るので、縦の割合で伸び縮みさせ、4:3の画面でも下の端まで使う
			data-fit="height"
		>
			{name !== null ? (
				<NameTag name={name} />
			) : (
				backToStart && <BackLink to="/start" label="最初の画面にもどる" />
			)}

			<section className={classes.section}>
				<div className={classes.sectionHead}>
					<h2 className={`${classes.sectionTitle} ${themeStyles.display}`}>
						<ruby>
							問題<rt>もんだい</rt>
						</ruby>
					</h2>
					<div className={classes.headActions}>
						{!allCleared && <SkipButton onClick={skip.onOpen} />}
						{reset !== null && <ResetButton onClick={reset.onOpen} />}
					</div>
				</div>
				<div className={`${classes.shelf} ${themeStyles.pixel}`}>
					{TUTORIALS.map((tutorial) => {
						const state = tutorialCardState(tutorial.no, clearedCount);
						return (
							<ShelfCard
								key={tutorial.no}
								kind="tutorial"
								state={state}
								link={paths.tutorial(tutorial.no)}
								title={`Lv.${tutorial.no} ${plainText(tutorial.name)}`}
								thumb={
									/*
									 * 問題の番号を「Lv.」（レベル）として見せる。授業で児童が、番号を難しさの段階と受け取っていたため
									 * 「Lv.」は番号より小さくし、番号とベースラインをそろえて、まとまりをサムネイルの真ん中に置く
									 */
									<span className={classes.level} data-digit={tutorial.no}>
										<span className={`${classes.levelLabel} ${themeStyles.display}`}>Lv.</span>
										<DisplayNumber
											value={tutorial.no}
											size={64}
											className={classes.tutorialNumber}
										/>
									</span>
								}
								mark={
									state === "cleared" ? (
										<Icon name="star" size={27} />
									) : state === "next" ? (
										<Icon name="play" size={27} />
									) : (
										<Icon name="lock" size={27} />
									)
								}
							>
								<RubyText value={tutorial.name} />
							</ShelfCard>
						);
					})}
				</div>
			</section>

			<section className={classes.section}>
				<div className={classes.sectionHead}>
					<div className={classes.headGroup}>
						<h2 className={`${classes.sectionTitle} ${themeStyles.display}`}>
							<ruby>
								自分<rt>じぶん</rt>
							</ruby>
							の
							<ruby>
								迷路<rt>めいろ</rt>
							</ruby>
						</h2>
						<MazesNote state={mazesState} />
					</div>
				</div>
				<div className={`${classes.shelf} ${themeStyles.pixel}`}>
					<ShelfCard
						kind="create"
						state={mazesState === "locked" ? "locked" : mazesState === "empty" ? "next" : "ready"}
						link={paths.mazeNew()}
						title="新しい迷路を作る"
						// アイコンの形の高さを、問題の番号の字の高さ（約47px）にそろえる
						thumb={<Icon name="plus" size={54} />}
						mark={mazesState === "locked" ? <Icon name="lock" size={27} /> : null}
					>
						<ruby>
							新<rt>あたら</rt>
						</ruby>
						しい
						<ruby>
							迷路<rt>めいろ</rt>
						</ruby>
						を
						<ruby>
							作<rt>つく</rt>
						</ruby>
						る
					</ShelfCard>
					<ShelfCard
						kind="import"
						state={mazesState === "locked" ? "locked" : "ready"}
						link={paths.mazeImport()}
						title="QRコードで迷路をもらう"
						thumb={<Icon name="qr" size={54} />}
						mark={mazesState === "locked" ? <Icon name="lock" size={27} /> : null}
					>
						QRコードで
						<ruby>
							迷路<rt>めいろ</rt>
						</ruby>
						をもらう
					</ShelfCard>
					{mazes.map((maze) => (
						<ShelfCard
							key={maze.mazeId}
							kind="maze"
							state="ready"
							link={paths.maze(maze.mazeId)}
							// 児童が入れた名前は、テキストとして描く
							title={maze.name}
							thumb={
								<span className={`${themeStyles.mapFrame} ${classes.thumbFrame}`}>
									<MazeMap
										maze={maze.data}
										layer={startLayer(maze.data)}
										className={classes.thumbMap}
									/>
								</span>
							}
							mark={null}
						>
							{maze.name}
						</ShelfCard>
					))}
				</div>
			</section>

			{skipStep === "ask" && <SkipAsk onConfirmed={skip.onConfirmed} onCancel={skip.onClose} />}
			{skipStep === "choose" && (
				<SkipChoose
					clearedCount={clearedCount}
					initialTo={skip.initialTo ?? null}
					pending={skip.pending}
					onClose={skip.onClose}
					onSelect={skip.onSelect}
					onSkip={skip.onSkip}
				/>
			)}
			{reset?.confirming === true && (
				<ResetConfirm onConfirm={reset.onConfirm} onClose={reset.onClose} />
			)}
			{/* 送れなかったときは、ほかの画面と同じく、画面の下の真ん中に札を出す（板より上に重ねる） */}
			<NoticeDock>
				{skipStep === "choose" && skip.failed && (
					<Notice>
						インターネットにつながっていません。「
						<ruby>
							問題<rt>もんだい</rt>
						</ruby>
						を
						<ruby>
							飛<rt>と</rt>
						</ruby>
						ばす」をもう
						<ruby>
							一度<rt>いちど</rt>
						</ruby>
						おしてね
					</Notice>
				)}
			</NoticeDock>
		</main>
	);
}

// 名前の札。児童が入れた名前は、テキストとして描く
function NameTag({ name }: { name: string }) {
	return <div className={`${classes.nameTag} ${themeStyles.pixel}`}>{name}</div>;
}

function SkipButton({ onClick }: { onClick?: () => void }) {
	return (
		<Button onClick={onClick} start={<Icon name="skip" size={27} />}>
			<ruby>
				問題<rt>もんだい</rt>
			</ruby>
			を
			<ruby>
				飛<rt>と</rt>
			</ruby>
			ばす
		</Button>
	);
}

// 問題をリセットする（自由モードだけ）。問題を飛ばすと同じ副ボタン
function ResetButton({ onClick }: { onClick?: () => void }) {
	return (
		<Button onClick={onClick} start={<Icon name="reset" size={27} />}>
			<ResetLabel />
		</Button>
	);
}

function ResetLabel() {
	return (
		<>
			<ruby>
				問題<rt>もんだい</rt>
			</ruby>
			をリセットする
		</>
	);
}

/*
 * 問題をリセットする前の確認。クリアした記録を元にもどせないので、迷路を消す確認と同じく、赤い縁と、頭の上に「！」を出したロボットにする
 * 安全な側（このまま続ける）を右の主ボタンにする
 */
function ResetConfirm({ onConfirm, onClose }: { onConfirm?: () => void; onClose?: () => void }) {
	return (
		<Confirm
			label="問題をリセットする確認"
			tone="danger"
			robot="caution"
			message={
				<>
					<ruby>
						問題<rt>もんだい</rt>
					</ruby>
					をリセットすると、1
					<ruby>
						問目<rt>もんめ</rt>
					</ruby>
					からやり
					<ruby>
						直<rt>なお</rt>
					</ruby>
					しになるよ。
					<ruby>
						自分<rt>じぶん</rt>
					</ruby>
					の
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					は
					<ruby>
						消<rt>き</rt>
					</ruby>
					えないよ
				</>
			}
			actionLabel={<ResetLabel />}
			onAction={onConfirm}
			safeLabel={
				<>
					このまま
					<ruby>
						続<rt>つづ</rt>
					</ruby>
					ける
				</>
			}
			onSafe={onClose}
		/>
	);
}

/*
 * 問題を飛ばす 1: 先生に確認したかを聞く。飛ばした問題は元に戻せないので、注意の黄色の縁にする
 * 印は、頭の上に「？」を出したロボット（先生に確認したかをたずねる）
 * 安全な側（まだ確認していない）を右の主ボタンにし、閉じるだけにする
 */
function SkipAsk({ onConfirmed, onCancel }: { onConfirmed?: () => void; onCancel?: () => void }) {
	return (
		<Confirm
			label="問題を飛ばす確認"
			tone="caution"
			robot="ask"
			message={
				<>
					<ruby>
						問題<rt>もんだい</rt>
					</ruby>
					を
					<ruby>
						飛<rt>と</rt>
					</ruby>
					ばしてよいか、
					<ruby>
						先生<rt>せんせい</rt>
					</ruby>
					に
					<ruby>
						確認<rt>かくにん</rt>
					</ruby>
					してね
				</>
			}
			actionLabel={
				<>
					<ruby>
						先生<rt>せんせい</rt>
					</ruby>
					に
					<ruby>
						確認<rt>かくにん</rt>
					</ruby>
					した
				</>
			}
			onAction={onConfirmed}
			safeLabel={
				<>
					まだ
					<ruby>
						確認<rt>かくにん</rt>
					</ruby>
					していない
				</>
			}
			onSafe={onCancel}
		/>
	);
}

/*
 * 問題を飛ばす 2: どの問題から始めるかを選ぶ。今の問題より後の問題と「全部の問題を飛ばす」を並べる
 * 問題は2列に並べ、「全部の問題を飛ばす」は最後の行に2列分の幅で置く
 * - 1列だと、一つもクリアしていないとき（7つ並ぶ）に板が画面の高さいっぱいになり、送れなかったときの札が板のボタンに重なる
 * 選んでいるものは青の塗りつぶし。何も選んでいない間は「問題を飛ばす」を押せない
 */
function SkipChoose({
	clearedCount,
	initialTo,
	pending,
	onClose,
	onSelect,
	onSkip,
}: {
	clearedCount: number;
	initialTo: number | null;
	pending: boolean;
	onClose?: () => void;
	onSelect?: () => void;
	onSkip?: (to: number) => void;
}) {
	const [to, setTo] = useState<number | null>(initialTo);
	return (
		<Sheet label="始める問題を選ぶ" wide>
			<p className={sheetStyles.sheetMessage}>
				どの
				<ruby>
					問題<rt>もんだい</rt>
				</ruby>
				から
				<ruby>
					始<rt>はじ</rt>
				</ruby>
				める？
			</p>
			<div className={classes.skipTargets} role="group" aria-label="始める問題">
				{skipTargets(clearedCount).map((target) => (
					<button
						key={target}
						type="button"
						className={`${classes.skipTarget} ${themeStyles.framed}`}
						data-selected={target === to || undefined}
						data-all={target === ALL_SKIPPED || undefined}
						aria-pressed={target === to}
						onClick={() => {
							setTo(target);
							onSelect?.();
						}}
					>
						<SkipTargetLabel to={target} />
					</button>
				))}
			</div>
			<div className={sheetStyles.sheetButtons}>
				<Button onClick={onClose}>
					<ruby>
						閉<rt>と</rt>
					</ruby>
					じる
				</Button>
				<Button
					tone="instruct"
					primary
					disabled={to === null || pending}
					onClick={() => {
						if (to !== null) onSkip?.(to);
					}}
				>
					<ruby>
						問題<rt>もんだい</rt>
					</ruby>
					を
					<ruby>
						飛<rt>と</rt>
					</ruby>
					ばす
				</Button>
			</div>
		</Sheet>
	);
}

// 始める問題は「Lv.」と番号と名前、全部飛ばすは文で示す
function SkipTargetLabel({ to }: { to: number }) {
	if (to === ALL_SKIPPED) {
		return (
			<span>
				<ruby>
					全部<rt>ぜんぶ</rt>
				</ruby>
				の
				<ruby>
					問題<rt>もんだい</rt>
				</ruby>
				を
				<ruby>
					飛<rt>と</rt>
				</ruby>
				ばす
			</span>
		);
	}
	const tutorial = TUTORIALS[to - 1];
	if (tutorial === undefined) throw new Error(`チュートリアル${to}がない`);
	return (
		<>
			<span className={`${classes.skipLevel} ${themeStyles.display}`}>Lv.{tutorial.no}</span>
			<span>
				<RubyText value={tutorial.name} />
			</span>
		</>
	);
}

// 自分の迷路の見出しの横の補足（作れない間・まだ一つもない間）
function MazesNote({ state }: { state: MazesState }) {
	if (state === "locked") {
		return (
			<p className={classes.note}>
				<Icon name="lock" size={24} />
				<span>
					<ruby>
						問題<rt>もんだい</rt>
					</ruby>
					を
					<ruby>
						全部<rt>ぜんぶ</rt>
					</ruby>
					クリアすると
					<ruby>
						作<rt>つく</rt>
					</ruby>
					れるよ
				</span>
			</p>
		);
	}
	if (state === "empty") {
		return (
			<p className={classes.note} data-tone="go">
				<span>
					まだ
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					がないよ。
					<ruby>
						作<rt>つく</rt>
					</ruby>
					ってみよう
				</span>
			</p>
		);
	}
	return null;
}

type ShelfCardProps = {
	kind: "tutorial" | "maze" | "create" | "import";
	// 押したときに移る先（まだ使えない間は押せない）
	link: LinkOptions;
	// ready: ふつう、next: 次に押すもの（緑・ゆっくり拡大縮小）、cleared: クリア済み、locked: まだ使えない
	state: "ready" | "next" | "cleared" | "locked";
	// カーソルを当てたときに出す、名前の全部
	title: string;
	thumb: ReactNode;
	mark: ReactNode;
	children: ReactNode;
};

/*
 * 棚のカード。どの種類も同じ大きさ・同じ作りにする
 * 上にサムネイル（真ん中に番号・地図・アイコン）、その右上に状態の印、下に名前
 */
function ShelfCard({ kind, state, link, title, thumb, mark, children }: ShelfCardProps) {
	const names = `${classes.card} ${themeStyles.framed} ${state === "next" ? themeStyles.next : ""}`;
	const body = (
		<>
			<span className={`${classes.thumb} ${themeStyles.pixel}`}>
				{thumb}
				{mark !== null && <span className={classes.mark}>{mark}</span>}
			</span>
			<span className={classes.name}>{children}</span>
		</>
	);
	// まだ使えない間は、押せないボタンにする（リンクにすると押せてしまう）
	const card =
		state === "locked" ? (
			<button
				type="button"
				className={names}
				data-kind={kind}
				data-state={state}
				disabled
				title={title}
			>
				{body}
			</button>
		) : (
			<Link {...link} className={names} data-kind={kind} data-state={state} title={title}>
				{body}
			</Link>
		);
	// 主に押すもの一つにだけ、重ねを付ける
	if (state !== "next") return card;
	return <span className={`${classes.cardSlot} ${themeStyles.layers}`}>{card}</span>;
}
