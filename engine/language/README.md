# On-device translation resources

ForgeLane runs machine translation in a dedicated browser worker. We keep the user’s source text and translated text on the device. The demo stores original messages in session storage and uses a short-lived, in-memory translation cache. Language model files may be cached by the browser.

## Software and models

- [Bergamot Translator 0.4.9](https://www.npmjs.com/package/@browsermt/bergamot-translator/v/0.4.9) from the [BrowserMT project](https://github.com/browsermt/bergamot-translator). The two worker scripts and the WebAssembly binary are distributed unmodified from the npm package under the [Mozilla Public License 2.0](LICENSE). [Source and build instructions](https://github.com/browsermt/bergamot-translator/tree/8cc5d0495479c9ec56eafafd6bcd7fb5b929ca98).
- [tinyld 1.3.4](https://github.com/komodojp/tinyld), copyright 2021 Komodo. The normal ECMAScript module is distributed as detect.js under its [MIT license](detect-LICENSE).
- The language directories contain Mozilla's quantized English / simplified Chinese translation models, vocabulary and shortlist files. The original compressed files are distributed unmodified with a .pack extension. [Mozilla model repository](https://github.com/mozilla/firefox-translations-models/tree/e7957fc407441a5e3e35bbcbf9d60d9b35764618/models/base-memory) and [license](LICENSE). See the [Mozilla registry](https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/db/models.json) for additional information.
- The other entries in pairs.json refer to optional packages from [Firefox Remote Settings](https://firefox.settings.services.mozilla.com/v1/buckets/main/collections/translations-models/records). The browser retrieves those packages directly from Mozilla's attachment CDN when a language needs them. The manifest contains a file path, SHA-256 digest and byte count for each resource. Network requests reveal the requested resources and standard connection metadata to the hosting provider.

## Original compressed resources

- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/en-zh/llmaat_finetune10M_qe8_f2_ByQcSxGXQRqGi-UTxYE43g/exported/lex.50.50.enzh.s2t.bin.gz
- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/en-zh/llmaat_finetune10M_qe8_f2_ByQcSxGXQRqGi-UTxYE43g/exported/model.enzh.intgemm.alphas.bin.gz
- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/en-zh/llmaat_finetune10M_qe8_f2_ByQcSxGXQRqGi-UTxYE43g/exported/srcvocab.enzh.spm.gz
- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/en-zh/llmaat_finetune10M_qe8_f2_ByQcSxGXQRqGi-UTxYE43g/exported/trgvocab.enzh.spm.gz
- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/zh-en/cjk_retrain_base-memory_cNY_yaJCStGwnTeXgW8A5w/exported/lex.50.50.zhen.s2t.bin.gz
- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/zh-en/cjk_retrain_base-memory_cNY_yaJCStGwnTeXgW8A5w/exported/model.zhen.intgemm.alphas.bin.gz
- https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/zh-en/cjk_retrain_base-memory_cNY_yaJCStGwnTeXgW8A5w/exported/vocab.zhen.spm.gz
