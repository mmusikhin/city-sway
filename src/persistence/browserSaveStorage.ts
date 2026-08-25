import type { SaveStorage } from './saveStorage';

export const browserGameSaveStorageKey = 'city-sway:game-save';
const legacyBrowserGameSaveStorageKeys = ['city-sway:game-save:v1'] as const;

export const createBrowserSaveStorage = (
    key = browserGameSaveStorageKey,
    storage = getBrowserLocalStorage(),
    legacyKeys: readonly string[] = legacyBrowserGameSaveStorageKeys
): SaveStorage => ({
    load: () => {
        if (!storage) {
            return undefined;
        }

        const currentSave = storage.getItem(key);

        if (currentSave) {
            return currentSave;
        }

        for (const legacyKey of legacyKeys) {
            const legacySave = storage.getItem(legacyKey);

            if (legacySave) {
                return legacySave;
            }
        }

        return undefined;
    },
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
