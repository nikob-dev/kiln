// Idempotent setup of everything kiln needs outside the code. Run from the Mac:
//   bun infra/bootstrap.ts
// It creates only what is missing and never prints a secret value. Steps that need a
// person (accepting Tigris's terms, pasting third-party keys) are listed at the end.
import { $ } from "bun";

const ORG = "personal";
const REPO = "nikob-dev/kiln";
const REVIEWER = "nikob-dev";
const TOKEN_EXPIRY = "8760h"; // 1 year; rotate before it runs out
const BACKUP_COMMAND = "bun /app/jobs/backup.js";

const apps = {
	"kiln-prod": {
		environment: "production",
		manual: ["DATABASE_URL", "RESEND_API_KEY"],
	},
	"kiln-staging": {
		environment: "staging",
		manual: ["DATABASE_URL", "RESEND_API_KEY"],
	},
} as const;
type AppName = keyof typeof apps;

const todo: string[] = [];
let changes = 0;

function ok(message: string): void {
	console.log(`  ok       ${message}`);
}
function changed(message: string): void {
	console.log(`  CHANGED  ${message}`);
	changes += 1;
}
function section(title: string): void {
	console.log(`\n== ${title}`);
}

function randomSecret(): string {
	return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
		"base64url",
	);
}

async function flyApps(): Promise<string[]> {
	const list = (await $`fly apps list --org ${ORG} --json`.json()) as {
		name?: string;
		Name?: string;
	}[];
	return list.map((app) => app.name ?? app.Name ?? "");
}

async function secretNames(app: string): Promise<string[]> {
	const list = (await $`fly secrets list --app ${app} --json`.json()) as {
		name?: string;
		Name?: string;
	}[];
	return list.map((secret) => secret.name ?? secret.Name ?? "");
}

// Values travel only through stdin, never argv or stdout.
async function importSecret(
	app: string,
	name: string,
	value: string,
): Promise<void> {
	await $`fly secrets import --app ${app} --stage < ${new Response(`${name}=${value}\n`)}`.quiet();
}

async function keychainHas(service: string): Promise<boolean> {
	const { exitCode } =
		await $`security find-generic-password -a ${process.env.USER} -s ${service}`
			.quiet()
			.nothrow();
	return exitCode === 0;
}

async function ensureApps(): Promise<void> {
	section("Fly apps");
	const existing = await flyApps();
	for (const app of Object.keys(apps)) {
		if (existing.includes(app)) {
			ok(app);
		} else {
			await $`fly apps create ${app} --org ${ORG}`.quiet();
			changed(`created ${app}`);
		}
	}
}

async function ensureAppSecrets(app: AppName): Promise<void> {
	section(`Secrets on ${app}`);
	const names = await secretNames(app);

	if (names.includes("BETTER_AUTH_SECRET")) {
		ok("BETTER_AUTH_SECRET");
	} else {
		await importSecret(app, "BETTER_AUTH_SECRET", randomSecret());
		changed("BETTER_AUTH_SECRET (generated)");
	}

	// The debug token lives in Fly and in the Mac Keychain, so the gate can call the
	// debug route without the value ever being shown. Missing on either side: regenerate.
	const service = `kiln-debug-token-${app}`;
	if (names.includes("DEBUG_TOKEN") && (await keychainHas(service))) {
		ok("DEBUG_TOKEN (Fly + Keychain)");
	} else {
		const token = randomSecret();
		await importSecret(app, "DEBUG_TOKEN", token);
		await $`security add-generic-password -U -a ${process.env.USER} -s ${service} -w ${token}`.quiet();
		changed("DEBUG_TOKEN (generated, copy in Keychain)");
	}

	for (const name of apps[app].manual) {
		if (names.includes(name)) ok(name);
		else todo.push(`infra/set-secret.sh ${app} ${name}`);
	}

	if (app === "kiln-prod") {
		if (names.includes("BUCKET_NAME")) ok("backup bucket attached");
		else
			todo.push(
				`fly storage create --app kiln-prod --name kiln-backups   # you accept Tigris's terms`,
			);
	}
}

async function environmentSecretExists(
	environment: string,
	name: string,
): Promise<boolean> {
	const list =
		(await $`gh secret list --repo ${REPO} --env ${environment} --json name`.json()) as {
			name: string;
		}[];
	return list.some((secret) => secret.name === name);
}

async function flyToken(args: string[]): Promise<Response> {
	const token = (
		await $`fly tokens create ${args} --expiry ${TOKEN_EXPIRY}`.quiet().text()
	).trim();
	return new Response(token);
}

// Created token goes straight from flyctl into gh through a pipe: never on screen.
async function ensureFlyToken(
	environment: string,
	create: () => Promise<Response>,
): Promise<void> {
	if (await environmentSecretExists(environment, "FLY_API_TOKEN")) {
		ok(`FLY_API_TOKEN in ${environment}`);
		return;
	}
	const token = await create();
	await $`gh secret set FLY_API_TOKEN --repo ${REPO} --env ${environment} < ${token}`.quiet();
	changed(`FLY_API_TOKEN in ${environment} (expires in 1 year)`);
}

async function ensureGitHub(): Promise<void> {
	section("GitHub environments and tokens");
	const reviewer = (await $`gh api users/${REVIEWER} --jq .id`.text()).trim();

	const environments: Record<string, object> = {
		staging: {
			deployment_branch_policy: {
				protected_branches: true,
				custom_branch_policies: false,
			},
		},
		production: {
			reviewers: [{ type: "User", id: Number(reviewer) }],
			prevent_self_review: false,
			deployment_branch_policy: {
				protected_branches: true,
				custom_branch_policies: false,
			},
		},
		backup: {
			deployment_branch_policy: {
				protected_branches: true,
				custom_branch_policies: false,
			},
		},
	};
	for (const [name, body] of Object.entries(environments)) {
		// PUT is idempotent: it creates or updates to exactly this configuration.
		await $`gh api -X PUT repos/${REPO}/environments/${name} --input -  < ${new Response(JSON.stringify(body))}`.quiet();
		ok(`environment ${name}`);
	}

	await ensureFlyToken("staging", () =>
		flyToken(["deploy", "--app", "kiln-staging"]),
	);
	await ensureFlyToken("production", () =>
		flyToken(["deploy", "--app", "kiln-prod"]),
	);
	await ensureFlyToken("backup", () =>
		flyToken([
			"machine-exec",
			"--app",
			"kiln-prod",
			"--command",
			BACKUP_COMMAND,
		]),
	);
}

async function ensureRequiredCheck(): Promise<void> {
	section("Ruleset on main");
	const rulesets = (await $`gh api repos/${REPO}/rulesets`.json()) as {
		id: number;
		name: string;
	}[];
	const protect = rulesets.find((ruleset) => ruleset.name === "protect-main");
	if (!protect)
		throw new Error("ruleset protect-main is missing (created in Stage 3)");
	const ruleset =
		(await $`gh api repos/${REPO}/rulesets/${protect.id}`.json()) as {
			rules: { type: string; parameters?: unknown }[];
		};
	if (ruleset.rules.some((rule) => rule.type === "required_status_checks")) {
		ok("CI job 'check' required");
		return;
	}
	const rules = [
		...ruleset.rules,
		{
			type: "required_status_checks",
			parameters: {
				strict_required_status_checks_policy: false,
				do_not_enforce_on_create: false,
				required_status_checks: [{ context: "check" }],
			},
		},
	];
	await $`gh api -X PUT repos/${REPO}/rulesets/${protect.id} --input - < ${new Response(JSON.stringify({ rules }))}`.quiet();
	changed("CI job 'check' now required on main");
}

await ensureApps();
for (const app of Object.keys(apps) as AppName[]) await ensureAppSecrets(app);
await ensureGitHub();
await ensureRequiredCheck();

console.log(`\nDone: ${changes} change(s).`);
if (todo.length > 0) {
	console.log("\nStill needed (run these yourself):");
	for (const step of todo) console.log(`  ${step}`);
}
