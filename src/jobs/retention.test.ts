import { describe, expect, test } from "bun:test";
import { backupDate, latestBackupDate, selectExpired } from "./retention";

const now = new Date("2026-12-20T07:00:00Z");

describe("retention", () => {
	test("retention_backup_date_reads_the_date_from_dump_and_counts_keys", () => {
		expect(backupDate("kiln/2026-12-20.dump")).toBe("2026-12-20");
		expect(backupDate("kiln/2026-12-20.counts.json")).toBe("2026-12-20");
		expect(backupDate("kiln/notes.txt")).toBeNull();
	});

	test("retention_select_expired_keeps_the_last_12_weeks", () => {
		const keys = [
			"kiln/2026-09-20.dump", // 91 days old: expired
			"kiln/2026-09-20.counts.json",
			"kiln/2026-09-27.dump", // exactly 84 days: kept
			"kiln/2026-12-20.dump",
		];
		expect(selectExpired(keys, now, 84)).toEqual([
			"kiln/2026-09-20.dump",
			"kiln/2026-09-20.counts.json",
		]);
	});

	test("retention_select_expired_never_deletes_the_newest_backup", () => {
		const keys = ["kiln/2025-01-05.dump", "kiln/2025-01-05.counts.json"];
		expect(selectExpired(keys, now, 84)).toEqual([]);
	});

	test("retention_select_expired_ignores_unrelated_keys", () => {
		expect(
			selectExpired(["kiln/readme.txt", "kiln/2026-12-20.dump"], now, 84),
		).toEqual([]);
	});

	test("retention_latest_backup_date_is_null_for_an_empty_bucket", () => {
		expect(latestBackupDate([])).toBeNull();
	});
});
