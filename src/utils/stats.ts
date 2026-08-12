export interface Stats {
    gamesPlayed: number;
    wins: number;
    currentStreak: number;
    bestStreak: number;
    totalWinningGuesses: number;
    lastCompletedDate: string | null;
}

const STATS_KEY = "busterdle-stats";

export function loadStats(): Stats {
    const raw = localStorage.getItem(STATS_KEY);

    if (!raw) {
        return {
            gamesPlayed: 0,
            wins: 0,
            currentStreak: 0,
            bestStreak: 0,
            totalWinningGuesses: 0,
            lastCompletedDate: null,
        };
    }

    return JSON.parse(raw) as Stats;
}

export function saveStats(stats: Stats) {
    localStorage.setItem(
        STATS_KEY,
        JSON.stringify(stats)
    );
}
export function isYesterday(dateString: string): boolean {
    const lastDate = new Date(`${dateString}T00:00:00Z`);

    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    return (
        lastDate.getUTCFullYear() === yesterday.getUTCFullYear() &&
        lastDate.getUTCMonth() === yesterday.getUTCMonth() &&
        lastDate.getUTCDate() === yesterday.getUTCDate()
    );
}