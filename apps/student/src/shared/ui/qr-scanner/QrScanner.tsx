/*
 * QRコードを読み取るカメラの映像（授業に参加する・めいろをもらうで同じ）
 * 置いた箱いっぱいに映し（箱に合わせて映像の端を切る）、映像全体で読み取る
 * 画面を離れると外れて、カメラが止まる
 */
import { Scanner } from "@yudiel/react-qr-scanner";
import type { IDetectedBarcode, IScannerStyles } from "@yudiel/react-qr-scanner";

/*
 * 部品の既定は幅・高さとも最低640pxを求め、満たせないカメラでは映像が出ないので、望ましい大きさだけを伝える
 * 背面のカメラを使う（タブレットを先生の画面や友だちのタブレットの画面に向ける）
 */
const CONSTRAINTS: MediaTrackConstraints = {
	facingMode: "environment",
	width: { ideal: 1280 },
	height: { ideal: 720 },
};

// QRの読み取り間隔（仕様書backend.mdの「性能」のカメラ）
const SCAN_INTERVAL_MS = 300;

// 部品の既定は横幅いっぱいの正方形で、横長の画面では縦にはみ出すので、置いた箱いっぱいに広げる
const SCANNER_STYLES: IScannerStyles = {
	container: { position: "absolute", inset: 0, width: "auto", height: "auto", aspectRatio: "auto" },
};

type Props = {
	// 読み取ったQRコードの中身
	onScan: (rawValue: string) => void;
	// カメラが使えない（許可されない・カメラがないなど）
	onError: () => void;
};

export function QrScanner({ onScan, onError }: Props) {
	const handleScan = ([code]: IDetectedBarcode[]) => {
		if (code !== undefined) onScan(code.rawValue);
	};
	return (
		<Scanner
			onScan={handleScan}
			onError={onError}
			formats={["qr_code"]}
			constraints={CONSTRAINTS}
			retryDelay={SCAN_INTERVAL_MS}
			/*
			 * 部品の既定のライトのボタンは小さく、名前が英語なので出さない
			 * 狙いの枠は横幅から決まる正方形で、横長の画面では上下が切れるので出さない（読み取る場所の目安は、外側の枠に描く）
			 */
			components={{ torch: false, finder: false }}
			sound={false}
			styles={SCANNER_STYLES}
		/>
	);
}
