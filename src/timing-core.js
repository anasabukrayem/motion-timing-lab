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
