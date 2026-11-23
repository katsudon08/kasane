/*
 * 操作盤のカードの並び（UI設計の先行作業の試作）
 * 並べ方・番号・字下げ・差し込み位置は、今のカードの並び（programRows）のまま使い、見た目だけを操作盤に変える
 */
import type { CardType, Command, Program } from "@kasane/core";
import {
	ArrowRight,
	ArrowUp,
	ChevronDown,
	ChevronRight,
	CircleX,
	CornerUpLeft,
	CornerUpRight,
	Play,
	Repeat,
	SquareArrowDown,
	Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

import { CardName, programRows } from "../../../../features/edit-program";
import type { CurrentCard, Cursor, ProgramRow } from "../../../../features/edit-program";
import { Digits } from "../../../../shared/ui/lab";

import classes from "./ConsoleCards.module.css";

// 命令のアイコン。手に持つカードにも同じ印を刷る想定
const CARD_ICONS: Readonly<Record<CardType, LucideIcon>> = {
	forward: ArrowUp,
	right: CornerUpRight,
	left: CornerUpLeft,
	fill: SquareArrowDown,
	repeat: Repeat,
	end: Repeat,
};

type Props = {
	program: Program;
	cursor: Cursor;
	collapsed: ReadonlySet<Command>;
	current: CurrentCard | null;
	editable: boolean;
	onCursor: (cursor: Cursor) => void;
	onToggle: (path: number[]) => void;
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
	editable,
	onCursor,
	onToggle,
}: Props) {
	const currentPath = current?.path ?? null;
	const rows = useMemo(
		() => programRows(program, { collapsed, cursor, current: currentPath }),
		[program, collapsed, cursor, currentPath],
	);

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
								highlight={
									current !== null && samePath(current.path, row.path)
										? current.failed
											? "failed"
											: "current"
										: "none"
								}
								editable={editable}
								onCursor={onCursor}
								onToggle={onToggle}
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
										<span className={classes.number} />
										<span className={classes.badge}>
											<Repeat aria-hidden size={20} strokeWidth={2.5} />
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
								<ArrowRight aria-hidden size={28} strokeWidth={3} />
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
	highlight: "none" | "current" | "failed";
	editable: boolean;
	onCursor: (cursor: Cursor) => void;
	onToggle: (path: number[]) => void;
};

function CardBody({ row, highlight, editable, onCursor, onToggle }: CardBodyProps) {
	const { command, number, open, path } = row;
	const Icon = CARD_ICONS[command.type];

	return (
		<div
			className={classes.card}
			data-type={command.type}
			data-highlight={highlight}
			data-focus={highlight !== "none"}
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
					<span className={classes.badge}>
						<Icon aria-hidden size={24} strokeWidth={2.75} />
					</span>
					<CardName type={command.type} />
					{highlight === "current" && (
						<Play aria-hidden size={24} className={classes.mark} fill="currentColor" />
					)}
					{highlight === "failed" && (
						<CircleX aria-hidden size={24} strokeWidth={2.5} className={classes.mark} />
					)}
				</span>
			</button>
			{command.type === "repeat" && (
				<>
					<button
						type="button"
						className={classes.times}
						disabled={!editable}
						aria-label={`くりかえす回数（${command.times}回）を変える`}
					>
						<span className={classes.timesInner}>
							<Digits value={command.times} className={classes.timesCount} />
							<ruby>
								回<rt>かい</rt>
							</ruby>
						</span>
					</button>
					<button
						type="button"
						className={classes.tool}
						onClick={() => onToggle(path)}
						disabled={!editable}
						aria-expanded={open}
						aria-label={open ? "くりかえしの中を閉じる" : "くりかえしの中を開く"}
					>
						{open ? (
							<ChevronDown aria-hidden size={32} strokeWidth={2.5} />
						) : (
							<ChevronRight aria-hidden size={32} strokeWidth={2.5} />
						)}
					</button>
				</>
			)}
			<button
				type="button"
				className={classes.tool}
				disabled={!editable}
				aria-label={`${number}まい目のカードを消す`}
			>
				<Trash2 aria-hidden size={28} />
			</button>
		</div>
	);
}
