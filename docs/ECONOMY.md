# City Sway - Economy

Economy code should be added later as deterministic City domain logic, not inside Phaser scene callbacks or UI components.

## Core Economy

The player has two main city economy values:

- coins: the only currency;
- population: shown as current population / population capacity, for example `180 / 240`.

The starting capital is `600` coins.

There is no separate player level for now. New building generations unlock by population:

| Population | Unlocked generation |
| ---: | --- |
| 0 | Generation 1 |
| 60 | Generation 2 |
| 200 | Generation 3 |
| 600 | Generation 4 |

## Building Categories

The economy uses three active building categories plus decor:

| Category | Role |
| --- | --- |
| Residential | Adds potential population. |
| Civic | Adds population capacity. |
| Business | Requires population as workers and generates coins. |
| Decor | Visual only; no economy effect in the basic loop. |

At the start, the economy content plan has `12` economic buildings: `4` residential, `4` civic, and `4` business.

## Building Catalog

These are working English content names. Stable content IDs should be chosen when the real content pipeline is implemented.

### Residential Buildings

| Building | Unlock | Cost | Base potential population | Tower sections |
| --- | ---: | ---: | ---: | ---: |
| Residential House | Start | 100 | +40 | 10 |
| Apartments | Population 60 | 250 | +100 | 15 |
| Residential Complex | Population 200 | 625 | +250 | 20 |
| Residential Tower | Population 600 | 1,500 | +600 | 25 |

### Civic Buildings

| Building | Unlock | Cost | Base population capacity | Tower sections |
| --- | ---: | ---: | ---: | ---: |
| Clinic | Start | 120 | +80 | 10 |
| School | Population 60 | 300 | +200 | 15 |
| Hospital | Population 200 | 750 | +500 | 20 |
| City Center | Population 600 | 1,800 | +1,200 | 25 |

### Business Buildings

| Building | Unlock | Cost | Base workers | Base income | Tower sections |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cafe | Start | 200 | 40 | 10 coins/min | 10 |
| Shop | Population 60 | 500 | 100 | 25 coins/min | 15 |
| Office Center | Population 200 | 1,250 | 250 | 62.5 coins/min | 20 |
| Business Center | Population 600 | 3,000 | 600 | 150 coins/min | 25 |

The UI may display rounded income values, for example `63 coins/min` for the Office Center, but the economy should keep the exact internal value `62.5`.

## Tower Construction

Every economic building is constructed through the shared Tower mini-game.

The number of tower mini-game sections depends on the building generation:

| Generation | Sections |
| ---: | ---: |
| 1 | 10 |
| 2 | 15 |
| 3 | 20 |
| 4 | 25 |

Tower sections do not have to match the number of visible floors in the final city sprite.

## Construction Quality

Construction produces a star quality:

| Result score | Stars | Economy efficiency |
| ---: | ---: | ---: |
| Less than 50% | 1 star | 60% |
| 50-79% | 2 stars | 80% |
| 80% or higher | 3 stars | 100% |

The player sees stars, not the hidden percentage multiplier.

Internal construction score:

```text
construction score = placed section ratio * average placement accuracy
```

Even if construction fails and the player does not place all sections, the building still appears in the city with at least `1 star`.

## Quality Multipliers

Actual building output is:

```text
actual stat = base stat * quality efficiency
```

Residential example, using Residential House:

| Stars | Potential population |
| ---: | ---: |
| 1 star | +24 |
| 2 stars | +32 |
| 3 stars | +40 |

Civic example, using Clinic:

| Stars | Population capacity |
| ---: | ---: |
| 1 star | +48 |
| 2 stars | +64 |
| 3 stars | +80 |

For business buildings, quality scales both worker demand and income.

Business example, using Cafe:

| Stars | Workers | Income |
| ---: | ---: | ---: |
| 1 star | 24 | 6 coins/min |
| 2 stars | 32 | 8 coins/min |
| 3 stars | 40 | 10 coins/min |

## Population

Residential buildings create potential population. Civic buildings define how many people the city can support.

```text
population = min(total active residential potential, total active civic capacity)
```

Only road-connected buildings are active.

## Business Utilization

Residents are the workers for business buildings.

```text
business utilization = min(100%, population / total active business worker demand)
```

Example:

```text
population = 120
total active business worker demand = 200
business utilization = 60%
```

Each active business receives the same utilization percentage.

```text
actual business income = base income * quality efficiency * business utilization
```

Because business worker demand also scales with quality, total worker demand should use the quality-adjusted worker value.

## Business Income

Business income accumulates continuously, not as discrete timed payouts. It should accumulate while the game is open and while the game is closed.

Cafe example at `3 stars`:

| Elapsed real time | Accumulated coins |
| ---: | ---: |
| 1 minute | 10 |
| 10 minutes | 100 |
| 1 hour | 600 |

## Business Cashbox Cap

Each business can store at most `4 hours` of real-time income.

```text
maximum cashbox = current income per minute * 240
```

Cafe example at `3 stars`:

```text
10 coins/min * 240 = 2,400 coins
```

| Elapsed real time | Cashbox |
| ---: | ---: |
| 2 hours | 1,200 |
| 4 hours | 2,400 |
| 10 hours | 2,400 |

When the cashbox is full, the business stops producing more income until the player collects it.

## Collection Icon Delay

Income starts accumulating immediately, but the collect icon should appear only after a delay.

| Business | Collect icon appears after |
| --- | ---: |
| Cafe | 1 minute |
| Shop | 2 minutes |
| Office Center | 3 minutes |
| Business Center | 4 minutes |

After collection, the cashbox resets to `0`, and the icon delay starts again.

Open balance note: the original draft also had a collect-icon column in the business catalog with conflicting values. This document uses the dedicated collect-icon timing table above until the balance is confirmed.

## Cashbox Indicator

Each business should have a small visual cashbox-fill indicator, similar in purpose to resource indicators in Clash of Clans.

It represents:

```text
stored coins / four-hour maximum cashbox
```

The city UI does not need to show the numbers all the time. A small bar, ring, or similar fill indicator is enough.

Expected behavior:

| Fill | Meaning |
| ---: | --- |
| 0% | Empty cashbox. |
| 50% | Half full. |
| 100% | Full cashbox. |

## Collecting Coins

The player can collect coins in two ways:

- tap the coin icon above a specific business to collect only that business cashbox;
- use `Collect All` to collect from every business where collection is currently available.

After collection, the affected cashboxes reset to `0`.

## Road Access

The project rule remains: a normal building must have road access to provide economy value.

A building has road access when at least one of its footprint cells is edge-adjacent to a road cell.

Without road access:

| Building type | Economy output |
| --- | --- |
| Residential | 0 population. |
| Civic | 0 population capacity. |
| Business | 0 income. |

The building and its star quality remain in the city. After the player connects the building to a road, the building starts working again.

UI should show a clear need-road icon near disconnected buildings so the player understands that they should build a road next to the building or move the building closer to an existing road.

Road access is derived from placed buildings and placed roads. It should not be persisted unless a future requirement explicitly needs cached road-access state.

## Implementation Notes

When this economy is implemented, keep the deterministic economy rules outside Phaser rendering and input code.

Persistent state will likely need:

- construction quality or star result for economic buildings;
- per-business stored coins or enough timestamp data to reconstruct stored coins;
- the last collection/accrual timestamp for offline income;
- unlocked or constructed building data through stable content IDs.

Derived values should usually stay out of saves:

- current population;
- current business utilization;
- road-access status;
- need-road warning status;
- current income per minute.

These values can be recalculated from placed buildings, construction quality, roads, and time.
