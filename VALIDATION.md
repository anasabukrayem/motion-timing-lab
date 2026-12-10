# Validation record

Date: 10 December 2026. Version: 0.1.0.

## Automated checks

Run with Node.js: `node scripts/build.js` and `node --test tests/*.test.js`.

- Six curves reach and hold their endpoints, with finite sampled outputs.
- Acceleration, deceleration, anticipation, and overshoot have the expected distinct behavior.
- Sampled movement stays inside the designed composition track margins.
- Generated AE Position expressions match shared math across frames and clamped slider extremes in a JavaScript VM.
- Invalid, partial, fractional, and unsupported inputs are rejected.
- Supported maximum duration/stagger settings finish inside 12 seconds at all four frame rates.
- Generated JSX and browser math match the current source.

The JavaScript VM check does not emulate After Effects’ expression engine or its object model.

## Browser check

Chrome: six lanes and curves render; scrub at frame 30 shows distinct expected positions. Play toggles to Pause, Pause stops transport, Restart returns to frame zero. Desktop and 390 px mobile layouts show no horizontal overflow. Playback starts paused. No external assets or scripts are fetched by the demo itself.

## After Effects host check

**PASS — After Effects 27.0.1x10, macOS.** On 10 December 2026, the actual host alert reported **4215 assertions; PASS — all checks succeeded.** This is a real AE scripting/expression-engine run, separate from the Node VM tests.

The user opened the initial panel and created a default lab. The default 24 fps composition was visually inspected at frame 0, frame 30, and frame 287: six dots at the start, distinct midpoint positions including anticipation/overshoot, and a shared final target. The three default controls displayed 24, 520, and 0. No expression warning was visible.

The diagnostic [scripts/HostSmokeTest.jsx](scripts/HostSmokeTest.jsx) then created temporary labs at 24/25/30/60 fps and checked:

- 1280 × 720 dimensions, 12-second duration, frame rate, and 42 layers.
- All six dot Position expressions against expected coordinates at seven times per scenario.
- Default, minimum, maximum, and out-of-range duration/travel/stagger values, with expression clamping.
- Target guide positions and empty dot/target expression-error strings.
- Invalid duration, unsupported frame rate, and invalid text rejection without new project items.

The diagnostic removed its temporary QA compositions/folders and did not save files. It creates compositions through the same creation function as the UI; it does not automate every palette input or docked interaction. Multiple generated labs were present during the run, but different control values across simultaneously retained labs were not independently tested.

### Reproduce

Download the full repository, keep its folder layout, and run `scripts/HostSmokeTest.jsx` via **File → Scripts → Run Script File…**. The result appears in an alert. No file-write/network permission is needed. Use a disposable project for QA; AE may retain unused null-source solids in its Solids folder.

### Extended host checks

- **Save/reload and isolation: passed.** Two retained labs used 24/30 fps with different duration/travel/stagger values. Editing A left B's evaluated motion unchanged. AEP save/reopen retained the three changed controls and both labs' evaluated positions without expression errors.
- **Undo: passed.** A fresh lab was created, then Undo was invoked from the UI. A separate verifier confirmed the created composition and folder were absent, and project item count returned from the temporary creation to its original eight items.
- **Render: produced and visually checked.** AE's queue reported DONE for a three-second render. The default output module selected MP4 despite the diagnostic requesting a MOV filename. The diagnostic's final file-existence assertion therefore failed against the expected MOV path. Filesystem inspection found the actual 220,023-byte MP4; its container reports 3.0 seconds and 1280 × 720. The MP4 was subsequently opened natively in QuickTime and decoded successfully. Frames around 1.25 s and 2.8 s were visually inspected: the test composition uses duration 12 frames, travel 640 px and stagger 6 frames; the staggered midpoint and common final target are consistent with those settings. Six circles, tracks, labels, title and footer are visible with no missing element or composition-edge cropping in the inspected frames. Numeral shapes follow the host text settings. This is a bounded frame inspection, not an exhaustive frame-by-frame review.
- **Installation: passed.** AE's Install ScriptUI Panel command reported a successful copy into the preferences folder. AE was restarted, the checkpoint AEP reopened, and MotionTimingLab.jsx appeared in Window. The automation surface did not expose a usable panel window. The author subsequently performed the installed-panel interaction checks manually and reported success; see the acceptance record below.

Local AEP checkpoints, diagnostic helpers, and render files stay in the ignored `local-verification/` folder and are not published.

### Manual acceptance — author-reported

On 10 December 2026, Anas Abukrayem explicitly confirmed that he docked the installed panel, resized it, and successfully created a new comparison using the requested settings: **Duration=36 frames, Travel=400 px, Stagger=4 frames**. The prompt also asked whether the fields and Create button remained visible and whether creation completed without an error; the author reported all requested steps succeeded. These interactions were performed by the author, not observed through automation.

- [x] Open the installed panel from Window.
- [x] Dock and resize the panel with the controls/button remaining visible — author-reported.
- [x] Enter the three requested values and create a new comparison without an error — author-reported.
- [x] Decode the exported MP4 in QuickTime and visually inspect representative movement/text frames — directly observed.

The planned acceptance checks are complete for this tested environment. Exhaustive palette-input/error-dialog testing, every possible panel size, all host configurations, and frame-by-frame video analysis are outside this validation scope. Invalid-input handling is covered by the automated math/host diagnostic, not by an exhaustive manual UI matrix.

Only the exact AE build above is host-tested. The pass does not establish support for every AE version or guarantee the absence of all defects.

## Scope

No imported footage, network calls, AI generation, client assets, or existing film project files are used. Conventional cubic/back easing is used; there is no performance or research efficacy claim.

