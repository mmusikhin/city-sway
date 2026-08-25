export type SaveStorage = {
    load(): string | undefined;
    save(serializedSave: string): void;
};
