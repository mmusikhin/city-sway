import type { SaveStorage } from './saveStorage';

export const browserGameSaveStorageKey = 'city-sway:game-save:v1';

export const createBrowserSaveStorage = (
    key = browserGameSaveStorageKey,
    storage = getBrowserLocalStorage()
): SaveStorage => ({
    load: () => storage?.getItem(key) ?? undefined,
    save: (serializedSave) => {
        storage?.setItem(key, serializedSave);
    }
});

const getBrowserLocalStorage = (): Storage | undefined => {
    try {
        return globalThis.localStorage;
    } catch {
        return undefined;
    }
};
