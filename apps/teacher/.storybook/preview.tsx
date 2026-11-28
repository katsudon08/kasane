import "@mantine/core/styles.css";
// アプリと同じフォント（BIZ UDPGothic）で描く
import "../src/app/styles/fonts.css";
import { MantineProvider } from "@mantine/core";
import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
	decorators: [
		(Story) => (
			<MantineProvider>
				<Story />
			</MantineProvider>
		),
	],
};

export default preview;
