import * as Sentry from "@sentry/tanstackstart-react";
import { S3Client } from "bun";
import postgres from "postgres";
import {
	type AppEnv,
	SENTRY_DSN,
	sentryDataCollection,
	sentryEnabled,
} from "../lib/sentry";
import { latestBackupDate, selectExpired } from "./retention";

// Weekly off-site backup, run inside the prod machine (it already holds the secrets):
//   bun /app/jobs/backup.js                    dump, upload, prune, report to Sentry
//   bun /app/jobs/backup.js --presign-latest   print 15-minute download URLs (restore test)
const PREFIX = "kiln/";
const KEEP_DAYS = 12 * 7;
const MONITOR_SLUG = "kiln-weekly-backup";
const SCHEDULE = "0 7 * * 0"; // Sundays 07:00 UTC, same as .github/workflows/backup.yml

function required(name: string): string {
	const value = process.env[name];
	if (!value) throw new Error(`${name} is not set`);
	return value;
}

function log(event: string, fields: Record<string, unknown> = {}): void {
	console.log(
		JSON.stringify({
			time: new Date().toISOString(),
			level: "info",
			event,
			...fields,
		}),
	);
}

// fly storage create sets these secrets on the app.
function openBucket(): S3Client {
	return new S3Client({
		accessKeyId: required("AWS_ACCESS_KEY_ID"),
		secretAccessKey: required("AWS_SECRET_ACCESS_KEY"),
		endpoint: required("AWS_ENDPOINT_URL_S3"),
		region: process.env.AWS_REGION ?? "auto",
		bucket: required("BUCKET_NAME"),
	});
}

async function listKeys(bucket: S3Client): Promise<string[]> {
	const keys: string[] = [];
	let continuationToken: string | undefined;
	do {
		const page = await bucket.list({ prefix: PREFIX, continuationToken });
		keys.push(...(page.contents ?? []).map((object) => object.key));
		continuationToken = page.isTruncated
			? page.nextContinuationToken
			: undefined;
	} while (continuationToken);
	return keys;
}

// Row counts per table, stored next to the dump so a restore can be checked against them.
async function tableCounts(
	databaseUrl: string,
): Promise<Record<string, number>> {
	const sql = postgres(databaseUrl, { max: 1 });
	try {
		const tables = await sql<{ name: string }[]>`
			SELECT table_name AS name
			FROM information_schema.tables
			WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
			ORDER BY table_name`;
		const counts: Record<string, number> = {};
		for (const { name } of tables) {
			const [row] = await sql<
				{ n: number }[]
			>`SELECT count(*)::int AS n FROM ${sql(name)}`;
			counts[name] = row?.n ?? 0;
		}
		return counts;
	} finally {
		await sql.end();
	}
}

async function dump(databaseUrl: string, path: string): Promise<void> {
	const proc = Bun.spawn(
		[
			"pg_dump",
			"--format=custom",
			"--no-owner",
			"--no-privileges",
			"--file",
			path,
			"--dbname",
			databaseUrl,
		],
		{ stdout: "inherit", stderr: "pipe" },
	);
	const code = await proc.exited;
	if (code !== 0) {
		throw new Error(
			`pg_dump exited ${code}: ${await new Response(proc.stderr).text()}`,
		);
	}
}

async function runBackup(): Promise<void> {
	const databaseUrl = required("DATABASE_URL");
	const bucket = openBucket();
	const date = new Date().toISOString().slice(0, 10);
	const path = `/tmp/kiln-${date}.dump`;

	const counts = await tableCounts(databaseUrl);
	await dump(databaseUrl, path);
	const bytes = Bun.file(path).size;
	await bucket.write(`${PREFIX}${date}.dump`, Bun.file(path));
	await bucket.write(`${PREFIX}${date}.counts.json`, JSON.stringify(counts));
	await Bun.file(path).delete();

	const expired = selectExpired(await listKeys(bucket), new Date(), KEEP_DAYS);
	for (const key of expired) await bucket.unlink(key);
	log("backup.done", { date, bytes, counts, deleted: expired });
}

async function presignLatest(): Promise<void> {
	const bucket = openBucket();
	const date = latestBackupDate(await listKeys(bucket));
	if (!date) throw new Error("no backups in the bucket");
	const urls = {
		date,
		dump: bucket.presign(`${PREFIX}${date}.dump`, { expiresIn: 900 }),
		counts: bucket.presign(`${PREFIX}${date}.counts.json`, { expiresIn: 900 }),
	};
	console.log(JSON.stringify(urls));
}

async function main(): Promise<void> {
	if (process.argv.includes("--presign-latest")) return presignLatest();

	const appEnv = (process.env.APP_ENV ?? "local") as AppEnv;
	Sentry.init({
		dsn: SENTRY_DSN,
		environment: appEnv,
		enabled: sentryEnabled(appEnv),
		dataCollection: sentryDataCollection,
	});
	try {
		// Check-ins create the cron monitor in Sentry and alert when a week is missed.
		await Sentry.withMonitor(MONITOR_SLUG, runBackup, {
			schedule: { type: "crontab", value: SCHEDULE },
			timezone: "UTC",
			checkinMargin: 120,
			maxRuntime: 30,
		});
	} catch (error) {
		Sentry.captureException(error);
		throw error;
	} finally {
		await Sentry.flush(5000);
	}
}

await main();
