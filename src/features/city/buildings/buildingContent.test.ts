import { describe, expect, it } from 'vitest';
import {
    buildingCategoryOrder,
    buildingDefinitions,
    defaultBuildingDefinitionIdByCategory,
    getCurrentBuildingDefinitionId,
    getDefaultBuildingDefinitionForCategory
} from './buildingContent';

describe('building content', () => {
    it('defines one representative building for each Phase 9 category', () => {
        const definitionIds = buildingDefinitions.map((definition) => definition.id);

        expect(definitionIds).toEqual([
            'residential_house_small',
            'business_cafe_small',
            'civic_clinic_small',
            'decor_fountain_small'
        ]);
        expect(new Set(definitionIds).size).toBe(definitionIds.length);
        expect(buildingDefinitions.map((definition) => definition.category)).toEqual(
            buildingCategoryOrder
        );
        expect(buildingDefinitions.map((definition) => definition.footprint)).toEqual(
            buildingDefinitions.map(() => [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 1 }
            ])
        );
    });

    it('resolves the default build option for every category', () => {
        for (const category of buildingCategoryOrder) {
            expect(getDefaultBuildingDefinitionForCategory(category).id).toBe(
                defaultBuildingDefinitionIdByCategory[category]
            );
        }
    });

    it('maps the old temporary test house content id to the new residential content', () => {
        expect(getCurrentBuildingDefinitionId('test_house')).toBe('residential_house_small');
        expect(getCurrentBuildingDefinitionId('business_cafe_small')).toBe('business_cafe_small');
    });
});
