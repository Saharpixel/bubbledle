import type { Skin } from "../types/Skins";

const rarityRank = {
    Common: 0,
    Rare: 1,
    Epic: 2,
    Legendary: 3,
};

interface GuessTableProps {
    guesses: Skin[];
    answer: Skin;
}

function GuessTable({ guesses, answer }: GuessTableProps) {
    function getComparisonClass(guessValue: number, answerValue: number) {
        if (guessValue === answerValue) return "correct";
        return "direction";
    }

    function getDirection(guessValue: number, answerValue: number) {
        if (guessValue === answerValue) return "✓";
        return guessValue < answerValue ? "↑" : "↓";
    }

    return (
        <section className="guess-history">
            <div className="guess-header">
                <span>Guess</span>
                <span>Skin</span>
                <span>Buster</span>
                <span>Rarity</span>
                <span>Energy</span>
            </div>

            {guesses.length === 0 ? (
                <div className="empty-state">
                    Your guesses will appear here.
                </div>
            ) : (
                guesses.map((guess) => {
                    const skinMatch = guess.skin === answer.skin;
                    const busterMatch = guess.buster === answer.buster;
                    return (
                        <div className="guess-row" key={guess.id}>
                            <div className="guess-name reveal-cell reveal-guess">
                                <img
                                    src={guess.image}
                                    alt={`${guess.buster} ${guess.skin}`}
                                    className="guess-thumbnail"
                                />

                                <span>
            {guess.buster} - {guess.skin}
        </span>
                            </div>

                            <span
                                className={`guess-cell reveal-cell reveal-skin ${
                                    skinMatch ? "correct" : "wrong"
                                }`}
                            >
        {skinMatch ? "✓" : "✕"}
    </span>

                            <span
                                className={`guess-cell reveal-cell reveal-buster ${
                                    busterMatch ? "correct" : "wrong"
                                }`}
                            >
        {busterMatch ? "✓" : "✕"}
    </span>

                            <span
                                className={`guess-cell reveal-cell reveal-rarity ${getComparisonClass(
                                    rarityRank[guess.rarity],
                                    rarityRank[answer.rarity]
                                )}`}
                            >
        {guess.rarity}

                                <strong>
            {getDirection(
                rarityRank[guess.rarity],
                rarityRank[answer.rarity]
            )}
        </strong>
    </span>

                            <span
                                className={`guess-cell reveal-cell reveal-energy ${getComparisonClass(
                                    guess.energyCost,
                                    answer.energyCost
                                )}`}
                            >
        {guess.energyCost}

                                <strong>
            {getDirection(
                guess.energyCost,
                answer.energyCost
            )}
        </strong>
    </span>
                        </div>
                    );
                })
            )}
        </section>
    );
}

export default GuessTable;