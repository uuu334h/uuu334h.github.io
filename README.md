# Букварь, the working files

This branch holds what the app on `main` is made from, so that it can be changed later.

- `content/`: sections, exercises, texts, dialogues and explanations as they were written
- `work/`: scripts that check them and build the data. Order: `parse.py`, `checkbase.py`, `build.py`, `fair.py`, `words.py`, `texts.py`, `build2.py`, `gym.py`, `speak.py`, `guide.py`, then `fixes2.py` (all later corrections, can be run twice) and `pwa.py`
- `out_data/`: the finished data files
- `pwa/`: the app itself
- `tts/`: how the computer voice was recorded and checked. `code/list.py` and `sentlist.py` make the reading lists, `gen.py` and `gens.py` record, `pack.py` packs. The packs in `w1/` are on phones and never change; new recordings go into a new folder
- `test/`: the tests, run with Playwright

The dictionaries, the Tatoeba recordings and the voice model are not included. They can be downloaded again from the sources in `LICENSES.md` on `main`.
