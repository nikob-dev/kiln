import { expect, test } from "bun:test";

// Throwaway: proves a failing check blocks merging to main. Never merge.
test("ci_redPr_blocksMerge", () => {
	expect(1 + 1).toBe(3);
});
