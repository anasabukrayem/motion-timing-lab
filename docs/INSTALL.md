# Installation

## Run without installing

1. Download `dist/MotionTimingLab.jsx` using GitHub’s **Download raw file** button. The file must end in `.jsx`, not `.jsx.txt` or `.html`.
2. Launch After Effects.
3. Choose **File → Scripts → Run Script File…**.
4. Select the downloaded JSX. A floating ScriptUI palette should open.
5. Use **Create comparison lab**. The result is a new 12-second composition in a new **Motion Timing Lab** folder.

## Dockable panel

Use **File → Scripts → Install ScriptUI Panel…** if your AE version offers it, select the JSX, and restart if prompted. Alternatively, copy the JSX into the application's `Scripts/ScriptUI Panels` folder following your version’s installation guidance. This may require an administrator account; the project does not change permissions or install itself.

After Effects should list **MotionTimingLab.jsx** in the **Window** menu. Open it, then dock it in your workspace. Installation into the preferences folder and the Window menu entry were verified in AE 27.0.1x10 after restart. The author manually confirmed opening, docking, resizing, and creating a new comparison from the installed panel with Duration=36, Travel=400, and Stagger=4.

## Editing a created lab

Select the **MTL Controls** null layer. In **Effect Controls**, change Duration (frames), Travel (px), or Stagger (frames). Expressions update without rebuilding the composition. The composition stays 12 seconds long and starts motion at frame 18. The null is not rendered.

The browser’s Play/Pause and Scrub controls are preview controls only; the AE panel does not control AE’s playback transport.

## Troubleshooting

- **No window:** check that you downloaded the raw JSX and that the script completed. Report the AE version, OS, and exact error.
- **Creation error:** the tool attempts to roll back only the new composition/folder. If it leaves objects behind, use Undo and report the failure.
- **Text differs:** label typography uses the host’s default font. No external font is required.
- **Expressions fail:** report the expression error and the selected AE expression engine. The expressions use ES3-style syntax, and real-host tests passed on AE 27.0.1x10; other versions remain unverified.
- **Slider seems limited:** supported ranges are enforced in expressions. Values beyond the ranges have no extra effect.

The runtime script requires no file-write or network permissions. Do not enable extra permissions to use it.
