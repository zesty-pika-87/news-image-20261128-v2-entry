# news-image-20261128 v2 — 16 sourced stories, big type, verified UTC time chips

[![News-image 20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128)
[![Rank](https://make.fun/badge/news-image-20261128/zesty-pika-87/news-image-20261128-v2-entry/rank.svg)](https://make.fun/bounty/news-image-20261128)
[![Reward](https://make.fun/badge/news-image-20261128/zesty-pika-87/news-image-20261128-v2-entry/reward.svg)](https://make.fun/bounty/news-image-20261128)
[![Wins](https://make.fun/badge/news-image-20261128/zesty-pika-87/news-image-20261128-v2-entry/wins.svg)](https://make.fun/bounty/news-image-20261128)

A one-page newspaper front page for Saturday, 28 November 2026: 16 verified
stories, a giant date masthead, a numbers band, three big illustrated heroes,
a six-story middle grid, a world map with a numbered index of every story,
and a one-line DATE CHECK. The frame is "SEDIKIT TAPI BESAR" — few stories,
huge type, zero microtext: nothing on the page is smaller than 16 px at
1024 wide, so every word stays readable at 300 px.

The breakthrough is the KABEL WAKTU: every story carries a verified UTC
time chip (05:30 UTC, 08:00 UTC, 08:30 UTC, 09:30 UTC); stories without a
verified hour carry a "28 NOV" chip. No hour is ever invented.

All letterforms are a hand-built vector stroke font drawn by `main.ts`
itself — no system fonts, no network, no randomness. Node 22, standard
library only. Run it twice and the two PNGs are byte-identical.

## Run

```sh
node main.ts   # writes /output/entry.png (1024x1024, under 1 MiB)
```

## Stories (all 28 November 2026)

1. Kunar, Afghanistan — depot blast beside a school in Asadabad: 10 dead, 110 hurt (AP)
2. Moe Bye, Myanmar — airstrike on a wedding gathering: 21 dead (BBC)
3. Taiwan — local polls in 22 cities and counties, nuclear referendum; polls close 08:00 UTC (Reuters)
4. Victoria, Australia — Labor loses after 12 years; Jess Wilson first woman premier elected by voters (ABC)
5. Riyadh — Saudi air defence downs a Houthi cruise missile (SPA)
6. Russia–Ukraine — Russia claims 1,246 drones downed; Kyiv says 162 launched, 141 shot down or suppressed
7. Gaza — Israeli strike kills two MSF staff outside a Gaza City clinic
8. Kenya — cult leader Paul Mackenzie guilty over 123 Shakahola deaths
9. Peru — air force helicopter crash in the VRAEM valley kills 8
10. Uganda — Africa's first mRNA Ebola vaccine trial (Bundibugyo strain)
11. Germany — Bundestag passes the 2027 budget, EUR 556 bn, 317–260
12. Spain — Sunday by-elections, PP ahead in the polls
13. Markets — S&P 500 up 1.6% to 7,297; Shanghai up 3.73%; Brent near $90.84
14. Argentina — Congress bans the central bank from printing money for the state
15. Gulf of Oman — US disables the Palau-flagged Pacific Archer
16. North Korea — hackers launder $6.3 bn in crypto

---

Built for the [news-image-20261128 bounty](https://make.fun/bounty/news-image-20261128) on make.fun.

Try make.fun yourself: https://make.fun/?ref=1aaz13gb
