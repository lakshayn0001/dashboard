# Course regression test

The course runs on its own. This optional check uses Node.js and jsdom in a temporary directory. Run these commands from the course root in a POSIX shell. The first install needs npm registry access unless the packages are cached.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --no-save --no-package-lock --ignore-scripts --no-audit --no-fund jsdom@16.7.0
NODE_PATH="$deps/node_modules" node tests/smoke.cjs
```

A successful run prints the totals and exits with code 0. You can remove the temporary directory afterward. The test loads the local course scripts in memory, follows internal routes, compares lessons and code with the source data, and exercises the tracker, practice exams and offline lab. It leaves browser progress and course files unchanged.

The library checks cover video routes, chapter jumps, filters, bookmarks and watch progress. The tests simulate player events and errors without streaming from YouTube.

Use a browser for real playback, visual layout and assistive technology checks. External sites and Azure services are outside this test.
