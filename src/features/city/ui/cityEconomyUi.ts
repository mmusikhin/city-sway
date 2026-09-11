import type { Cameras, GameObjects } from 'phaser';
import { buildingDefinitions } from '../buildings/buildingContent';
import type {
    BuildingCategory,
    BuildingDefinition,
    PlacedBuilding
} from '../buildings/buildingTypes';
import { cityLevels, type getCityStatistics } from '../simulation/cityEconomy';

export type CityStatistics = ReturnType<typeof getCityStatistics>;
export type CityUiMode =
    | 'idle'
    | 'buildingCatalog'
    | 'buildingSelected'
    | 'buildingEditing'
    | 'roadEditing';
const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
export const formatCityNumber = (value: number) => number.format(value);
const icon = (name: string) =>
    `<img src="assets/ui/city/economy/${name}.png" alt="" draggable="false">`;
const escapeHtml = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
const categories: Record<BuildingCategory, string> = {
    residential: 'Жильё',
    business: 'Бизнес',
    civic: 'Городские службы',
    decor: 'Украшения'
};

export const getBuildingPurchaseMessage = (
    definition: BuildingDefinition,
    stats: CityStatistics
) => {
    const economy = definition.economy;
    if (!economy) return '';
    if (stats.level < economy.level) {
        const threshold = cityLevels.find(
            (level) => level.level === economy.level
        )?.populationRecord;
        return `Нужен уровень ${economy.level}${threshold === undefined ? '' : ` · рекорд ${threshold} жителей`}`;
    }
    return stats.coins < economy.cost
        ? `Не хватает ${formatCityNumber(economy.cost - stats.coins)} монет`
        : '';
};

const buildingEffect = (definition: BuildingDefinition) => {
    const economy = definition.economy;
    if (!economy) return 'Украшение города';
    if (definition.category === 'residential') return `До ${economy.population} жителей`;
    if (definition.category === 'civic') return `Вместимость: ${economy.capacity}`;
    return `${economy.workers} работников · ${formatCityNumber(economy.incomePerMinute ?? 0)} монет/мин`;
};

type CityUiSnapshot = {
    stats: CityStatistics;
    mode: CityUiMode;
    category: BuildingCategory;
    selected?: PlacedBuilding;
    selectedDefinition?: BuildingDefinition;
    validPlacement: boolean;
};

// DOM presentation only: all transactions stay in the scene/domain. No UI framework.
export class CityEconomyUi {
    private readonly root = document.createElement('div');
    private readonly toolbar: HTMLElement;
    private readonly panel: HTMLElement;
    private readonly notice: HTMLElement;
    private readonly coins: HTMLElement;
    private readonly population: HTMLElement;
    private readonly populationBar: HTMLProgressElement;
    private readonly level: HTMLElement;
    private readonly collect: HTMLButtonElement;
    private readonly markers = new Map<string, HTMLElement>();
    private panelKey = '';
    private statsOpen = false;
    private lastLevel?: number;
    private noticeUntil = 0;
    private snapshot?: CityUiSnapshot;

    constructor(
        private readonly actions: {
            build: (id: string) => void;
            collect: (id?: string) => void;
            close: () => void;
        }
    ) {
        this.root.className = 'city-ui';
        this.root.innerHTML = `<header class="city-hud" aria-label="Показатели города">
            <div class="city-level">${icon('level')}<b data-level></b></div>
            <div class="city-coins">${icon('coin')}<b data-coins></b></div>
            <div class="city-population">${icon('population')}<span><b data-population></b><progress data-population-bar max="1" value="0" aria-label="Население и вместимость"></progress></span></div>
            <div class="city-hud-actions"><button type="button" data-collect title="Собрать всё" aria-label="Собрать всё">${icon('collect-all')}</button><button type="button" data-statistics title="Статистика" aria-label="Статистика" aria-expanded="false">${icon('statistics')}</button></div>
        </header><section class="city-panel" hidden></section><div class="city-notice" role="status" hidden></div>`;
        this.toolbar = this.root.querySelector('.city-hud') as HTMLElement;
        this.panel = this.root.querySelector('.city-panel') as HTMLElement;
        this.notice = this.root.querySelector('.city-notice') as HTMLElement;
        this.coins = this.root.querySelector('[data-coins]') as HTMLElement;
        this.population = this.root.querySelector('[data-population]') as HTMLElement;
        this.populationBar = this.root.querySelector('[data-population-bar]') as HTMLProgressElement;
        this.level = this.root.querySelector('[data-level]') as HTMLElement;
        this.collect = this.root.querySelector('[data-collect]') as HTMLButtonElement;
        this.root.addEventListener('click', this.handleClick);
        this.root.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.closePanel();
                event.stopPropagation();
            }
        });
        document.getElementById('game-container')?.append(this.root);
    }

    private readonly handleClick = (event: MouseEvent) => {
        const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
        if (!button || button.disabled) return;
        if (button.hasAttribute('data-statistics')) {
            this.statsOpen = !this.statsOpen;
            this.panelKey = '';
            if (this.snapshot) this.update(this.snapshot);
        } else if (button.hasAttribute('data-collect')) this.actions.collect();
        else if (button.dataset.collectBuilding)
            this.actions.collect(button.dataset.collectBuilding);
        else if (button.dataset.build) this.actions.build(button.dataset.build);
        else if (button.hasAttribute('data-close')) this.closePanel();
    };

    closePanel() {
        if (this.statsOpen) this.statsOpen = false;
        else this.actions.close();
        this.panelKey = '';
        if (this.snapshot) this.update(this.snapshot);
    }

    closeStatisticsFromWorldTap() {
        if (!this.statsOpen) return false;
        this.statsOpen = false;
        this.panelKey = '';
        if (this.snapshot) this.update(this.snapshot);
        return true;
    }

    showMessage(message: string) {
        this.notice.textContent = message;
        this.notice.hidden = false;
        this.noticeUntil = Date.now() + 4500;
    }

    update(snapshot: CityUiSnapshot) {
        if (this.snapshot?.mode !== snapshot.mode) this.statsOpen = false;
        this.snapshot = snapshot;
        const { stats, mode, category, selected, selectedDefinition, validPlacement } = snapshot;
        if (this.lastLevel !== undefined && stats.level > this.lastLevel)
            this.showMessage(`Уровень ${stats.level}! Открыты новые здания.`);
        this.lastLevel = stats.level;
        if (Date.now() >= this.noticeUntil) this.notice.hidden = true;
        this.coins.textContent = formatCityNumber(stats.coins);
        this.population.textContent = `${formatCityNumber(stats.population)} / ${formatCityNumber(stats.capacity)}`;
        this.populationBar.max = Math.max(1, stats.capacity);
        this.populationBar.value = Math.min(stats.population, stats.capacity);
        this.level.textContent = String(stats.level);
        this.collect.disabled = !stats.buildings.some((building) => building.canCollect);
        this.toolbar
            .querySelector('[data-statistics]')
            ?.setAttribute('aria-expanded', String(this.statsOpen));
        this.updateMarkers(stats, mode);

        const data = stats.buildings.find((b) => b.instanceId === selected?.instanceId);
        const cashboxLabel = this.panel.querySelector('[data-cashbox]');
        if (cashboxLabel && data)
            cashboxLabel.textContent = `Касса: ${formatCityNumber(data.storedCoins)} / ${formatCityNumber(data.cashboxCap)}`;
        // Keep DOM/focus stable between changes (cashboxes update at display precision).
        const key = JSON.stringify([
            mode,
            category,
            selected,
            validPlacement,
            this.statsOpen,
            stats.coins,
            stats.level,
            stats.population,
            stats.capacity,
            stats.potentialPopulation,
            stats.buildings.filter((building) => !building.hasRoadAccess).length,
            stats.populationRecord,
            stats.workers,
            stats.incomePerMinute,
            data && { ...data, storedCoins: undefined }
        ]);
        if (key === this.panelKey) return;
        this.panelKey = key;
        const focusedAction = (document.activeElement as HTMLElement | null)?.dataset;
        const scrollTop = this.panel.scrollTop;
        const previousCatalogScroll = this.panel.querySelector('.city-catalog')?.scrollLeft ?? 0;
        let title = '';
        let content = '';
        if (this.statsOpen) {
            title = 'Статистика города';
            const next = cityLevels.find((entry) => entry.level === stats.level + 1);
            content = `<dl class="city-statistics">${[
                ['Население', formatCityNumber(stats.population)],
                ['Мест в жилье', formatCityNumber(stats.potentialPopulation)],
                ['Вместимость служб', formatCityNumber(stats.capacity)],
                ['Рекорд населения', formatCityNumber(stats.populationRecord)],
                ['Нужно работников', formatCityNumber(stats.workers)],
                ['Загрузка бизнеса', `${Math.round(stats.utilization * 100)}%`],
                ['Доход в минуту', formatCityNumber(stats.incomePerMinute)],
                [
                    'Зданий без дороги',
                    String(stats.buildings.filter((b) => !b.hasRoadAccess).length)
                ]
            ]
                .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
                .join('')}</dl>
            <p>${next ? `До уровня ${next.level}: ещё ${formatCityNumber(Math.max(0, next.populationRecord - stats.populationRecord))} к рекорду населения` : 'Достигнут максимальный уровень'}</p>
            ${stats.potentialPopulation > stats.capacity ? '<p class="city-warning">Не хватает вместимости: постройте городские службы и подключите их к дороге.</p>' : ''}
            ${stats.workers > stats.population ? '<p class="city-warning">Не хватает жителей для полной загрузки бизнеса.</p>' : ''}`;
        } else if (mode === 'buildingCatalog') {
            title = categories[category];
            content = `<div class="city-catalog">${buildingDefinitions
                .filter((d) => d.category === category)
                .map((definition) => {
                    const reason = getBuildingPurchaseMessage(definition, stats);
                    const locked = (definition.economy?.level ?? 1) > stats.level;
                    return `<article class="city-building-card"><img class="city-building-preview" src="${definition.asset.path}" alt="" draggable="false"><h3>${definition.name}</h3><p>${buildingEffect(definition)}</p><span class="city-price">${icon('coin')}${formatCityNumber(definition.economy?.cost ?? 0)}</span><button type="button" data-build="${definition.id}" ${reason ? 'disabled' : ''}>${locked ? icon('lock') : ''}${locked ? `Уровень ${definition.economy?.level}` : 'Построить'}</button>${reason ? `<small class="city-warning">${reason}</small>` : ''}</article>`;
                })
                .join('')}</div>`;
        } else if (mode === 'buildingSelected' && selected && selectedDefinition) {
            title = selectedDefinition.name ?? selectedDefinition.id;
            const stars = selected.quality ?? 3;
            content = `<div class="city-selected"><img class="city-selected-preview" src="${selectedDefinition.asset.path}" alt=""><div>
                ${selectedDefinition.economy ? `<div class="city-stars" aria-label="Качество: ${stars} из 3">${[1, 2, 3].map((star) => icon(star <= stars ? 'star' : 'star-empty')).join('')}</div>` : ''}
                <p>${buildingEffect(selectedDefinition)}</p>
                ${
                    data
                        ? `${data.hasRoadAccess ? '' : '<p class="city-warning">Нужна дорога — здание не работает</p>'}
                    ${selectedDefinition.category === 'residential' ? `<p>Активных мест: ${formatCityNumber(data.population)}</p>` : ''}
                    ${selectedDefinition.category === 'civic' ? `<p>Активная вместимость: ${formatCityNumber(data.capacity)}</p>` : ''}
                    ${data.isBusiness ? `<p>Доход: ${formatCityNumber(data.incomePerMinute)} монет/мин</p><p data-cashbox>Касса: ${formatCityNumber(data.storedCoins)} / ${formatCityNumber(data.cashboxCap)}</p><button type="button" data-collect-building="${escapeHtml(selected.instanceId)}" ${data.canCollect ? '' : 'disabled'}>${data.canCollect ? 'Собрать доход' : `Сбор каждые ${data.collectDelayMinutes} мин`}</button>` : ''}`
                        : '<p>Новое здание: оплата после подтверждения.</p>'
                }
            </div></div>`;
        }
        this.panel.hidden = !title;
        this.panel.classList.toggle(
            'city-panel-catalog',
            mode === 'buildingCatalog' && !this.statsOpen
        );
        this.panel.innerHTML = title
            ? `<div class="city-panel-heading"><h2>${title}</h2><button type="button" data-close aria-label="Закрыть">×</button></div>${content}`
            : '';
        this.panel.scrollTop = scrollTop;
        const catalog = this.panel.querySelector('.city-catalog');
        if (catalog) catalog.scrollLeft = previousCatalogScroll;
        if (focusedAction?.collectBuilding)
            this.panel
                .querySelector<HTMLButtonElement>('[data-collect-building]')
                ?.focus({ preventScroll: true });
    }

    private updateMarkers(stats: CityStatistics, mode: CityUiMode) {
        const live = new Set(stats.buildings.map((b) => b.instanceId));
        for (const [id, marker] of this.markers) {
            if (!live.has(id)) {
                marker.remove();
                this.markers.delete(id);
            }
        }
        for (const building of stats.buildings) {
            let marker = this.markers.get(building.instanceId);
            if (!marker) {
                marker = document.createElement('div');
                marker.className = 'city-world-marker';
                marker.innerHTML = `<span class="city-road-warning" title="Нужна дорога" role="img" aria-label="Нужна дорога">${icon('need-road')}</span><button type="button" aria-label="Собрать доход">${icon('coin')}</button><progress max="1" aria-label="Заполнение кассы"></progress>`;
                const button = marker.querySelector('button') as HTMLButtonElement;
                button.dataset.collectBuilding = building.instanceId;
                this.root.prepend(marker);
                this.markers.set(building.instanceId, marker);
            }
            marker.hidden = mode === 'buildingEditing' || mode === 'roadEditing';
            (marker.querySelector('.city-road-warning') as HTMLElement).hidden =
                building.hasRoadAccess;
            (marker.querySelector('button') as HTMLButtonElement).hidden = !building.canCollect;
            const progress = marker.querySelector('progress') as HTMLProgressElement;
            progress.hidden = !building.isBusiness;
            progress.value =
                building.cashboxCap > 0
                    ? Math.min(1, building.storedCoins / building.cashboxCap)
                    : building.storedCoins > 0
                      ? 1
                      : 0;
        }
    }

    positionMarkers(sprites: readonly GameObjects.Image[], camera: Cameras.Scene2D.Camera) {
        for (const sprite of sprites) {
            const marker = this.markers.get(sprite.name);
            if (!marker) continue;
            const bounds = sprite.getBounds();
            const x =
                camera.x +
                camera.width / 2 +
                (bounds.centerX - camera.scrollX - camera.width / 2) * camera.zoom;
            const y =
                camera.y +
                camera.height / 2 +
                (bounds.top - camera.scrollY - camera.height / 2) * camera.zoom;
            marker.style.left = `${x}px`;
            marker.style.top = `${y - 8}px`;
        }
    }

    destroy() {
        this.root.remove();
        this.markers.clear();
    }
}
