# Signal Shift

Does highlighting a target pattern improve response time without increasing errors? Run a paired experiment in your browser.

**[Open live demo](https://prashant-ambati.github.io/signal-shift/)** · [Model](model.mjs) · [Tests](model.test.mjs) · [Reference CSV](reference.csv)

![Interactive dashboard](preview.png)

Independent educational project aligned with [IM61003 · Human Factors Engineering](https://erp.iitkgp.ac.in/ERPWebServices/curricula/CurriculaSubjectsList.jsp?curr_type=NEW&splCode=SE&stuType=PG) at IIT Kharagpur. No institutional endorsement.

Choose 16, 32 or 48 trials. Identify 81 among 18s using P and A or the buttons. A four-second deadline follows a 450 ms interval. Hiding the tab ends the session. The example is a deterministic synthetic fixture and is never pooled with participant responses.

## Experimental design

Each block has four pairs balancing target presence and which layout appears first. The two trials share presence, with different target positions when present. A visible target receives both a border and a color cue in the cued layout. Target-absent displays are physically identical and act as a negative control. Pair order is randomized within each block. Each first presentation appears in the first half of a block. Repeat presentations are shuffled in the second half with at least one intervening trial per pair. Practice, device type and response errors can bias the result.

The primary measure is the median of plain minus cued time in pairs with two correct responses. Positive values favor the cue. A seeded 4,000-resample paired percentile interval appears from six valid pairs. It describes within-session variation only. The fixture gives 231 ms across seven valid pairs. This is a software check, not an empirical effect.

CSV fields are session seed, pair number, layout, zero-based target cell (−1 absent), response (1 present, 0 absent, −1 timeout) and elapsed milliseconds. Partial sessions can be exported. Session data is never sent to an application server.

## Reproduce

Run with Node 20+ and Python 3. No npm dependencies or API keys.

```sh
node --test
node report.mjs > reproduced.csv
diff -u reference.csv reproduced.csv
python3 -m http.server 8000
```

Open http://localhost:8000. The browser and command line use the same analysis module. Floating-point results can vary in the last digits.
