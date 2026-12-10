/* Motion Timing Lab v0.1.0 | Anas Abukrayem | MIT */
(function (context) {
    /* Motion Timing Lab v0.1.0 | Anas Abukrayem | MIT
 * ES3-compatible shared math for ExtendScript, expressions, and browser preview.
 */
var MotionTiming = (function () {
    var presets = [
        { id: "linear", name: "Linear", note: "Constant speed", color: "#c5ceda" },
        { id: "smooth", name: "Smooth", note: "Soft start and arrival", color: "#71dbcd" },
        { id: "accelerate", name: "Accelerate", note: "Build momentum", color: "#99b5ff" },
        { id: "decelerate", name: "Decelerate", note: "Fast departure, soft arrival", color: "#e3c083" },
        { id: "anticipate", name: "Anticipate", note: "Pull back before moving", color: "#c5a1ff" },
        { id: "overshoot", name: "Overshoot", note: "Pass the target, then settle", color: "#ff9c8b" }
    ];
    function clamp(value, low, high) {
        return Math.max(low, Math.min(high, value));
    }
    function progress(id, t) {
        t = clamp(t, 0, 1);
        if (id === "linear") { return t; }
        if (id === "smooth") { return t * t * (3 - 2 * t); }
        if (id === "accelerate") { return t * t * t; }
        if (id === "decelerate") { return 1 - Math.pow(1 - t, 3); }
        var s = 1.70158;
        if (id === "anticipate") { return t * t * ((s + 1) * t - s); }
        if (id === "overshoot") {
            var u = t - 1;
            return 1 + u * u * ((s + 1) * u + s);
        }
        throw new Error("Unknown motion preset: " + id);
    }
    function integer(value, name, low, high) {
        if (typeof value === "string" && !/^\s*\d+\s*$/.test(value)) {
            throw new Error(name + " must be a whole number.");
        }
        var n = Number(value);
        if (!isFinite(n) || Math.floor(n) !== n || n < low || n > high) {
            throw new Error(name + " must be between " + low + " and " + high + ".");
        }
        return n;
    }
    function settings(input) {
        var fps = integer(input.fps, "Frame rate", 24, 60);
        if (fps !== 24 && fps !== 25 && fps !== 30 && fps !== 60) {
            throw new Error("Choose 24, 25, 30, or 60 fps.");
        }
        return {
            fps: fps,
            duration: integer(input.duration, "Duration", 6, 120),
            travel: integer(input.travel, "Travel", 160, 640),
            stagger: integer(input.stagger, "Stagger", 0, 12)
        };
    }
    function endFrame(config) { return 18 + config.duration + 5 * config.stagger; }
    function sample(id, frame, row, config) {
        return progress(id, (frame - 18 - row * config.stagger) / config.duration);
    }
    function expression(id, row, y) {
        // Source of the tested function is embedded, avoiding a second set of formulas.
        return "var clamp = " + clamp.toString() + ";\n" +
            "var progress = " + progress.toString() + ";\n" +
            "var c = thisComp.layer('MTL Controls');\n" +
            "var d = Math.round(clamp(c.effect('Duration (frames)')(1), 6, 120));\n" +
            "var travel = clamp(c.effect('Travel (px)')(1), 160, 640);\n" +
            "var delay = Math.round(clamp(c.effect('Stagger (frames)')(1), 0, 12));\n" +
            "var t = (time / thisComp.frameDuration - 18 - " + row + " * delay) / d;\n" +
            "[400 + travel * progress('" + id + "', t), " + y + "];";
    }
    return { presets: presets, clamp: clamp, progress: progress, settings: settings,
        sample: sample, endFrame: endFrame, expression: expression };
}());
if (typeof module !== "undefined" && module.exports) { module.exports = MotionTiming; }

    function rgb(hex) {
        return [parseInt(hex.substr(1, 2), 16) / 255,
            parseInt(hex.substr(3, 2), 16) / 255, parseInt(hex.substr(5, 2), 16) / 255];
    }
    function position(layer, value) {
        layer.property("ADBE Transform Group").property("ADBE Position").setValue(value);
    }
    function text(comp, name, value, size, color, xy) {
        var layer = comp.layers.addText(value);
        layer.name = name;
        var prop = layer.property("ADBE Text Properties").property("ADBE Text Document");
        var doc = prop.value;
        doc.fontSize = size;
        doc.fillColor = rgb(color);
        doc.applyFill = true;
        doc.applyStroke = false;
        prop.setValue(doc);
        position(layer, xy);
        return layer;
    }
    function shape(comp, name, xy, size, color, circle) {
        var layer = comp.layers.addShape();
        layer.name = name;
        position(layer, xy);
        var contents = layer.property("ADBE Root Vectors Group");
        var path = contents.addProperty(circle ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect");
        path.property(circle ? "ADBE Vector Ellipse Size" : "ADBE Vector Rect Size").setValue(size);
        var fill = contents.addProperty("ADBE Vector Graphic - Fill");
        fill.property("ADBE Vector Fill Color").setValue(rgb(color));
        return layer;
    }
    function slider(layer, name, value) {
        var effect = layer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
        effect.name = name;
        effect.property(1).setValue(value);
    }
    function createLab(input) {
        var config = MotionTiming.settings(input);
        var folder = null;
        var comp = null;
        app.beginUndoGroup("Create Motion Timing Lab");
        try {
            if (!app.project) { app.newProject(); }
            folder = app.project.items.addFolder("Motion Timing Lab");
            comp = app.project.items.addComp("Motion Timing Lab - " + config.fps + "fps", 1280, 720, 1, 12, config.fps);
            comp.parentFolder = folder;
            comp.bgColor = rgb("#101722");
            comp.comment = "Motion Timing Lab v0.1.0 | Anas Abukrayem | New standalone study. Edit MTL Controls; expressions clamp inputs to supported ranges.";
            // A real shape backdrop also renders correctly when composited/exported with alpha.
            shape(comp, "Backdrop", [640, 360], [1280, 720], "#101722", false);
            text(comp, "Title", "MOTION TIMING LAB", 40, "#f3f5f8", [60, 85]);
            text(comp, "Subtitle", "SAME DISTANCE. SIX DIFFERENT INTENTIONS.", 16, "#99a8bb", [62, 120]);
            var control = comp.layers.addNull();
            control.name = "MTL Controls";
            control.comment = "Duration: 6-120 frames | Travel: 160-640 px | Stagger: 0-12 frames. Start: frame 18. One pass, then hold.";
            slider(control, "Duration (frames)", config.duration);
            slider(control, "Travel (px)", config.travel);
            slider(control, "Stagger (frames)", config.stagger);
            for (var i = 0; i < MotionTiming.presets.length; i++) {
                var preset = MotionTiming.presets[i];
                var y = 205 + i * 76;
                text(comp, preset.name + " label", "0" + (i + 1) + "  " + preset.name.toUpperCase(), 22, preset.color, [62, y + 7]);
                text(comp, preset.name + " note", preset.note, 13, "#99a8bb", [62, y + 29]);
                shape(comp, preset.name + " track", [720, y], [800, 2], "#2a374a", false);
                shape(comp, preset.name + " start", [400, y], [3, 22], "#52617a", false);
                var target = shape(comp, preset.name + " target", [400 + config.travel, y], [3, 22], "#52617a", false);
                target.property("ADBE Transform Group").property("ADBE Position").expression =
                    "[400 + Math.max(160, Math.min(640, thisComp.layer('MTL Controls').effect('Travel (px)')(1))), " + y + "];";
                var dot = shape(comp, "MTL " + preset.name, [400, y], [28, 28], preset.color, true);
                dot.property("ADBE Transform Group").property("ADBE Position").expression = MotionTiming.expression(preset.id, i, y);
                dot.comment = "Preset: " + preset.id + ". Motion uses normalized time; control settings are in frames/pixels.";
            }
            text(comp, "Credit", "ANAS ABUKRAYEM  /  MOTION STUDIES", 13, "#99a8bb", [62, 692]);
            text(comp, "Controls note", "EDIT: MTL Controls  |  START: FRAME 18  |  DURATION: 12s", 13, "#99a8bb", [680, 692]);
            comp.time = (18 + config.duration / 2) / config.fps;
            comp.openInViewer();
            return comp;
        } catch (error) {
            // Only remove objects created by this invocation, leaving existing work intact.
            if (comp) { try { comp.remove(); } catch (ignoredComp) {} }
            if (folder) { try { folder.remove(); } catch (ignoredFolder) {} }
            throw error;
        } finally {
            app.endUndoGroup();
        }
    }
    function makeUI() {
        var win = (typeof Panel !== "undefined" && context instanceof Panel) ? context :
            new Window("palette", "Motion Timing Lab", undefined, { resizeable: true });
        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.margins = 18;
        win.add("statictext", undefined, "MOTION TIMING LAB  /  v0.1.0");
        win.add("statictext", undefined, "Compare six motion curves in a fresh composition.");
        function field(label, value) {
            var row = win.add("group");
            row.add("statictext", undefined, label);
            var edit = row.add("edittext", undefined, String(value));
            edit.characters = 8;
            return edit;
        }
        var fpsRow = win.add("group");
        fpsRow.add("statictext", undefined, "Frame rate");
        var fps = fpsRow.add("dropdownlist", undefined, ["24", "25", "30", "60"]);
        fps.selection = 0;
        var duration = field("Duration (6-120 frames)", 24);
        var travel = field("Travel (160-640 px)", 520);
        var stagger = field("Stagger (0-12 frames)", 0);
        var button = win.add("button", undefined, "Create comparison lab");
        var status = win.add("statictext", undefined, "Creates a new folder and composition. One undo step.", { multiline: true });
        status.preferredSize.height = 48;
        button.onClick = function () {
            try {
                createLab({ fps: fps.selection.text, duration: duration.text, travel: travel.text, stagger: stagger.text });
                status.text = "Created. Preview the composition or edit MTL Controls.";
            } catch (error) {
                status.text = "Could not create lab: " + error.toString();
                alert("Motion Timing Lab\n" + error.toString());
            }
        };
        win.onResizing = win.onResize = function () { this.layout.resize(); };
        win.layout.layout(true);
        if (win instanceof Window) { win.center(); win.show(); }
        return win;
    }
    // Expose a narrow hook only for the bundled host smoke test.
    if (typeof MTL_HOST_TEST !== "undefined" && MTL_HOST_TEST) {
        MTL_HOST_TEST.result = createLab(MTL_HOST_TEST.config);
    } else { makeUI(); }
}(this));
