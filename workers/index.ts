/// <reference types="@cloudflare/workers-types" />

interface Env {
    DB: D1Database;
    ASSETS: Fetcher;
}

interface SubmitResult {
    playerId: string;
    playerName: string;
    puzzleDate: string;
    score: number;
    tries: number;
    solveTimeMs: number;
}

export default {
    async fetch(
        request: Request,
        env: Env
    ): Promise<Response> {
        const url = new URL(request.url);

        // GET today's leaderboard
        if (
            url.pathname === "/api/leaderboard" &&
            request.method === "GET"
        ) {
            const today =
                url.searchParams.get("date") ??
                new Date().toISOString().slice(0, 10);

            const { results } = await env.DB
                .prepare(`
                    SELECT
                        player_name AS playerName,
                        score,
                        tries,
                        solve_time_ms AS solveTimeMs
                    FROM leaderboard_results
                    WHERE puzzle_date = ?
                    ORDER BY
                        score DESC,
                        tries ASC,
                        solve_time_ms ASC
                        LIMIT 100
                `)
                .bind(today)
                .all();

            return Response.json({
                date: today,
                results,
            });
        }

        // POST completed result
        if (
            url.pathname === "/api/result" &&
            request.method === "POST"
        ) {
            const body =
                await request.json<SubmitResult>();

            const playerName = body.playerName.trim();

            if (
                !body.playerId ||
                !playerName ||
                !body.puzzleDate
            ) {
                return Response.json(
                    { error: "Missing required fields" },
                    { status: 400 }
                );
            }

            if (playerName.length > 20) {
                return Response.json(
                    { error: "Player name is too long" },
                    { status: 400 }
                );
            }

            if (
                body.score < 0 ||
                body.score > 100 ||
                body.tries < 1 ||
                body.solveTimeMs < 0
            ) {
                return Response.json(
                    { error: "Invalid result" },
                    { status: 400 }
                );
            }

            await env.DB
                .prepare(`
                    INSERT INTO leaderboard_results (
                        player_id,
                        player_name,
                        puzzle_date,
                        score,
                        tries,
                        solve_time_ms
                    )
                    VALUES (?, ?, ?, ?, ?, ?)

                        ON CONFLICT(player_id, puzzle_date)
DO UPDATE SET
                        player_name = excluded.player_name
                `)
                .bind(
                    body.playerId,
                    playerName,
                    body.puzzleDate,
                    body.score,
                    body.tries,
                    body.solveTimeMs
                )
                .run();

            await env.DB
                .prepare(`
        DELETE FROM leaderboard_results
        WHERE puzzle_date < date('now', '-7 day')
    `)
                .run();

            return Response.json({
                success: true,
            });
        }
// GET player's previous result
        if (
            url.pathname === "/api/previous-result" &&
            request.method === "GET"
        ) {
            const playerId = url.searchParams.get("playerId");

            if (!playerId) {
                return Response.json(
                    { error: "Missing playerId" },
                    { status: 400 }
                );
            }

            // Find this player's most recent result before today
            const today = new Date().toISOString().slice(0, 10);

            const previous = await env.DB
                .prepare(`
            SELECT
                player_name AS playerName,
                puzzle_date AS puzzleDate,
                score,
                tries,
                solve_time_ms AS solveTimeMs
            FROM leaderboard_results
            WHERE player_id = ?
              AND puzzle_date < ?
            ORDER BY puzzle_date DESC
            LIMIT 1
        `)
                .bind(playerId, today)
                .first<{
                    playerName: string;
                    puzzleDate: string;
                    score: number;
                    tries: number;
                    solveTimeMs: number;
                }>();

            if (!previous) {
                return Response.json({
                    result: null,
                });
            }

            // Count everyone who ranked above this result
            const rankResult = await env.DB
                .prepare(`
            SELECT COUNT(*) AS count
            FROM leaderboard_results
            WHERE puzzle_date = ?
              AND (
                    score > ?
                    OR (
                        score = ?
                        AND tries < ?
                    )
                    OR (
                        score = ?
                        AND tries = ?
                        AND solve_time_ms < ?
                    )
              )
        `)
                .bind(
                    previous.puzzleDate,

                    previous.score,

                    previous.score,
                    previous.tries,

                    previous.score,
                    previous.tries,
                    previous.solveTimeMs
                )
                .first<{ count: number }>();

            const rank = Number(rankResult?.count ?? 0) + 1;

            return Response.json({
                result: {
                    ...previous,
                    rank,
                },
            });
        }
        return env.ASSETS.fetch(request);
    },
} satisfies ExportedHandler<Env>;