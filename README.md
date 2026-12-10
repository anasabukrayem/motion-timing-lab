<div align="center">

# Motion Timing Lab

**Same distance. Different intention.**

A small, open-source timing comparison tool for animators and motion designers.

[Browser demo](https://anasabukrayem.github.io/motion-timing-lab/) · [Get the JSX panel](dist/MotionTimingLab.jsx) · [Installation](docs/INSTALL.md) · [العربية](README.ar.md)

![Six motion curves in Motion Timing Lab](assets/cover.svg)

**By [Anas Abukrayem](https://www.anasabukrayem.com/)** · v0.1.0 · Experimental

</div>

## What it does

When two objects travel the same distance in the same time, their timing curves can communicate very different intentions. Motion Timing Lab places six curves side by side so you can compare them before making a motion decision.

- **After Effects panel:** creates a fresh 1280 × 720 comparison composition with six animated shape layers, labels, and editable controls.
- **Browser preview:** play, pause, restart, scrub, and adjust duration, travel, stagger, and frame rate without After Effects.
- **Shared math:** the preview and generated Position expressions use the same tested functions.
- **Self-contained JSX:** no footage, fonts bundled with the project, plugins, accounts, API keys, or network access required to run the tool.

This is a new independent project. The code, layout, and examples were made for this repository; no client work, existing film assets, or private project files are included. The easing equations are standard polynomial/back-easing forms, not a claim of a new animation algorithm.

## Try it

### In the browser

Open the [live demo](https://anasabukrayem.github.io/motion-timing-lab/), or download the repository and open `docs/index.html` locally. Playback starts paused. Change any control to reset to frame zero; use the timeline to compare a specific frame. Playback is quantized to the chosen frame rate.

### In After Effects

1. Open [dist/MotionTimingLab.jsx](dist/MotionTimingLab.jsx), click **Download raw file**, and save the `.jsx` file.
2. In After Effects, choose **File → Scripts → Run Script File…** and select it.
3. Choose a frame rate and enter your duration, travel, and stagger.
4. Click **Create comparison lab**. Preview the new composition.
5. Select **MTL Controls** and edit its three sliders in Effect Controls to refine the comparison.

For a dockable panel, see [installation instructions](docs/INSTALL.md).

## The six curves

| Curve | What to look for |
| :--- | :--- |
| Linear | Constant speed from start to finish. |
| Smooth | A gentle start and arrival using a cubic smoothstep. |
| Accelerate | Momentum builds through the movement. |
| Decelerate | A quick departure that slows into the target. |
| Anticipate | A short backward movement before the forward action. |
| Overshoot | Movement passes the target and then settles back. |

These are illustrative curve studies, not physically simulated animation. Anticipate and Overshoot intentionally leave the 0–1 progress range by approximately 10%.

## Controls and timing

| Setting | Range | Default |
| :--- | :--- | :--- |
| Frame rate | 24 / 25 / 30 / 60 fps | 24 |
| Duration | 6–120 frames | 24 |
| Travel | 160–640 px in AE; proportionally scaled in browser | 520 |
| Stagger | 0–12 frames between rows | 0 |

Each row begins at **frame 18 + row index × stagger**. The After Effects composition lasts 12 seconds, plays the move once, then holds its final position. The browser loops after all rows finish plus a one-second hold. Its small curve graphs show normalized progress, not the Graph Editor’s speed graph.

AE expressions clamp slider values to the supported ranges and round Duration/Stagger to whole frames. The start/target guides update with Travel. Changing the composition frame rate later changes the time in seconds while keeping the same frame-based timing.

## Project behavior

Each click creates a new folder and composition; existing layers and footage are not edited. Creation is grouped into one undo step. If creation fails, the script attempts to remove only the objects it just created. Nothing is saved, imported, rendered, or uploaded automatically.

## Status and validation

**v0.1.0 is an experimental preview.** The browser was checked in Chrome at desktop and 390 px mobile width, including scrubbing and playback controls. Automated tests cover curve behavior, bounds, strict input validation, generated-expression equivalence, and reproducible builds.

**Host-tested in After Effects 27.0.1x10 on macOS.** The real-host diagnostic passed **4,215 assertions** covering all six curves at 24/25/30/60 fps, slider bounds, target guides, and invalid input. The default composition was also visually checked at its start, midpoint, and final hold. One-step Undo, AEP save/reload, and independence of two labs with different controls also passed. A 3-second 1280 × 720 MP4 was exported. ScriptUI installation and listing in Window were verified after restart; the exported MP4 was decoded and visually checked in QuickTime. The author manually confirmed docking, resizing, and creating a new comparison with Duration=36, Travel=400, and Stagger=4. See [VALIDATION.md](VALIDATION.md) for the exact scope and [scripts/HostSmokeTest.jsx](scripts/HostSmokeTest.jsx) to reproduce the diagnostic.

## Develop

Use Node.js 20 or later. There are no package dependencies.

```sh
node scripts/build.js
node --test tests/*.test.js
```

`src/timing-core.js` is ES3-compatible for ExtendScript. The build embeds it into the distributable JSX and copies it into the browser demo. Edit the source, then rebuild; do not edit generated files independently.

```text
src/        Shared math and ScriptUI source
dist/       Self-contained After Effects script
docs/       Browser preview and installation guide
tests/      Math, expression, and build checks
assets/     Original project artwork
```

## Credits and references

Design and development: **Anas Abukrayem**, with AI-assisted implementation and review. This repository is an independent creative-tool study, not an Adobe product or an academic publication.

API references: [After Effects Scripting Guide](https://ae-scripting.docsforadobe.dev/), [shape-layer match names](https://ae-scripting.docsforadobe.dev/matchnames/layer/shapelayer/), and [Expression Reference](https://ae-expressions.docsforadobe.dev/). These are community-maintained references.

## License

[MIT](LICENSE). You may use, modify, and share the code under the license terms. After Effects is a trademark of Adobe.
