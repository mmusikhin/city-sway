export const SceneKey = {
    Boot: 'Boot',
    Preloader: 'Preloader',
    City: 'City'
} as const;

export type SceneKey = (typeof SceneKey)[keyof typeof SceneKey];
