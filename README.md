# Word Path has moved

Word Path now lives in **Learning Labs**: https://divyasusarla.github.io/learning-labs/word-path/
(code: [divyasusarla/learning-labs](https://github.com/divyasusarla/learning-labs), folder `word-path/`, with this
repo's full history).

This repo only forwards old links. Its site is a single page (`index.html`, the same as `404.html`) that sends every
old address to the same place under learning-labs/word-path/, keeping anything after `?` or `#`:

| Old | New |
|---|---|
| divyasusarla.github.io/word-path-lab/ | divyasusarla.github.io/learning-labs/word-path/ |
| …/word-path-lab/?test&level=7 | …/learning-labs/word-path/?test&level=7 |
| …/word-path-lab/versions/v4.0/ | …/learning-labs/word-path/versions/v4.0/ |
| …/word-path-lab/tools/record.html | …/learning-labs/word-path/tools/record.html |

Saved progress comes along by itself: both addresses are on divyasusarla.github.io, and a browser keeps saved data
per site. The tags v2.0 to v4.1 stay here; everything else is in Learning Labs. `tests/forward.test.mjs` checks the
forwarding in Chrome and WebKit on every pull request.

The class version (divyasusarla/word-path) is separate and unchanged.
