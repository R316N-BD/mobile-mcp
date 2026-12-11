import { test, expect } from "@playwright/test";
import { resolveEmulatorDeviceId } from "../src/emulator-device-id";
import { MobilecliDevice } from "../src/mobilecli";

function emulator(id: string, overrides: Partial<MobilecliDevice> = {}): MobilecliDevice {
	return { id, name: id, platform: "android", type: "emulator", version: "33", state: "online", ...overrides };
}

function unexpected(): never {
	throw new Error("Unexpected lookup");
}

test("passes through non-emulator identifiers without discovery", () => {
	expect(resolveEmulatorDeviceId("physical-device", unexpected, unexpected)).toBe("physical-device");
});

test("preserves a recognized ADB serial without querying AVD properties", () => {
	expect(resolveEmulatorDeviceId("emulator-5554", () => [emulator("emulator-5554")], unexpected)).toBe("emulator-5554");
});

test("resolves an ADB serial to its exact AVD identifier", () => {
	expect(resolveEmulatorDeviceId("emulator-5554", () => [emulator("Other_AVD"), emulator("Pixel_7_API_33")], () => "Pixel_7_API_33\r\n")).toBe("Pixel_7_API_33");
});

test("rejects missing, empty and ambiguous AVD identifiers", () => {
	for (const name of ["", "Unknown", "Pixel"]) {
		expect(() => resolveEmulatorDeviceId("emulator-5554", () => [emulator("Pixel"), emulator("Pixel")], () => name)).toThrow("Cannot uniquely resolve");
	}
});

test("ignores offline and non-Android-emulator matches", () => {
	expect(() => resolveEmulatorDeviceId("emulator-5554", () => [
		emulator("Pixel", { state: "offline" }),
		emulator("Pixel", { platform: "ios", type: "simulator" }),
		emulator("Pixel", { type: "real" }),
	], () => "Pixel")).toThrow("Cannot uniquely resolve");
});
