/* Motion Timing Lab: real After Effects diagnostic. No disk/network writes. */
var MTL_HOST_TEST = null;
(function () {
    var root = File($.fileName).parent.parent;
    var panel = File(root.fsName + '/dist/MotionTimingLab.jsx');
    var core = File(root.fsName + '/src/timing-core.js');
    var checks = 0, failures = [], created = [], previous = app.project ? app.project.activeItem : null;
    function check(ok, label) { checks++; if (!ok) failures.push(label); }
    function near(actual, expected, label) {
        check(isFinite(actual) && Math.abs(actual - expected) < 0.01, label);
    }
    function effect(control, name) { return control.property('ADBE Effect Parade').property(name).property(1); }
    try {
        if (!panel.exists || !core.exists) throw new Error('Keep this script in the repository scripts folder.');
        $.evalFile(core);
        var rates = [24, 25, 30, 60];
        var scenarios = [
            {duration:24, travel:520, stagger:0},
            {duration:6, travel:160, stagger:12},
            {duration:120, travel:640, stagger:0},
            {duration:-20, travel:999, stagger:999},
            {duration:999, travel:-20, stagger:-20}
        ];
        for (var f = 0; f < rates.length; f++) {
            MTL_HOST_TEST = {config:{fps:rates[f], duration:24, travel:520, stagger:0}};
            $.evalFile(panel);
            var comp = MTL_HOST_TEST.result;
            created.push({comp:comp, folder:comp.parentFolder});
            comp.name = 'QA Motion Timing Lab - ' + rates[f] + 'fps';
            check(comp.width === 1280 && comp.height === 720 && comp.duration === 12, 'Comp dimensions/duration ' + rates[f]);
            near(comp.frameRate, rates[f], 'Frame rate');
            check(comp.numLayers === 42, 'Expected 42 layers');
            var control = comp.layer('MTL Controls');
            for (var s = 0; s < scenarios.length; s++) {
                var raw = scenarios[s];
                effect(control,'Duration (frames)').setValue(raw.duration);
                effect(control,'Travel (px)').setValue(raw.travel);
                effect(control,'Stagger (frames)').setValue(raw.stagger);
                var d = Math.round(MotionTiming.clamp(raw.duration,6,120));
                var travel = MotionTiming.clamp(raw.travel,160,640);
                var delay = Math.round(MotionTiming.clamp(raw.stagger,0,12));
                for (var r = 0; r < MotionTiming.presets.length; r++) {
                    var preset = MotionTiming.presets[r];
                    var prop = comp.layer('MTL ' + preset.name).property('ADBE Transform Group').property('ADBE Position');
                    var target = comp.layer(preset.name + ' target').property('ADBE Transform Group').property('ADBE Position');
                    var start = 18 + r * delay;
                    var frames = [0,start,start+d*0.25,start+d*0.5,start+d*0.75,start+d,12*rates[f]-1];
                    for (var t = 0; t < frames.length; t++) {
                        var time = frames[t] / rates[f];
                        var xy = prop.valueAtTime(time,false);
                        var expected = 400 + travel * MotionTiming.progress(preset.id,(frames[t]-start)/d);
                        var label = rates[f] + 'fps scenario ' + s + ' ' + preset.id + ' frame ' + frames[t];
                        near(xy[0],expected,label + ' X');
                        near(xy[1],205+r*76,label + ' Y');
                        check(prop.expressionError === '',label + ' expression error: ' + prop.expressionError);
                        near(target.valueAtTime(time,false)[0],400+travel,label + ' target');
                        check(target.expressionError === '',label + ' target expression');
                    }
                }
            }
            effect(control,'Duration (frames)').setValue(24);
            effect(control,'Travel (px)').setValue(520);
            effect(control,'Stagger (frames)').setValue(0);
        }
        var invalid = [{fps:24,duration:0,travel:520,stagger:0},{fps:29,duration:24,travel:520,stagger:0},{fps:24,duration:'abc',travel:520,stagger:0}];
        for (var i = 0; i < invalid.length; i++) {
            var before = app.project.numItems, rejected = false;
            try { MTL_HOST_TEST = {config:invalid[i]}; $.evalFile(panel); } catch (expectedError) { rejected = true; }
            check(rejected && app.project.numItems === before,'Invalid configuration rejected without adding items ' + i);
        }
    } catch (error) { failures.push('Host exception: ' + error.toString() + ' line ' + error.line); }
    finally {
        MTL_HOST_TEST = null;
        // Remove only the temporary compositions/folders this diagnostic created.
        for (var c = created.length-1; c >= 0; c--) {
            try { created[c].comp.remove(); created[c].folder.remove(); } catch (cleanupError) { failures.push('QA cleanup: ' + cleanupError); }
        }
        if (previous && previous instanceof CompItem) { try { previous.openInViewer(); } catch (ignored) {} }
    }
    alert('MOTION TIMING LAB — HOST TEST\nAfter Effects ' + app.version + '\n' + checks + ' assertions\n' +
        (failures.length ? 'FAIL: ' + failures.length + '\n' + failures.slice(0,12).join('\n') : 'PASS — all checks succeeded.') +
        '\n\nTests: 24/25/30/60fps, six curves, slider bounds, target guides, invalid input.\nTemporary QA compositions removed. No files saved.');
}());
