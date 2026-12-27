# The translator

Translates the prayers people write themselves. It runs in the visitor's own browser: their words are not sent to a translation service.

| File | What it is |
|---|---|
| `worker.js` | Loads the engine and the models, and translates. Part of Still Waters. |
| `engine.js`, `engine.wasm.gz` | [Bergamot translator](https://github.com/browsermt/bergamot-translator) 0.4.9, unmodified (`engine.wasm` is compressed). |
| `en-id/`, `en-nl/` | Mozilla's [Firefox translation models](https://github.com/mozilla/firefox-translations-models), English to Indonesian and English to Dutch, compressed. Taken from the npm packages `@langle/mt-en-id` and `@langle/mt-en-nl`; the models match the SHA-256 hashes Mozilla publishes. |

The engine and the models are under the Mozilla Public License 2.0 (`LICENSE`).

## Adding Indonesian to English and Dutch to English

Until these are here, prayers written in Indonesian or Dutch are translated only in browsers with a translator of their own (Chrome and Edge).

1. Get Mozilla's `iden` and `nlen` models: a model, a `lex` file and a `vocab` file for each.
2. Save them, gzipped, as `translate/id-en/` and `translate/nl-en/` with the names `model.bin.gz`, `lex.bin.gz` and `vocab.spm.gz`.
3. Add them, with their compressed sizes in bytes, to `FILES` in `js/prayers/translate.js`. Indonesian to Dutch and Dutch to Indonesian then work too, by way of English.
