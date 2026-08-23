export interface LeaderboardResult {
    playerId: string;
    playerName: string;
    puzzleDate: string;
    score: number;
    tries: number;
    solveTimeMs: number;
}

export async function submitLeaderboardResult(
    result: LeaderboardResult
): Promise<void> {
    const response = await fetch("/api/result", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(result),
    });

    if (!response.ok) {
        throw new Error("Failed to submit leaderboard result");
    }
}
export interface PreviousResult {
    playerName: string;
    puzzleDate: string;
    score: number;
    tries: number;
    solveTimeMs: number;
    rank: number;
}

export async function getPreviousResult(
    playerId: string
): Promise<PreviousResult | null> {
    const response = await fetch(
        `/api/previous-result?playerId=${encodeURIComponent(playerId)}`
    );

    if (!response.ok) {
        throw new Error("Failed to load previous result");
    }

    const data = (await response.json()) as {
        result: PreviousResult | null;
    };

    return data.result;
}
