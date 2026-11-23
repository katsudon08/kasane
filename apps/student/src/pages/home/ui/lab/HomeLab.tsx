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
 */
import type { Maze, RubyText as RubyTextValue } from "@kasane/core";
import { TUTORIALS, canCreateMaze } from "@kasane/core";
import { Play, Plus, QrCode, SkipForward, Star } from "lucide-react";
import type { ReactNode } from "react";

import { MazeMap, startLayer } from "../../../../entities/maze";
import { Digits, LabButton, LockIcon, labStyles } from "../../../../shared/ui/lab";
import { RubyText } from "../../../../shared/ui/ruby-text";
import { tutorialCardState } from "../../lib/tutorial-card-state";

import classes from "./HomeLab.module.css";

export type LabMaze = { mazeId: string; name: string; data: Maze };

type Props = {
	name: string;
	clearedCount: number;
	mazes: readonly LabMaze[];
};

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

export function HomeLab({ name, clearedCount, mazes }: Props) {
	const allCleared = clearedCount >= TUTORIALS.length;
	const mazesState = mazesStateOf(clearedCount, mazes);

	return (
		<main className={`${labStyles.root} ${classes.screen}`}>
			<NameTag name={name} />

			<section className={classes.section}>
				<div className={classes.sectionHead}>
					<h2 className={classes.sectionTitle}>
						<ruby>
							問題<rt>もんだい</rt>
						</ruby>
					</h2>
					{!allCleared && <SkipButton />}
				</div>
				<div className={classes.shelf}>
					{TUTORIALS.map((tutorial) => {
						const state = tutorialCardState(tutorial.no, clearedCount);
						return (
							<ShelfCard
								key={tutorial.no}
								kind="tutorial"
								state={state}
								title={`${tutorial.no}. ${plainText(tutorial.name)}`}
								thumb={<Digits value={tutorial.no} className={classes.tutorialNumber} />}
								mark={
									state === "cleared" ? (
										<Star aria-hidden size={28} fill="currentColor" />
									) : state === "next" ? (
										<Play aria-hidden size={28} fill="currentColor" />
									) : (
										<LockIcon size={28} />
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
						<h2 className={classes.sectionTitle}>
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
				<div className={classes.shelf}>
					<ShelfCard
						kind="create"
						state={mazesState === "locked" ? "locked" : mazesState === "empty" ? "next" : "ready"}
						title="新しい迷路を作る"
						// アイコンの形の高さを、問題の番号の字の高さ（約47px）にそろえる
						thumb={<Plus aria-hidden size={76} strokeWidth={2.25} />}
						mark={mazesState === "locked" ? <LockIcon size={28} /> : null}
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
						thumb={<QrCode aria-hidden size={58} strokeWidth={1.9} />}
						mark={mazesState === "locked" ? <LockIcon size={28} /> : null}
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
								<MazeMap
									maze={maze.data}
									layer={startLayer(maze.data)}
									className={classes.thumbMap}
								/>
							}
							mark={null}
						>
							{maze.name}
						</ShelfCard>
					))}
				</div>
			</section>
		</main>
	);
}

// 名前の札。頭文字の丸と名前。児童が入れた名前は、テキストとして描く
function NameTag({ name }: { name: string }) {
	return (
		<div className={classes.nameTag}>
			<span className={classes.initial} aria-hidden>
				{name.slice(0, 1)}
			</span>
			<span>{name}</span>
		</div>
	);
}

function SkipButton() {
	return (
		<LabButton start={<SkipForward aria-hidden size={26} />}>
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

// 自分の迷路の見出しの横の補足（作れない間・まだ一つもない間）
function MazesNote({ state }: { state: MazesState }) {
	if (state === "locked") {
		return (
			<p className={classes.note}>
				<LockIcon size={24} />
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
	return (
		<button
			type="button"
			className={`${classes.card} ${state === "next" ? labStyles.next : ""}`}
			data-kind={kind}
			data-state={state}
			disabled={state === "locked"}
			title={title}
		>
			<span className={classes.thumb}>
				{thumb}
				{mark !== null && <span className={classes.mark}>{mark}</span>}
			</span>
			<span className={classes.name}>{children}</span>
		</button>
	);
}
