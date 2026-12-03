/*
 * 「ロボットの試験場」のホーム（UI設計の先行作業の試作）
 * 仕様書README.mdの「ホーム」と同じ中身（名前・問題の並び・問題を飛ばす・自分の迷路）のまま、見た目を試験場に変える
 * サーバーにはつながず、クリア数と自分の迷路は外から渡す
 * 色・数字・ボタンは、プレイ画面と共通の部品（shared/ui/lab）を使う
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
 * KASANEらしさ（signature）を入れると、次の3つを足す（今の形と見比べるため、切り替えられるようにする）
 * - ピクセルの角: 棚・カード・サムネイル・名前の札・ボタンの角を、丸ではなく2段の階段で欠く
 * - 重ね: 主に押すもの一つ（次の問題のカード、全部クリアした直後の「作る」のカード）だけに、色の層をずらして重ねる
 * - ピクセルの数字: 問題の番号を、3Dの「1F」と同じピクセルの字で描く
 */
import type { Maze, RubyText as RubyTextValue } from "@kasane/core";
import { TUTORIALS, canCreateMaze } from "@kasane/core";
import { Play, Plus, QrCode, SkipForward, Star } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { MazeMap, startLayer } from "../../../../entities/maze";
import {
	LabButton,
	LabConfirm,
	LabIcon,
	LabLook,
	LabNotice,
	LabNoticeDock,
	LabNumber,
	LabOffline,
	LabSheet,
	LockIcon,
	labStyles,
	useSignature,
} from "../../../../shared/ui/lab";
import { RubyText } from "../../../../shared/ui/ruby-text";
import { ALL_SKIPPED, skipTargets } from "../../lib/skip-targets";
import { tutorialCardState } from "../../lib/tutorial-card-state";

import classes from "./HomeLab.module.css";

export type LabMaze = { mazeId: string; name: string; data: Maze };

type Props = {
	name: string;
	clearedCount: number;
	mazes: readonly LabMaze[];
	// 開いたときに読み込めなかった（名前もクリア数もないので、画面ごと「つながらない」に差し替える）
	loadFailed: boolean;
	// 問題を飛ばすの段階（閉じている・先生に確認したかを聞く・始める問題を選ぶ・選んで送れなかった）
	initialSkip: SkipStep;
	signature: boolean;
};

export type SkipStep = "closed" | "ask" | "choose" | "chooseOffline";

// 自分の迷路の場所の状態。作れない・まだ一つもない（全部クリアした直後）・ある
type MazesState = "locked" | "empty" | "filled";

function mazesStateOf(clearedCount: number, mazes: readonly LabMaze[]): MazesState {
	if (!canCreateMaze(clearedCount)) return "locked";
	return mazes.length === 0 ? "empty" : "filled";
}

// ルビ付きの名前を、カーソルを当てたときに出すふつうの文にする（読みは付けない）
function plainText(value: RubyTextValue): string {
	return value.map(({ text }) => text).join("");
}

export function HomeLab({ name, clearedCount, mazes, loadFailed, initialSkip, signature }: Props) {
	const allCleared = clearedCount >= TUTORIALS.length;
	const mazesState = mazesStateOf(clearedCount, mazes);
	// 全部クリアしていれば飛ばす先がないので、問題を飛ばすのボタンを出さず、板も札も出さない
	const [skip, setSkip] = useState<SkipStep>(allCleared ? "closed" : initialSkip);
	const closeSkip = () => setSkip("closed");

	if (loadFailed) {
		return (
			<LabLook signature={signature}>
				<main
					className={`${labStyles.root} ${classes.screen}`}
					data-signature={signature}
					lang="ja"
				>
					<LabOffline />
				</main>
			</LabLook>
		);
	}

	return (
		<LabLook signature={signature}>
			<main
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 問題と自分の迷路の棚は横に送るので、縦の割合で伸び縮みさせ、4:3の画面でも下の端まで使う
				data-fit="height"
			>
				<NameTag name={name} />

				<section className={classes.section}>
					<div className={classes.sectionHead}>
						<h2 className={`${classes.sectionTitle} ${labStyles.display}`}>
							<ruby>
								問題<rt>もんだい</rt>
							</ruby>
						</h2>
						{!allCleared && <SkipButton onClick={() => setSkip("ask")} />}
					</div>
					<div className={`${classes.shelf} ${labStyles.pixel}`}>
						{TUTORIALS.map((tutorial) => {
							const state = tutorialCardState(tutorial.no, clearedCount);
							return (
								<ShelfCard
									key={tutorial.no}
									kind="tutorial"
									state={state}
									title={`Lv.${tutorial.no} ${plainText(tutorial.name)}`}
									thumb={
										/*
										 * 問題の番号を「Lv.」（レベル）として見せる。授業で児童が、番号を難しさの段階と受け取っていたため
										 * 「Lv.」は番号より小さくし、番号とベースラインをそろえて、まとまりをサムネイルの真ん中に置く
										 */
										<span className={classes.level} data-digit={tutorial.no}>
											<span className={`${classes.levelLabel} ${labStyles.display}`}>Lv.</span>
											<LabNumber value={tutorial.no} size={64} className={classes.tutorialNumber} />
										</span>
									}
									mark={
										state === "cleared" ? (
											<LabIcon
												name="star"
												size={27}
												fallback={<Star aria-hidden size={28} fill="currentColor" />}
											/>
										) : state === "next" ? (
											<LabIcon
												name="play"
												size={27}
												fallback={<Play aria-hidden size={28} fill="currentColor" />}
											/>
										) : (
											<LabIcon name="lock" size={27} fallback={<LockIcon size={28} />} />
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
							<h2 className={`${classes.sectionTitle} ${labStyles.display}`}>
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
					<div className={`${classes.shelf} ${labStyles.pixel}`}>
						<ShelfCard
							kind="create"
							state={mazesState === "locked" ? "locked" : mazesState === "empty" ? "next" : "ready"}
							title="新しい迷路を作る"
							// アイコンの形の高さを、問題の番号の字の高さ（約47px）にそろえる
							thumb={
								<LabIcon
									name="plus"
									size={54}
									fallback={<Plus aria-hidden size={76} strokeWidth={2.25} />}
								/>
							}
							mark={
								mazesState === "locked" ? (
									<LabIcon name="lock" size={27} fallback={<LockIcon size={28} />} />
								) : null
							}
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
							title="QRコードで迷路をもらう"
							thumb={
								<LabIcon
									name="qr"
									size={54}
									fallback={<QrCode aria-hidden size={58} strokeWidth={1.9} />}
								/>
							}
							mark={
								mazesState === "locked" ? (
									<LabIcon name="lock" size={27} fallback={<LockIcon size={28} />} />
								) : null
							}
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
								// 児童が入れた名前は、テキストとして描く
								title={maze.name}
								thumb={
									<span className={`${labStyles.mapFrame} ${classes.thumbFrame}`}>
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

				{skip === "ask" && <SkipAsk onConfirmed={() => setSkip("choose")} onCancel={closeSkip} />}
				{(skip === "choose" || skip === "chooseOffline") && (
					<SkipChoose
						clearedCount={clearedCount}
						// 送れなかった場面を見せるときは、最初の問題を選んで押した後にする
						initialTo={skip === "chooseOffline" ? (skipTargets(clearedCount)[0] ?? null) : null}
						onClose={closeSkip}
					/>
				)}
				{/* 送れなかったときは、ほかの画面と同じく、画面の下の真ん中に札を出す（板より上に重ねる） */}
				<LabNoticeDock>
					{skip === "chooseOffline" && (
						<LabNotice>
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
						</LabNotice>
					)}
				</LabNoticeDock>
			</main>
		</LabLook>
	);
}

// 名前の札。児童が入れた名前は、テキストとして描く
function NameTag({ name }: { name: string }) {
	return <div className={`${classes.nameTag} ${labStyles.pixel}`}>{name}</div>;
}

function SkipButton({ onClick }: { onClick: () => void }) {
	return (
		<LabButton
			onClick={onClick}
			start={<LabIcon name="skip" size={27} fallback={<SkipForward aria-hidden size={26} />} />}
		>
			<ruby>
				問題<rt>もんだい</rt>
			</ruby>
			を
			<ruby>
				飛<rt>と</rt>
			</ruby>
			ばす
		</LabButton>
	);
}

/*
 * 問題を飛ばす 1: 先生に確認したかを聞く。飛ばした問題は元に戻せないので、注意の黄色の縁にする
 * 印は、頭の上に「？」を出したロボット（先生に確認したかをたずねる）
 * 安全な側（まだ確認していない）を右の主ボタンにし、閉じるだけにする
 */
function SkipAsk({ onConfirmed, onCancel }: { onConfirmed: () => void; onCancel: () => void }) {
	return (
		<LabConfirm
			label="問題を飛ばす確認"
			tone="caution"
			robot="ask"
			plainIcon={<SkipForward aria-hidden size={40} />}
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
	onClose,
}: {
	clearedCount: number;
	initialTo: number | null;
	onClose: () => void;
}) {
	const [to, setTo] = useState<number | null>(initialTo);
	return (
		<LabSheet label="始める問題を選ぶ" wide>
			<p className={labStyles.sheetMessage}>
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
						className={`${classes.skipTarget} ${labStyles.framed}`}
						data-selected={target === to || undefined}
						data-all={target === ALL_SKIPPED || undefined}
						aria-pressed={target === to}
						onClick={() => setTo(target)}
					>
						<SkipTargetLabel to={target} />
					</button>
				))}
			</div>
			<div className={labStyles.sheetButtons}>
				<LabButton onClick={onClose}>
					<ruby>
						閉<rt>と</rt>
					</ruby>
					じる
				</LabButton>
				<LabButton tone="instruct" primary disabled={to === null}>
					<ruby>
						問題<rt>もんだい</rt>
					</ruby>
					を
					<ruby>
						飛<rt>と</rt>
					</ruby>
					ばす
				</LabButton>
			</div>
		</LabSheet>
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
			<span className={`${classes.skipLevel} ${labStyles.display}`}>Lv.{tutorial.no}</span>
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
				<LabIcon name="lock" size={24} fallback={<LockIcon size={24} />} />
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
function ShelfCard({ kind, state, title, thumb, mark, children }: ShelfCardProps) {
	const signature = useSignature();
	const card = (
		<button
			type="button"
			className={`${classes.card} ${labStyles.framed} ${state === "next" ? labStyles.next : ""}`}
			data-kind={kind}
			data-state={state}
			disabled={state === "locked"}
			title={title}
		>
			<span className={`${classes.thumb} ${labStyles.pixel}`}>
				{thumb}
				{mark !== null && <span className={classes.mark}>{mark}</span>}
			</span>
			<span className={classes.name}>{children}</span>
		</button>
	);
	// 主に押すもの一つにだけ、重ねを付ける（KASANEらしさを入れる画面だけ）
	if (!(signature && state === "next")) return card;
	return <span className={`${classes.cardSlot} ${labStyles.layers}`}>{card}</span>;
}
