# Signal Shift

Does highlighting a target pattern improve response time without increasing errors? Run a paired experiment in your browser.

[Showcase](https://prashant-ambati.github.io/Prashant-ambati/showcases/signal-shift/) · **[Open live app](https://prashant-ambati.github.io/signal-shift/)** · [Model](model.mjs) · [Tests](model.test.mjs) · [Reference CSV](reference.csv)

**[Try the decision analysis](https://prashant-ambati.github.io/signal-shift/#research)** · [C++ reference](kernel.hpp) · [Benchmark](bench.csv)

## Does the speed advantage survive a missed target?

In the synthetic example, cueing saves **204.75 ms** on average in target-present trials before penalties. The cued condition has one extra error in four pairs. Its advantage vanishes at a penalty of 819 ms and becomes a 295.25 ms disadvantage at 2,000 ms. The default penalty is illustrative. No actual participants are represented by these example values.

### Paired decision analysis

The original median analysis conditions on both answers being correct. The added analysis retains every complete pair and separates target-present from target-absent trials. Loss equals elapsed milliseconds plus the chosen cost once per error, including timeouts. Gain equals mean plain loss minus mean cued loss. Incomplete pairs are excluded. The slider changes the loss function only.

The two-sided exact McNemar calculation doubles the smaller binomial tail over discordant pairs and caps the result at one. With no discordant pairs it returns one. The null assumes equally likely error directions and independent pairs. Repeated trials by one person may violate independence. Small sessions have low power. The example also shows a 228.25 ms difference in the visually identical absent trials, a warning against attributing all of the observed speed gap to the cue.

The JS calculation uses a recurrence for binomial probabilities. C++ reads the raw fixture and sums log-factorial terms independently. Comparison covers 51 penalty settings in two target strata. User sessions remain local and are never included in benchmarks.

![Decision analysis at the default settings](analysis.png)

## Validation

Run `make test` with a C++20 compiler, Make and Node 20+. The parity check compares 1,020 numeric output cells against a separate native implementation at absolute tolerance 1e−9. This checks numerical consistency, not field validity. Run `make bench` for the native sweep.

On an Apple M2 with Apple Clang 17 and -O3, the median was 18.28 microseconds for a complete 102-row sweep. The benchmark reads the inputs once and discards one warm-up batch. It times eleven batches of 100 sweeps, including result allocation and a checksum. Each batch is divided by 100. Input parsing, network access and browser rendering are excluded. Times are machine-specific.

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

## Browser workspace

Use the run library to save up to 12 reports in this browser and compare them side by side. Export a current run as CSV or JSON, or import a JSON report from this app. Reports include entered text and results. Review them before sharing. Uploaded image pixels are excluded.
