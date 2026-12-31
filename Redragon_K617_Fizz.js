export function Name() { return "Redragon K617 Fizz"; }
export function VendorId() { return 0x258a; }
export function ProductId() { return 0x0049; }
export function Publisher() { return "sirruserror"; }
export function Size() { return [14, 5]; }
export function DeviceType() { return "keyboard"; }
export function Validate(endpoint) { return endpoint.interface === 1; }
/* global
shutdownColor:readonly
LightingMode:readonly
forcedColor:readonly
*/
export function ControllableParameters() {
	return [
		{property:"shutdownColor", group:"lighting", label:"Shutdown Color", description: "This color is applied to the device when the System, or SignalRGB is shutting down", min:"0", max:"360", type:"color", default:"#000000"},
		{property:"LightingMode", group:"lighting", label:"Lighting Mode", description: "Canvas pulls from the active Effect, Forced overrides it with one color", type:"combobox", values:["Canvas", "Forced"], default:"Canvas"},
		{property:"forcedColor", group:"lighting", label:"Forced Color", description: "The color used when 'Forced' Lighting Mode is enabled", min:"0", max:"360", type:"color", default:"#009bde"},
	];
}

// [name, LED index in the report, x, y]. Indices match the matrix slots in the keyboard's own keymap.
const keys = [
	["Esc", 1, 0, 0], ["1", 7, 1, 0], ["2", 13, 2, 0], ["3", 19, 3, 0], ["4", 25, 4, 0], ["5", 31, 5, 0], ["6", 37, 6, 0],
	["7", 43, 7, 0], ["8", 49, 8, 0], ["9", 55, 9, 0], ["0", 61, 10, 0], ["-_", 67, 11, 0], ["=+", 73, 12, 0], ["Backspace", 79, 13, 0],
	["Tab", 2, 0, 1], ["Q", 8, 1, 1], ["W", 14, 2, 1], ["E", 20, 3, 1], ["R", 26, 4, 1], ["T", 32, 5, 1], ["Y", 38, 6, 1],
	["U", 44, 7, 1], ["I", 50, 8, 1], ["O", 56, 9, 1], ["P", 62, 10, 1], ["[", 68, 11, 1], ["]", 74, 12, 1], ["\\", 80, 13, 1],
	["CapsLock", 3, 0, 2], ["A", 9, 1, 2], ["S", 15, 2, 2], ["D", 21, 3, 2], ["F", 27, 4, 2], ["G", 33, 5, 2], ["H", 39, 6, 2],
	["J", 45, 7, 2], ["K", 51, 8, 2], ["L", 57, 9, 2], [";", 63, 10, 2], ["'", 69, 11, 2], ["Enter", 81, 13, 2],
	["Left Shift", 4, 0, 3], ["Z", 10, 2, 3], ["X", 16, 3, 3], ["C", 22, 4, 3], ["V", 28, 5, 3], ["B", 34, 6, 3], ["N", 40, 7, 3],
	["M", 46, 8, 3], [",", 52, 9, 3], [".", 58, 10, 3], ["/", 64, 11, 3], ["Right Shift", 82, 13, 3],
	["Left Ctrl", 5, 0, 4], ["Left Win", 11, 1, 4], ["Left Alt", 17, 2, 4], ["Space", 35, 6, 4],
	["Right Alt", 53, 10, 4], ["Fn", 59, 11, 4], ["Menu", 77, 12, 4], ["Right Ctrl", 83, 13, 4],
];
let isK617 = false;

export function LedNames() { return keys.map(k => k[0]); }
export function LedPositions() { return keys.map(k => [k[2], k[3]]); }

export function Initialize() {
	// Other keyboards share this USB ID and may not survive these packets, so check the model first.
	device.set_endpoint(1, 0x0001, 0xFF00, 0x0005);
	device.send_report([0x05, 0x05, 0x81, 0x00, 0x00, 0x00], 6);
	device.pause(10);
	device.clearReadBuffer();
	const reply = device.get_report([0x05, 0x05, 0x81, 0x00, 0x00, 0x00], 8);
	device.set_endpoint(1, 0x0001, 0xFF00, 0x0008);

	isK617 = reply[6] === 0 && reply[7] === 26;
	device.log(isK617 ? "K617 detected" : `Not a K617, staying idle. Firmware reply: ${reply}`, {toFile: true});
}

export function Render() {
	sendColors(LightingMode === "Forced" ? hexToRgb(forcedColor) : null);
}

export function Shutdown(SystemSuspending) {
	sendColors(hexToRgb(SystemSuspending ? "#000000" : shutdownColor));
}

function sendColors(override) {
	if (!isK617) { return; }

	// Live frame: 4-byte header + 96 RGB triplets + padding. Not saved to the keyboard's flash.
	const packet = new Array(382).fill(0);
	packet.splice(0, 4, 0x08, 0x0a, 0x7a, 0x01);

	for (const [, led, x, y] of keys) {
		packet.splice(4 + led * 3, 3, ...(override ?? device.color(x, y)));
	}

	device.send_report(packet, 382);
}

function hexToRgb(hex) {
	return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}
