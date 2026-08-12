import type { Skin } from "../types/Skins";

const BUSTERDLE_START_DATE = Date.UTC(2026, 7, 11);

function seededShuffle(skins: Skin[]): Skin[] {
    const shuffled = [...skins];

    let seed = 12345;

    for (let i = shuffled.length - 1; i > 0; i--) {
        seed = (seed * 9301 + 49297) % 233280;

        const random = seed / 233280;
        const j = Math.floor(random * (i + 1));

        [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i],
        ];
    }

    return shuffled;
}

export function getDailyAnswer(skins: Skin[]): Skin | null {
    if (skins.length === 0) {
        return null;
    }

    const shuffledSkins = seededShuffle(skins);
    const puzzleNumber = getPuzzleNumber();

    const index =
        (puzzleNumber - 1) % shuffledSkins.length;

    return shuffledSkins[index];
}

export function getPuzzleNumber(): number {
    const today = new Date();

    const todayUtc = Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate()
    );

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    return (
        Math.floor(
            (todayUtc - BUSTERDLE_START_DATE) /
            millisecondsPerDay
        ) + 1
    );
}

export function getDailyImagePosition(puzzleNumber: number) {
    const x = 20 + ((puzzleNumber * 37) % 61);
    const y = 20 + ((puzzleNumber * 53) % 61);

    return {
        x,
        y,
    };
}