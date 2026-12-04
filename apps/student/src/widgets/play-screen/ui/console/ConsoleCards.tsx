/*
 * 操作盤のカードの並び
 * 並べ方・番号・字下げ・差し込み位置は、今のカードの並び（programRows）のまま使い、見た目だけを操作盤に変える
 */
import type { CardType, Command, Program } from "@kasane/core";
import { useEffect, useMemo, useRef } from "react";

import { CardName, cardNumbers, pathKey, programRows } from "../../../../features/edit-program";
import type { Cursor, ProgramRow } from "../../../../features/edit-program";
import { DisplayNumber } from "../../../../shared/ui/display-number";
import { Icon } from "../../../../shared/ui/icon";
import type { PixelIconName } from "../../../../shared/ui/icon";
import { themeStyles } from "../../../../shared/ui/theme";

import classes from "./ConsoleCards.module.css";

// 命令のアイコン（ピクセル絵）。手に持つカードにも同じ印を刷る想定
const CARD_PIXEL_ICONS: Readonly<Record<CardType, PixelIconName>> = {
	forward: "arrowUp",
	right: "turnRight",
	left: "turnLeft",
	fill: "fill",
	repeat: "repeat",
	end: "repeat",
};

// 動かしているカード。failedは、そのカードでぶつかった・落ちたときに真
export type CurrentCard = { path: number[]; failed: boolean };

type Props = {
	program: Program;
	cursor: Cursor;
	collapsed: ReadonlySet<Command>;
	current: CurrentCard | null;
	// 読み取って、いま並びに入ったカード（差し込み位置に飛び込む動きを付ける）
	arrived: Command | null;
	editable: boolean;
	onCursor: (cursor: Cursor) => void;
	onToggle: (path: number[]) => void;
	// そのカードを消す（ごみ箱）
	onRemove?: (path: number[]) => void;
	// くりかえす回数を変える板を開く
	onTimes?: (path: number[]) => void;
};

function samePath(a: readonly number[] | null, b: readonly number[] | null): boolean {
	if (a === null || b === null) return a === b;
	return a.length === b.length && a.every((index, level) => b[level] === index);
}

function rowKey(row: ProgramRow): string {
	if (row.kind === "head") return "head";
	return `${row.kind}-${row.path.join(".")}`;
}

// 差し込み口の深さ。開いているくりかえしのカードの下は、その中なので一段深い
function slotDepth(row: ProgramRow): number {
	return row.kind === "card" && row.open ? row.depth + 1 : row.depth;
}

export function ConsoleCards({
	program,
	cursor,
	collapsed,
	current,
	arrived,
	editable,
	onCursor,
	onToggle,
	onRemove,
	onTimes,
}: Props) {
	const currentPath = current?.path ?? null;
	const rows = useMemo(
		() => programRows(program, { collapsed, cursor, current: currentPath }),
		[program, collapsed, cursor, currentPath],
	);
	// 番号は、机に並べたカードの順に、「くりかえし終わり」も1枚として数える（カードの枚数の上限と同じ数え方）
	const numbers = useMemo(() => cardNumbers(program), [program]);

	// 差し込み口か、今のカード・止まったカードが見えるように、受け皿を送る
	const list = useRef<HTMLDivElement>(null);
	const focusKey = editable ? `cursor-${cursor.join(".")}` : `current-${currentPath?.join(".")}`;
	useEffect(() => {
		list.current
			?.querySelector('[data-focus="true"]')
			?.scrollIntoView({ block: "nearest", behavior: "smooth" });
	}, [focusKey]);

	return (
		<div ref={list} className={classes.list}>
			{rows.map((row) => (
				<div key={rowKey(row)}>
					{row.kind === "card" && (
						<div className={classes.row}>
							<Rails depth={row.depth} />
							<CardBody
								row={row}
								number={numbers.card.get(pathKey(row.path)) ?? row.number}
								highlight={
									current !== null && samePath(current.path, row.path)
										? current.failed
											? "failed"
											: "current"
										: "none"
								}
								arrived={row.command === arrived}
								editable={editable}
								onCursor={onCursor}
								onToggle={onToggle}
								onRemove={onRemove}
								onTimes={onTimes}
							/>
						</div>
					)}
					{row.kind === "end" && (
						<div className={classes.row}>
							<Rails depth={row.depth} />
							<div className={classes.card} data-type="end">
								<button
									type="button"
									className={classes.body}
									onClick={() => onCursor(row.cursor)}
									disabled={!editable}
								>
									<span className={classes.line}>
										<span className={classes.number}>{numbers.end.get(pathKey(row.path))}</span>
										<span className={`${classes.badge} ${themeStyles.pixel}`}>
											<Icon name="repeat" size={18} />
										</span>
										<CardName type="end" />
									</span>
								</button>
							</div>
						</div>
					)}
					{editable && samePath(row.cursor, cursor) && (
						<div
							className={classes.row}
							style={{ marginTop: row.kind === "head" ? 0 : 10 }}
							data-focus="true"
						>
							<Rails depth={slotDepth(row)} />
							<div className={classes.slot}>
								<Icon name="chevronRight" size={27} />
								<span>
									ここに
									<ruby>
										入<rt>はい</rt>
									</ruby>
									る
								</span>
							</div>
						</div>
					)}
				</div>
			))}
		</div>
	);
}

function Rails({ depth }: { depth: number }) {
	return Array.from({ length: depth }, (_, level) => (
		// レールは並びが変わらないので、深さをkeyにする
		<span key={level} className={classes.rail} aria-hidden />
	));
}

type CardBodyProps = {
	row: Extract<ProgramRow, { kind: "card" }>;
	// 並べたカードの番号（くりかえし終わりも数える）
	number: number;
	highlight: "none" | "current" | "failed";
	arrived: boolean;
	editable: boolean;
	onCursor: (cursor: Cursor) => void;
	onToggle: (path: number[]) => void;
	onRemove?: (path: number[]) => void;
	onTimes?: (path: number[]) => void;
};

function CardBody({
	row,
	number,
	highlight,
	arrived,
	editable,
	onCursor,
	onToggle,
	onRemove,
	onTimes,
}: CardBodyProps) {
	const { command, open, path } = row;

	return (
		<div
			className={`${classes.card} ${themeStyles.framed}`}
			data-type={command.type}
			data-highlight={highlight}
			data-focus={highlight !== "none"}
			data-arrived={arrived}
		>
			<button
				type="button"
				className={classes.body}
				onClick={() => onCursor(row.cursor)}
				disabled={!editable}
				aria-label={`${number}まい目のカードの後ろに入れる`}
			>
				{/* 番号・札・名前を一つの行にして、番号と名前のベースラインをそろえる */}
				<span className={classes.line}>
					<span className={classes.number}>{number}</span>
					<span className={`${classes.badge} ${themeStyles.pixel}`}>
						<Icon name={CARD_PIXEL_ICONS[command.type]} size={18} />
					</span>
					<CardName type={command.type} />
					{highlight === "current" && <Icon name="play" size={27} className={classes.mark} />}
					{highlight === "failed" && <Icon name="cross" size={27} className={classes.mark} />}
				</span>
			</button>
			{command.type === "repeat" && (
				<>
					<button
						type="button"
						className={`${classes.times} ${themeStyles.framed}`}
						onClick={() => onTimes?.(path)}
						disabled={!editable}
						aria-label={`くりかえす回数（${command.times}回）を変える`}
					>
						<span className={classes.timesInner}>
							<DisplayNumber value={command.times} size={30} className={classes.timesCount} />
							<ruby>
								回<rt>かい</rt>
							</ruby>
						</span>
					</button>
					<button
						type="button"
						className={`${classes.tool} ${themeStyles.pixel}`}
						onClick={() => onToggle(path)}
						disabled={!editable}
						aria-expanded={open}
						aria-label={open ? "くりかえしの中を閉じる" : "くりかえしの中を開く"}
					>
						{open ? <Icon name="chevronDown" size={27} /> : <Icon name="chevronRight" size={27} />}
					</button>
				</>
			)}
			<button
				type="button"
				className={`${classes.tool} ${themeStyles.pixel}`}
				onClick={() => onRemove?.(path)}
				disabled={!editable}
				aria-label={`${number}まい目のカードを消す`}
			>
				<Icon name="trash" size={27} />
			</button>
		</div>
	);
}
