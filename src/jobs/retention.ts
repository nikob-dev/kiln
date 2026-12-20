// Backup objects are named <prefix>YYYY-MM-DD.dump plus a matching .counts.json.
const BACKUP_KEY = /(\d{4}-\d{2}-\d{2})\.(dump|counts\.json)$/;
const DAY_MS = 24 * 60 * 60 * 1000;

export function backupDate(key: string): string | null {
	return BACKUP_KEY.exec(key)?.[1] ?? null;
}

export function latestBackupDate(keys: string[]): string | null {
	const dates = keys.map(backupDate).filter((date) => date !== null);
	return dates.sort().at(-1) ?? null;
}

// Keys older than keepDays. The newest backup is never selected, so a job that stops
// running for months can't age out the last good copy.
export function selectExpired(
	keys: string[],
	now: Date,
	keepDays: number,
): string[] {
	const newest = latestBackupDate(keys);
	const cutoff = new Date(now.getTime() - keepDays * DAY_MS)
		.toISOString()
		.slice(0, 10);
	return keys.filter((key) => {
		const date = backupDate(key);
		return date !== null && date !== newest && date < cutoff;
	});
}
