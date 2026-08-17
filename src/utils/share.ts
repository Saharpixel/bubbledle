import type { Skin } from "../types/Skins";

const rarityRank = {
    Common: 0,
    Rare: 1,
    Epic: 2,
    Legendary: 3,
};

export function buildShareText(
    guesses: Skin[],
    answer: Skin,
    won: boolean,
) {
        const rows = [...guesses].reverse().map((guess) => {
        const cells = [];

        cells.push(
            guess.skin === answer.skin ? "🟩" : "🟥"
        );

        cells.push(
            guess.buster === answer.buster ? "🟩" : "🟥"
        );

        cells.push(
            rarityRank[guess.rarity] === rarityRank[answer.rarity]
                ? "🟩"
                : "🟨"
        );

        cells.push(
            guess.energyCost === answer.energyCost
                ? "🟩"
                : "🟨"
        );

        return cells.join("");
    });

    const dateText = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    return [
        "⚡ Busterdle",
        `📅 ${dateText}`,
        won
            ? `🎯 Solved in ${guesses.length} tries`
            : "❌ Not solved",
        "",
        ...rows,
    ].join("\n");
}