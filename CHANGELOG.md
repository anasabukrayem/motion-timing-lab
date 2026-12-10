# Changelog

## 0.1.0 — 2026-12-10

Initial experimental preview.

- Six motion curves with shared browser/AE expression math.
- A self-contained JSX panel that creates a standalone comparison composition.
- Editable duration, travel, and row stagger; four frame rates.
- Browser playback, pause, restart, scrubbing, and responsive layout.
- English/Arabic documentation, MIT license, automated checks, and explicit host-test limits.

### Host validation — 2026-12-10

- Passed 4,215 real-host assertions in After Effects 27.0.1x10 on macOS.
- Added a reproducible host diagnostic and documented remaining manual checks.

### Extended verification — 2026-12-10

- Verified one-step Undo, saved-project reload, and differing controls in two independent labs.
- Produced a 3-second MP4, verified its dimensions/duration, and visually inspected representative decoded frames in QuickTime.
- Installed the ScriptUI panel and verified its Window entry after restart.

- Decoded the exported MP4 in QuickTime and visually checked representative staggered and final-hold frames.

### Manual acceptance — 2026-12-10

- Author confirmed successful docking, resizing, and creation from the installed panel with Duration=36, Travel=400, Stagger=4.
- Recorded manual provenance separately from automated/directly observed checks; completed the planned acceptance checklist for AE 27.0.1x10 on macOS.
