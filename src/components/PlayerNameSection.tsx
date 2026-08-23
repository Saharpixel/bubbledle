interface PlayerNameSectionProps {
    playerName: string;
    onChangeName: (newName: string) => void;
}

export default function PlayerNameSection({
                                              playerName,
                                              onChangeName,
                                          }: PlayerNameSectionProps) {
    return (
        <div className="player-name">
            <span>
                Playing as <strong>{playerName}</strong>
            </span>

            <button
                type="button"
                onClick={() => {
                    const newName = window.prompt(
                        "Change leaderboard name:",
                        playerName
                    );

                    if (!newName?.trim()) {
                        return;
                    }

                    const cleanName =
                        newName.trim().slice(0, 20);

                    onChangeName(cleanName);
                }}
            >
                Change
            </button>
        </div>
    );
}