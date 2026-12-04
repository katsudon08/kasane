/*
 * 開いたときに読み込めなかったときの表示（めいろをつくる／作り変える・プレイで使う）
 * この2つの画面は、まだ「試験場」の見た目に置き換えていない。置き換えたら、この部品は消す
 */
import { Container } from "@mantine/core";

import { OfflineNotice } from "../../../shared/ui/failure-message";

export function Offline({ onRetry }: { onRetry: () => void }) {
	return (
		<Container size="lg" py="xl">
			<OfflineNotice onRetry={onRetry} />
		</Container>
	);
}
