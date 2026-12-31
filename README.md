# SignalRGB plugin for the Redragon K617 Fizz

Per-key RGB for the K617 Fizz in SignalRGB, so the keyboard follows the same effect as the rest of the PC.

Supports USB ID `258a:0049` with firmware ID 26. Other keyboards share that USB ID and may not survive these packets, so the plugin reads the firmware ID first and stays idle if it is not 26.

## Install

1. Copy `Redragon_K617_Fizz.js` to `Documents/WhirlwindFX/Plugins`.
2. Close SignalRGB fully, then start it again. It does not reload plugins while running.

The log should contain `Redragon K617 Fizz - K617 detected`.

## Status

- Tested on one keyboard, with SignalRGB 2.5.86 on Linux. Not tested on Windows.
- White may look yellow on some keys. The cause is not known yet.

SignalRGB's bundled Sinowealth plugin claims the same USB ID, but its K617 entry is commented out. This plugin replaces it for that ID, so other `258a:0049` keyboards will not work while it is installed.

## How it works

Each frame is one 382-byte feature report: `08 0a 7a 01`, then 96 RGB triplets, then padding. Saved lighting settings read back unchanged after 60 test frames, so frames do not appear to be written to flash.

The packet format and LED positions come from [fizzctl](https://github.com/ayoubdya/fizzctl). The LED positions were checked against the keymap read from the keyboard.

## License

Copyright 2026 sirruserror. Licensed under the [Apache License 2.0](LICENSE).
