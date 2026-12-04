/*
 * 「ロボットの試験場」のめいろをもらう画面
 * カメラとサーバーにはつながない。失敗・カメラの映像・読み込み直す動きは外から渡す（MazeImportPageがつなぐ）
 * - 上部はほかの画面と同じ（もどる・画面の名前）。その下に何をすればよいかの文、残りの高さいっぱいにカメラ
 * - 失敗（迷路のQRではない・読みこめない・送れない・カメラが使えない）は、どの画面とも同じく、画面の下の真ん中に札で出す
 * - 開いたときに読み込めなかったら、もどるだけを残して「つながらない」に差し替える
 */
import type { ReactNode } from "react";

import { pathsOf } from "../../../shared/lib/student-mode";
import type { StudentMode } from "../../../shared/lib/student-mode";
import { BackLink } from "../../../shared/ui/back-button";
import { Camera } from "../../../shared/ui/camera";
import { Notice, NoticeDock } from "../../../shared/ui/notice";
import { Offline } from "../../../shared/ui/offline";
import { themeStyles } from "../../../shared/ui/theme";
import { Title } from "../../../shared/ui/title";
import { ImportFailureText } from "./ImportFailureText";
import type { ImportFailure } from "./ImportFailureText";

import classes from "./ImportView.module.css";

export type ImportViewFailure = ImportFailure | "cameraUnavailable" | "none";

type Props = {
	mode: StudentMode;
	failure: ImportViewFailure;
	// 開いたときに読み込めなかった
	loadFailed: boolean;
	onRetry?: () => void;
	// カメラの映像（QRを読み取る部品）。渡さないとき（Storybook）は、映像の代わりに暗い色のまま
	camera?: ReactNode;
};

export function ImportView({ mode, failure, loadFailed, onRetry, camera }: Props) {
	return (
		<div
			className={`${themeStyles.root} ${classes.screen}`}
			// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
			lang="ja"
		>
			<header className={classes.header}>
				<BackLink {...pathsOf(mode).home()} label="ホームにもどる" />
				<Title>
					<ruby>
						迷路<rt>めいろ</rt>
					</ruby>
					をもらう
				</Title>
			</header>

			{loadFailed ? (
				<Offline onRetry={onRetry} />
			) : (
				<>
					<p className={classes.instruction}>
						<ruby>
							友<rt>とも</rt>
						</ruby>
						だちの
						<ruby>
							迷路<rt>めいろ</rt>
						</ruby>
						のQRコードを
						<ruby>
							読<rt>よ</rt>
						</ruby>
						み
						<ruby>
							取<rt>と</rt>
						</ruby>
						ってね
					</p>
					<Camera>{camera}</Camera>
				</>
			)}

			{/* 失敗は、どの画面とも同じく、画面の下の真ん中に札で出す */}
			<NoticeDock>
				{!loadFailed && failure === "cameraUnavailable" && (
					<Notice>
						カメラが
						<ruby>
							使<rt>つか</rt>
						</ruby>
						えません。
						<ruby>
							先生<rt>せんせい</rt>
						</ruby>
						に
						<ruby>
							聞<rt>き</rt>
						</ruby>
						いてね
					</Notice>
				)}
				{!loadFailed && failure !== "none" && failure !== "cameraUnavailable" && (
					<Notice>
						<ImportFailureText reason={failure} />
					</Notice>
				)}
			</NoticeDock>
		</div>
	);
}
