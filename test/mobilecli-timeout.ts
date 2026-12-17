import { test, expect } from "@playwright/test";
import { Mobilecli, mobilecliDefaultTimeout } from "../src/mobilecli";

test("explicit timeout terminates a hanging child and subsequent commands work", () => {
	const previous = process.env.MOBILECLI_PATH;
	process.env.MOBILECLI_PATH = process.execPath;
	try {
		const cli = new Mobilecli();
		const start = Date.now();
		expect(() => cli.executeCommand(["-e", "setInterval(() => {}, 1000)"], 500)).toThrow(/ETIMEDOUT/);
		expect(Date.now() - start).toBeLessThan(5000);
		expect(cli.executeCommand(["-e", "console.log('ok')"])).toBe("ok");
	} finally {
		if (previous === undefined) {
			delete process.env.MOBILECLI_PATH;
		} else {
			process.env.MOBILECLI_PATH = previous;
		}
	}
});

test("short commands have a default timeout", () => {
	for (const args of [["devices"], ["--version"], ["remote", "list-devices"], ["remote", "release"], ["agent", "status"], ["device", "crashes", "list"]]) {
		expect(mobilecliDefaultTimeout(args)).toBe(30000);
	}
});

test("long operations retain their existing policy", () => {
	for (const args of [["apps", "install"], ["apps", "launch"], ["agent", "install"], ["remote", "allocate"]]) {
		expect(mobilecliDefaultTimeout(args)).toBeUndefined();
	}
});
