import type { Skin } from "../types/Skins";

const STORAGE_KEY = "bubbledle-state";

export interface SavedGame {
    date: string;
    guessIds: string[];
    won: boolean;
}
export interface DailyResult {
    date: string;
    playerId: string;
    playerName: string;
    score: number;
    tries: number;
    solveTimeMs: number;
}

export function getTodayKey(): string {
    return new Date().toISOString().slice(0, 10);
}

export function getSolveStartTime(): number {
    const key = `busterdle-solve-start-${getTodayKey()}`;
    const saved = localStorage.getItem(key);

    if (saved) {
        return Number(saved);
    }

    const startTime = Date.now();
    localStorage.setItem(key, String(startTime));

    return startTime;
}

export function clearSolveStartTime() {
    const key = `busterdle-solve-start-${getTodayKey()}`;
    localStorage.removeItem(key);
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
function getDailyResultKey(): string {
    return `busterdle-result-${getTodayKey()}`;
}

export function saveDailyResult(result: DailyResult) {
    localStorage.setItem(
        getDailyResultKey(),
        JSON.stringify(result)
    );
}

export function loadDailyResult(): DailyResult | null {
    const raw = localStorage.getItem(getDailyResultKey());

    if (!raw) {
        return null;
    }

    return JSON.parse(raw) as DailyResult;
}