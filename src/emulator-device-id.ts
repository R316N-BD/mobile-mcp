import { ActionableError } from "./robot";
import { MobilecliDevice } from "./mobilecli";

export function resolveEmulatorDeviceId(
	device: string,
	listDevices: () => MobilecliDevice[],
	readAvdName: () => string,
): string {
	if (!/^emulator-\d+$/.test(device)) {
		return device;
	}
	const devices = listDevices().filter(candidate =>
		candidate.platform === "android" && candidate.type === "emulator" && candidate.state === "online");
	if (devices.some(candidate => candidate.id === device)) {
		return device;
	}
	const avdName = readAvdName().trim();
	const matches = devices.filter(candidate => avdName !== "" && candidate.id === avdName);
	if (matches.length !== 1) {
		throw new ActionableError(`Cannot uniquely resolve Android emulator "${device}" to a mobilecli device.`);
	}
	return matches[0].id;
}
