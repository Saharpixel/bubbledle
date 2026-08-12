import type { Skin } from "../types/Skins";

const STORAGE_KEY = "bubbledle-state";

export interface SavedGame {
    date: string;
    guessIds: string[];
    won: boolean;
}

export function getTodayKey() {
    const now = new Date();

    return `${now.getUTCFullYear()}-${now.getUTCMonth() + 1}-${now.getUTCDate()}`;
}

export function saveGame(guesses: Skin[], won: boolean) {
    const data: SavedGame = {
        date: getTodayKey(),
        guessIds: guesses.map((guess) => guess.id),
        won,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadSavedGame(): SavedGame | null {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
        return null;
    }

    const data = JSON.parse(raw) as SavedGame;

    if (data.date !== getTodayKey()) {
        return null;
    }

    return data;
}