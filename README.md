# Букварь

A Russian course in the shape of an old printed primer: a placement test, then one short page a day. It installs on a phone from the browser, works without a connection, and keeps what you do on the phone and nowhere else.

- `bukvar/index.html`, `app.css`, `app.js`: the app
- `bukvar/data/`: sections, words, sentences, texts, tables, library
- `bukvar/a1/`: recordings, twelve to a file, cut by the offsets in `data/listen.json`
- `bukvar/w1/`, `bukvar/s1/`: the computer voice for words and sentences, twelve recordings to a file, listed in `data/voice.json` by a short sum of the text. A file that is online never changes, because phones keep it: new recordings go into new files
- `bukvar/sw.js`: keeps everything on the phone

Licences and sources are in `LICENSES.md`.
