# City Sway - Economy

City simulation rules and starting balance, implemented as deterministic domain logic. All four economic generations use the values below. Content fields/IDs: [CONTENT_ASSETS](CONTENT_ASSETS.md); saved state: [PERSISTENCE_PLATFORM](PERSISTENCE_PLATFORM.md).

## Currency and progression

Coins are the only currency; starting capital is **600**. Population UI shows current population / civic capacity.

Charge building cost only on confirmed placement; cancelled drafts and moves/rotations cost nothing. Deletion gives no refund and discards that building's cashbox. Existing starter/legacy buildings are retained without retroactive charges. Roads and decor remain free until their prices are specified.

City level uses maximum-ever population and never decreases. Each of the four levels unlocks the matching building generation.

| Level / generation | Required population record | Tower sections |
| ---: | ---: | ---: |
| 1 | 0 | 10 |
| 2 | 60 | 15 |
| 3 | 200 | 20 |
| 4 | 600 | 25 |

## Building catalog

Twelve economic buildings. Names below are working English labels; the current UI uses Russian display names. Values below are base values before quality/access/utilization.

Residential adds potential population; civic adds capacity; business uses residents as workers and earns coins. Decor has no effect on the basic economy.

| Residential | Level | Cost | Potential population |
| --- | ---: | ---: | ---: |
| Residential House | 1 | 100 | 40 |
| Apartments | 2 | 250 | 100 |
| Residential Complex | 3 | 625 | 250 |
| Residential Tower | 4 | 1,500 | 600 |

| Civic | Level | Cost | Capacity |
| --- | ---: | ---: | ---: |
| Clinic | 1 | 120 | 80 |
| School | 2 | 300 | 200 |
| Hospital | 3 | 750 | 500 |
| City Center | 4 | 1,800 | 1,200 |

| Business | Level | Cost | Workers | Coins/min | Collect delay (min) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cafe | 1 | 200 | 40 | 10 | 1 |
| Shop | 2 | 500 | 100 | 25 | 2 |
| Office Center | 3 | 1,250 | 250 | 62.5 | 3 |
| Business Center | 4 | 3,000 | 600 | 150 | 4 |

Keep fractional income internally; UI may round. Collection delays remain provisional pending balance confirmation.

## Construction quality

Every economic building uses Tower construction. Section counts follow generation and need not match visible sprite floors.

`score = placed-section ratio * average placement accuracy`

| Score | Stars | Efficiency |
| --- | ---: | ---: |
| <50% | 1 | 0.6 |
| 50% to <80% | 2 | 0.8 |
| >=80% | 3 | 1.0 |

The building appears even after failed/incomplete construction, with at least one star. Players see stars, not efficiency percentages. Multiply residential potential, civic capacity, and both business worker demand and income by efficiency.

Until Tower construction arrives, a missing per-instance quality means three stars. Simulation already accepts one, two, or three stars; calculating quality from a Tower result belongs to City Construction.

## Road access and simulation

A normal building is active when any footprint cell shares an edge with a road cell. Disconnected buildings provide no population, capacity, worker demand, income, or other city-stat benefit. They retain the building and quality, resume when connected, and show a need-road icon nearby.

Road access is derived from city layout. With sums over active buildings and quality-adjusted values:

```text
population = min(total residential potential, total civic capacity)
population record = max(previous record, population)
business utilization = min(1, population / total business worker demand)
business income/min = base income/min * quality efficiency * utilization
```

All active businesses share utilization. Handle zero worker demand without division by zero.

## Accrual and collection

- Each business accrues continuously while the game is open or closed.
- Cashbox cap = current income/min * 240 (four hours). Production stops at the cap until collection.
- Income starts immediately; the collect icon appears after the business-specific delay.
- Tap a business coin icon to collect its cashbox; `Collect All` collects from businesses where collection is available.
- Collection resets the affected cashbox to zero and restarts its icon delay.
- A small fill indicator shows stored coins / cashbox cap; numeric amounts need not remain visible.

Simulation settles elapsed income before a confirmed layout/quality change, then derives the new rates. A reduced cap or lost road access never removes earned coins: production pauses while stored coins exceed the new cap. Stored coins remain collectible after the delay even while disconnected. The delay uses wall-clock time from business creation or the last collection, including time offline or disconnected. Backward clock changes never rewind accrual or collection timestamps.

New and migrated cities start their economy clock on first simulation, without retroactive income. City UI displays currency, statistics, cashbox availability and single/all collection. Locked catalog entries show the required level/population record; unaffordable entries show the missing coins. Level increases produce an unlock notice. Selected buildings show quality stars and road-access effects.
