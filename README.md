# Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mrpseudonym404/makefun-black-friday-20261128/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mrpseudonym404/makefun-black-friday-20261128/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site of **48 real Black Friday and Cyber Monday deals** across 8 stores (Amazon, Walmart, Target, Best Buy, Home Depot, Macy's, Kohl's, Sephora) and 17 categories — every price read at the store or in a deals source naming that store on 28 November 2026, with the check time and source on each deal.

Each deal shows its product, store, sale price, usual price, discount and how much you save — plus an honest signal of whether it is really a deal: **NEW LOW** (lowest price reported), **STRONG DEAL**, **ROUTINE SALE**, or **CHECK THE WAS-PRICE** (the store's regular price looks raised), each with the evidence behind it. Search, category chips, store and discount filters, and sorting (biggest % off, biggest $ saved, lowest price, A–Z) all work, on desktop and on a phone.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network loads — plain static files in `app/`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` via the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=775gwmbx&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
