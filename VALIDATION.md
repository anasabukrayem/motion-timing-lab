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

**Not completed.** After Effects 2027 opened to a blank Untitled Project. UI automation failed at the file selection stage before the script ran. There is no confirmed host execution, rendered output, or verified docked-panel compatibility.

Before treating the AE script as host-verified:

- [ ] Run the raw JSX in a blank project; check the floating palette.
- [ ] Create a default lab and verify all six dots and target guides.
- [ ] Scrub before frame 18, mid-motion, and after the end; inspect expression errors.
- [ ] Change the three controls and confirm live updates.
- [ ] Repeat at 24, 25, 30, and 60 fps, including maximum settings.
- [ ] Confirm invalid text input produces an error without creating project objects.
- [ ] Confirm one Undo removes the created folder/composition.
- [ ] Test a second lab in the same project for isolated control references.
- [ ] Test docked panel resize and project reload.
- [ ] Render a short comparison and visually inspect it.

## Scope

No imported footage, network calls, AI generation, client assets, or existing film project files are used. Conventional cubic/back easing is used; there is no performance or research efficacy claim.
