# Contributing

For a bug report, include the operating system, browser or AE version, exact settings, steps to reproduce, and the error text. A small reproduction using a new blank composition is preferred. Do not attach private/client footage.

For changes, edit `src/timing-core.js` or `src/panel.jsx`, run `node scripts/build.js`, then `node --test tests/*.test.js`. Include generated files with the source change. Keep ExtendScript and emitted expressions ES3-compatible. Browser-only code may use modern JavaScript.

Host compatibility claims need a real After Effects test, with version and results recorded in `VALIDATION.md`. A mocked object model or browser/VM check is not a substitute.
