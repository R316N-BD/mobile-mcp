import { ChildProcess } from "node:child_process";
import { test, expect } from "@playwright/test";
import { createRecordingRegistry } from "../src/server";

test("recording registry retains device state across references", () => {
	const registry = createRecordingRegistry();
	const recording = {
		process: new ChildProcess(),
		recordingPath: "/tmp/recording.mp4",
		outputPath: "/tmp/output.mp4",
		startedAt: 1,
	};
	const firstRequest = registry;
	const secondRequest = registry;
	firstRequest.set("device-a", recording);
	expect(secondRequest.get("device-a")).toBe(recording);
	expect(secondRequest.has("device-b")).toBe(false);
	secondRequest.delete("device-a");
	expect(firstRequest.has("device-a")).toBe(false);
});

test("separate recording registries do not share state", () => {
	const first = createRecordingRegistry();
	const second = createRecordingRegistry();
	first.set("device-a", {
		process: new ChildProcess(),
		recordingPath: "/tmp/recording.mp4",
		outputPath: "/tmp/output.mp4",
		startedAt: 1,
	});
	expect(second.has("device-a")).toBe(false);
});
