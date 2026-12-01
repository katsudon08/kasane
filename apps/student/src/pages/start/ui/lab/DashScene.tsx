/*
 * 入口のヒーローエリアの絵（UI設計の先行作業の試作）
 * 構図は、星のカービィポータルのトップ（カービィのエアライダー）を見本にする
 * - 主役のロボットを右の手前に、画面からはみ出すほど大きく置く（見本の、手前に迫る主役に当たる）
 *   授業がおわりましたと同じドット絵（PixelRobotの斜めの形）。左前（ロゴと命令のカードの側）を向く
 * - 背景は描かない。地は壁の色の一色（KASANEらしさを入れる画面ではドット）のまま
 *   遠近をつけた迷路の床と空の帯を描いたが、AIスロップのように見えると言われてやめた
 * - ロボットの左の宙に、読み取る命令のカードが、遠いものほど小さく並ぶ（見本の、中ほどを走る小さな乗り物に当たる）
 *   カードはまっすぐ立てる
 * - ロボットは一台だけ（何台も置くと、アプリにない「ほかのロボット」に見える）。絵は回さない（回すと輪郭がぎざぎざになった）
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾む（動いている様子）
 * 絵は16:9の箱に描き、画面を覆う大きさにする（4:3では左右を少し切り落とす）。位置と大きさはStartLab.module.css
 */
import type { CSSProperties } from "react";

import { PixelIcon, PixelRobot, labStyles } from "../../../../shared/ui/lab";
import type { PixelIconName } from "../../../../shared/ui/lab";

import classes from "./StartLab.module.css";

/*
 * 宙に並ぶカード（絵の箱の幅に対する%。x はロボットの左の端から、y は箱の上から。位置は左上）
 * ロボットに近い（次に読み取る）物から順に、左の遠くへ小さくなっていく
 */
const CARDS: readonly { card: PixelIconName; x: number; y: number; size: number }[] = [
	{ card: "arrowUp", x: -0.7, y: 22.5, size: 6.2 },
	{ card: "arrowUp", x: -6.6, y: 22.2, size: 4.3 },
	{ card: "arrowUp", x: -10.8, y: 22.1, size: 3.1 },
	{ card: "repeat", x: -13.8, y: 22.2, size: 2.4 },
];

export function DashScene() {
	return (
		<div className={classes.dash} aria-hidden>
			{CARDS.map(({ card, x, y, size }) => (
				<span
					key={`${x}-${y}`}
					className={`${classes.card} ${labStyles.framed}`}
					style={{ "--x": x, "--y": y, "--size": size } as CSSProperties}
				>
					<PixelIcon name={card} size={27} />
				</span>
			))}
			<span className={classes.runner}>
				<span className={classes.robot}>
					{/* 大きさはCSSで絵の箱に合わせる（cellは描いたときの既定の大きさ） */}
					<PixelRobot cell={10} pose="oblique" />
				</span>
			</span>
		</div>
	);
}
