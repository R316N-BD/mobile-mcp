import { test, expect } from "@playwright/test";
import { getDeviceLogTimeoutMs } from "../src/server";

test("accepts positive integer timeout overrides", () => {
	expect(getDeviceLogTimeoutMs("5000")).toBe(5000);
	expect(getDeviceLogTimeoutMs("60000")).toBe(60000);
});

test("invalid timeout overrides use the shorter default", () => {
	for (const value of ["", "0", "-1", "NaN", "Infinity", "1.5", "2147483648"]) {
		expect(getDeviceLogTimeoutMs(value)).toBe(20000);
	}
});
