/*
 * 入口のヒーローエリアの絵（UI設計の先行作業の試作）
 * 構図は、星のカービィポータルのトップ（カービィのエアライダー）を見本にする
 * - 主役のロボットを右の手前に、画面からはみ出すほど大きく置く（見本の、手前に迫る主役に当たる）
 *   授業がおわりましたと同じドット絵（PixelRobotの斜めの形）。左前（ロゴの側）を向く
 * - 背景は描かない。地は壁の色の一色（KASANEらしさを入れる画面ではドット）のまま
 *   遠近をつけた迷路の床と空の帯を描いたが、AIスロップのように見えると言われてやめた
 * - 命令のカードも描かない（ロボットの左の宙に並べたが、要らないと言われてやめた）
 * - ロボットは一台だけ（何台も置くと、アプリにない「ほかのロボット」に見える）。絵は回さない（回すと輪郭がぎざぎざになった）
 * - 動き: ロボットがドット絵の1マス分だけ上下に弾む（動いている様子）
 * 絵は16:9の箱に描き、画面を覆う大きさにする（4:3では左右を少し切り落とす）。位置と大きさはStartLab.module.css
 */
import { PixelRobot } from "../../../../shared/ui/lab";

import classes from "./StartLab.module.css";

export function DashScene() {
	return (
		<div className={classes.dash} aria-hidden>
			<span className={classes.runner}>
				<span className={classes.robot}>
					{/* 大きさはCSSで絵の箱に合わせる（cellは描いたときの既定の大きさ） */}
					<PixelRobot cell={10} pose="oblique" />
				</span>
			</span>
		</div>
	);
}
