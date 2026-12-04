/*
 * 「ロボットの試験場」のめいろをもらう画面の試作（UI設計の先行作業。仕様書の見た目とは別）
 * カメラとサーバーにはつながない。失敗は外から渡す
 * - 上部はほかの画面と同じ（もどる・画面の名前）。その下に何をすればよいかの文、残りの高さいっぱいにカメラ
 * - 失敗（迷路のQRではない・読みこめない・送れない・カメラが使えない）は、どの画面とも同じく、画面の下の真ん中に札で出す
 * - 開いたときに読み込めなかったら、もどるだけを残して「つながらない」に差し替える
 */
import {
	LabBackButton,
	LabCamera,
	LabLook,
	LabNotice,
	LabNoticeDock,
	LabOffline,
	LabTitle,
	labStyles,
} from "../../../../shared/ui/lab";
import { ImportFailureText } from "../ImportFailureText";
import type { ImportFailure } from "../ImportFailureText";

import classes from "./ImportLab.module.css";

export type ImportLabFailure = ImportFailure | "cameraUnavailable" | "none";

type Props = {
	failure: ImportLabFailure;
	// 開いたときに読み込めなかった
	loadFailed: boolean;
	signature: boolean;
};

export function ImportLab({ failure, loadFailed, signature }: Props) {
	return (
		<LabLook signature={signature}>
			<div
				className={`${labStyles.root} ${classes.screen}`}
				data-signature={signature}
				// 文節で折り返す（word-break: auto-phrase）には、日本語の文だと示す必要がある
				lang="ja"
			>
				<header className={classes.header}>
					<LabBackButton label="ホームにもどる" />
					<LabTitle>
						<ruby>
							迷路<rt>めいろ</rt>
						</ruby>
						をもらう
					</LabTitle>
				</header>

				{loadFailed ? (
					<LabOffline />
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
						<LabCamera />
					</>
				)}

				{/* 失敗は、どの画面とも同じく、画面の下の真ん中に札で出す */}
				<LabNoticeDock>
					{!loadFailed && failure === "cameraUnavailable" && (
						<LabNotice>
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
						</LabNotice>
					)}
					{!loadFailed && failure !== "none" && failure !== "cameraUnavailable" && (
						<LabNotice>
							<ImportFailureText reason={failure} />
						</LabNotice>
					)}
				</LabNoticeDock>
			</div>
		</LabLook>
	);
}
