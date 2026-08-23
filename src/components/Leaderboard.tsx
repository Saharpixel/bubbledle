import { useEffect, useState } from "react";

interface LeaderboardEntry {
    playerName: string;
    score: number;
    tries: number;
    solveTimeMs: number;
}

interface LeaderboardResponse {
    date: string;
    results: LeaderboardEntry[];
}

interface LeaderboardProps {
    playerName?: string;
    refreshKey: number;
}

function formatTime(milliseconds: number) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function Leaderboard({
                                        playerName,
                                        refreshKey,
                                    }: LeaderboardProps) {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadLeaderboard() {
            setLoading(true);

            try {
                const response = await fetch("/api/leaderboard");

                if (!response.ok) {
                    throw new Error("Failed to load leaderboard");
                }

                const data =
                    (await response.json()) as LeaderboardResponse;

                setEntries(data.results);
            } catch (error) {
                console.error(
                    "Failed to load leaderboard:",
                    error
                );
            } finally {
                setLoading(false);
            }
        }

        void loadLeaderboard();
    }, [refreshKey]);

    return (
        <section className="leaderboard">
            <h2>🏆 Daily Leaderboard</h2>

            {loading && (
                <p>Loading leaderboard...</p>
            )}

            {!loading && entries.length === 0 && (
                <p>No scores yet today. Be the first!</p>
            )}

            {!loading && entries.length > 0 && (
                <div className="leaderboard-table">
                    <div className="leaderboard-row leaderboard-header">
                        <span>#</span>
                        <span>Player</span>
                        <span>Score</span>
                        <span>Tries</span>
                        <span>Time</span>
                    </div>

                    {entries.map((entry, index) => (
                        <div
                            className={`leaderboard-row ${
                                entry.playerName === playerName
                                    ? "leaderboard-me"
                                    : ""
                            }`}
                            key={`${entry.playerName}-${index}`}
                        >
                            <span>
                                {index === 0
                                    ? "🥇"
                                    : index === 1
                                        ? "🥈"
                                        : index === 2
                                            ? "🥉"
                                            : index + 1}
                            </span>

                            <span>{entry.playerName}</span>
                            <span>{entry.score}</span>
                            <span>{entry.tries}</span>
                            <span>
                                {formatTime(entry.solveTimeMs)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}