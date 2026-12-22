Pedro Organiza landing page — localization patch
=================================================

Single canonical English index.html with 75 semantic translation keys,
Spanish and German dictionaries, dynamic language navigation and English
fallback. The original English HTML is the canonical dictionary. To add
Japanese or Chinese, create a dictionary in i18n/ and register it in
i18n/index.js (optionally set a localized contact page; otherwise the
existing embedded contact section is used).

The exact source HTML supplied for this patch is identified in
EXPECTED_SOURCE_SHA256. Apply only after it matches your current index.html.
The archive contains only index.html and i18n/*.js (plus this README and
checksum). Existing assets, styles, scripts, standalone contact pages,
old de.html/es.html and the application are not included or modified.

To install, extract privately, verify the checksum from the site root,
back up the current index, then copy index.html and i18n/. The site must
be served over HTTP(S), because the dictionary loader uses JS modules.

Language URLs: index.html, index.html?lang=es, index.html?lang=de.
Unsupported languages and failed dictionary loads fall back to English.
Missing translation keys retain their original English text.

The original minified Miau script is imported after language selection,
so its existing translated dismissal label is evaluated in the correct
language. The new page deliberately preserves original form controls
(including their disabled state), all CSS, screenshot assets and modal.

No changes to legacy language pages are made here. After local review,
redirect or update those paths separately to preserve bookmarks.
