import { describe, expect, test } from "bun:test";
import { appEnvForHost } from "./sentry";

describe("sentry", () => {
	test("sentry_app_env_for_host_maps_deployed_hosts", () => {
		expect(appEnvForHost("kiln.smelterlab.com")).toBe("production");
		expect(appEnvForHost("kiln-staging.fly.dev")).toBe("staging");
	});

	test("sentry_app_env_for_host_treats_anything_else_as_local", () => {
		expect(appEnvForHost("localhost")).toBe("local");
		expect(appEnvForHost("kiln-prod.fly.dev")).toBe("local");
	});
});
