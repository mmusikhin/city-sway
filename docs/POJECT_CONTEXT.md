City Sway:
- Phaser + TypeScript + Vite.
- Первая игра разработчика, архитектура должна оставаться простой.
- Главный режим — изометрический город.
- Второй режим — Tower.
- Construction и Endless используют один Tower engine.
- 4 типа зданий: residential, business, civic, decor.
- Residential → population.
- Civic → population capacity.
- Population → business utilization.
- Business → income.
- Все здания изначально 1x1, но footprint должен поддерживаться архитектурно.
- Mobile portrait, desktop landscape, одна игровая логика.
- Здания рендерятся в Blender в PNG/WebP.
- Контент data-driven.
- Persistent state не содержит Phaser objects.
- Saves versioned + migrations.
- Platform SDKs изолированы.
- Целевые платформы: Yandex, VK, RuStore, Huawei.
- Платная монетизация преимущественно косметическая.
- Реклама добровольная rewarded.
- Разработка идёт маленькими этапами по ROADMAP.

Current development state:
- Phase: ...
- Last completed task: ...
- Current task: ...
- Important unresolved decisions: ...