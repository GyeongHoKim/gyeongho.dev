/** "MM.DD" in UTC, so a front matter date never shifts by a day. */
export function monthDay(date: Date): string {
	const month = String(date.getUTCMonth() + 1).padStart(2, "0");
	const day = String(date.getUTCDate()).padStart(2, "0");
	return `${month}.${day}`;
}

export function fullDate(date: Date): string {
	return `${date.getUTCFullYear()}.${monthDay(date)}`;
}

export function truncate(text: string, maxLength: number): string {
	return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}
