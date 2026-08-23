import "./App.css";

import { useEffect, useState } from "react";
import type { Skin } from "./types/Skins";
import { loadSkins } from "./utils/loadSkins";
import SearchBox from "./components/SearchBox";
import GuessTable from "./components/GuessTable";
import { buildShareText } from "./utils/share";
import {getDailyAnswer, getPuzzleNumber, getDailyImagePosition,} from "./utils/daily";
import {loadStats, saveStats, isYesterday,} from "./utils/stats";
import Countdown from "./components/Countdown";
import {playWinSound, playClueSequence, startMusic, setMuted, isMuted,} from "./utils/sounds";
import confetti from "canvas-confetti";
import {getPlayerId, getPlayerName, savePlayerName,} from "./utils/player";
import {loadSavedGame, saveGame, getSolveStartTime, clearSolveStartTime,saveDailyResult, loadDailyResult,
    getTodayKey,} from "./utils/storage";
import Leaderboard from "./components/Leaderboard";
import {submitLeaderboardResult, getPreviousResult, type PreviousResult,} from "./utils/leaderboard";
import PlayerNameSection from "./components/PlayerNameSection";


function App() {
    const START_ZOOM = 8;
    const MAX_REVEAL_GUESSES = 10;
    const ZOOM_STEP = (START_ZOOM - 1) / MAX_REVEAL_GUESSES;
    const COLOR_STEP = 1 / MAX_REVEAL_GUESSES;
    const [zoom, setZoom] = useState(START_ZOOM);
    const [skins, setSkins] = useState<Skin[]>([]);
    const [search, setSearch] = useState("");
    const [selectedSkin, setSelectedSkin] = useState<Skin | null>(null);
    const [guesses, setGuesses] = useState<Skin[]>([]);
    const [won, setWon] = useState(false);
    const [hasRestored, setHasRestored] = useState(false);
    const puzzleNumber = getPuzzleNumber();
    const imagePosition = getDailyImagePosition(puzzleNumber);
    const [colorAmount, setColorAmount] = useState(0);
    const [stats, setStats] = useState(loadStats());
    const [muted, setMutedState] = useState(isMuted());
    const [playerName, setPlayerName] = useState(getPlayerName());
    const [solveStartTime] = useState(getSolveStartTime);
    const [solveTimeMs, setSolveTimeMs] = useState<number | null>(null);
    const [score, setScore] = useState(100);
    const playerId = getPlayerId();
    const [previousResult, setPreviousResult] = useState<PreviousResult | null>(null);
    const [showPreviousResult, setShowPreviousResult] = useState(false);
    const isGuest = playerName.startsWith("Guest-");
    const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);


    useEffect(() => {
        const savedResult = loadDailyResult();

        if (!savedResult) {
            return;
        }

        setSolveTimeMs(savedResult.solveTimeMs);
        setScore(savedResult.score);
    }, []);
    useEffect(() => {
        async function loadPrevious() {
            try {
                const result = await getPreviousResult(playerId);
          
                if (!result) {
                    return;
                }

                setPreviousResult(result);

                const seenKey =
                    `busterdle-seen-result-${result.puzzleDate}`;

                const alreadySeen =
                    localStorage.getItem(seenKey) === "true";

                if (!alreadySeen) {
                    setShowPreviousResult(true);
                  
                    if (result.rank <= 3) {
                        window.setTimeout(() => {
                            confetti({
                                particleCount: 100,
                                spread: 80,
                                origin: { y: 0.6 },
                            });
                        }, 300);
                    }
                }
            } catch (error) {
                console.error(
                    "Failed to load previous result:",
                    error
                );
            }
        }

        void loadPrevious();
    }, [playerId]);

    useEffect(() => {
        if (!hasRestored) {
            return;
        }

        saveGame(guesses, won);
    }, [guesses, won, hasRestored]);
    useEffect(() => {
        loadSkins().then((loadedSkins) => {
            setSkins(loadedSkins);
        });
    }, []);
    useEffect(() => {
        const handleFirstInteraction = () => {
            startMusic();

            window.removeEventListener("click", handleFirstInteraction);
            window.removeEventListener("keydown", handleFirstInteraction);
            window.removeEventListener("touchstart", handleFirstInteraction);
        };

        window.addEventListener("click", handleFirstInteraction);
        window.addEventListener("keydown", handleFirstInteraction);
        window.addEventListener("touchstart", handleFirstInteraction);

        return () => {
            window.removeEventListener("click", handleFirstInteraction);
            window.removeEventListener("keydown", handleFirstInteraction);
            window.removeEventListener("touchstart", handleFirstInteraction);
        };
    }, []);
    useEffect(() => {
        if (skins.length === 0) {
            return;
        }

        const savedGame = loadSavedGame();

        if (savedGame) {
            const restoredGuesses = savedGame.guessIds
                .map((id) => skins.find((skin) => skin.id === id))
                .filter((skin): skin is Skin => skin !== undefined);

            setGuesses(restoredGuesses);
            setWon(savedGame.won);
            const restoredAnswer = getDailyAnswer(skins);

            if (restoredAnswer) {
                setScore(
                    calculateScore(restoredGuesses, restoredAnswer)
                );
            }

            if (savedGame.won) {
                setZoom(1);
                setColorAmount(1);
            } else {
                setZoom(
                    Math.max(1, 8 - restoredGuesses.length * 0.7)
                );

                setColorAmount(
                    Math.min(1, restoredGuesses.length * 0.2)
                );
            }
        }

        setHasRestored(true);
    }, [skins]);
    const answer = getDailyAnswer(skins);
    function handleGuess() {
        if (!selectedSkin || !answer || won) {
            return;
        }

        const alreadyGuessed = guesses.some(
            (guess) => guess.id === selectedSkin.id
        );

        if (alreadyGuessed) {
            return;
        }
        const isWinningGuess = selectedSkin.id === answer.id;
        
        if (!isWinningGuess) {
            let penalty = 0;

            if (selectedSkin.skin !== answer.skin) {
                penalty += 2;
            }

            if (selectedSkin.buster !== answer.buster) {
                penalty += 10;
            }

            if (selectedSkin.rarity !== answer.rarity) {
                penalty += 5;
            }

            if (selectedSkin.energyCost !== answer.energyCost) {
                penalty += 5;
            }

            setScore((currentScore) =>
                Math.max(0, currentScore - penalty)
            );
        }
        
        if (isWinningGuess) {
            playWinSound();
        } else {
            const clueResults = [
                selectedSkin.skin === answer.skin,
                selectedSkin.buster === answer.buster,
                selectedSkin.rarity === answer.rarity,
                selectedSkin.energyCost === answer.energyCost,
            ];

            window.setTimeout(() => {
                void playClueSequence(clueResults);
            }, 500);
        }

        setGuesses((currentGuesses) => [
            selectedSkin,
            ...currentGuesses,
        ]);
        const finalGuesses = [selectedSkin, ...guesses];
        const finalScore = calculateScore(finalGuesses, answer);
        if (isWinningGuess) {
            const finalSolveTime = Date.now() - solveStartTime;
            if (playerName) {
                const result = {
                    date: getTodayKey(),
                    playerId,
                    playerName,
                    score: finalScore,
                    tries: finalGuesses.length,
                    solveTimeMs: finalSolveTime,
                };

                saveDailyResult(result);

                void submitLeaderboardResult({
                    playerId,
                    playerName,
                    puzzleDate: getTodayKey(),
                    score: finalScore,
                    tries: finalGuesses.length,
                    solveTimeMs: finalSolveTime,
                }).catch((error) => {
                    console.error(
                        "Failed to submit leaderboard result:",
                        error
                    );
                });
            }
            setSolveTimeMs(finalSolveTime);
            clearSolveStartTime();
            setScore(finalScore);
            
            setWon(true);
            setZoom(1);
            setColorAmount(1);
            confetti({
                particleCount: 70,
                angle: 60,
                spread: 70,
                origin: { x: 0, y: 0.65 },
                
            });

            confetti({
                particleCount: 70,
                angle: 120,
                spread: 70,
                origin: { x: 1, y: 0.65 },
            });

            const today = new Date().toISOString().slice(0, 10);

            if (stats.lastCompletedDate !== today) {
                const newCurrentStreak =
                    stats.lastCompletedDate &&
                    isYesterday(stats.lastCompletedDate)
                        ? stats.currentStreak + 1
                        : 1;

                const updatedStats = {
                    ...stats,
                    gamesPlayed: stats.gamesPlayed + 1,
                    wins: stats.wins + 1,
                    currentStreak: newCurrentStreak,
                    bestStreak: Math.max(
                        stats.bestStreak,
                        newCurrentStreak
                    ),
                    totalWinningGuesses:
                        stats.totalWinningGuesses + guesses.length + 1,
                    lastCompletedDate: today,
                };

                setStats(updatedStats);
                saveStats(updatedStats);
            }
        } else {
            setZoom((currentZoom) =>
                Math.max(1, currentZoom - ZOOM_STEP)
            );

            setColorAmount((currentColor) =>
                Math.min(1, currentColor + COLOR_STEP)
            );
        }

        setSearch("");
        setSelectedSkin(null);
    }
    async function copyResults() {

        if (!answer)
            return;

        const text = buildShareText(
            guesses,
            answer,
            won
        );

        await navigator.clipboard.writeText(text);

        alert("Results copied!");
    }
  
    function formatSolveTime(milliseconds: number) {
        const totalSeconds = Math.floor(milliseconds / 1000);

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${minutes}:${String(seconds).padStart(2, "0")}`;
    }
    function calculateScore(guessList: Skin[], answer: Skin): number {
        let calculatedScore = 100;

        for (const guess of guessList) {
            if (guess.id === answer.id) {
                continue;
            }

            if (guess.skin !== answer.skin) {
                calculatedScore -= 2;
            }

            if (guess.buster !== answer.buster) {
                calculatedScore -= 10;
            }

            if (guess.rarity !== answer.rarity) {
                calculatedScore -= 5;
            }

            if (guess.energyCost !== answer.energyCost) {
                calculatedScore -= 5;
            }
        }

        return Math.max(0, calculatedScore);
    }
    return (
        <main className="app">
            {showPreviousResult && previousResult && (
                <div className="previous-result-overlay">
                    <div className="previous-result-popup">
                        <div className="previous-result-trophy">
                            {previousResult.rank === 1
                                ? "🥇"
                                : previousResult.rank === 2
                                    ? "🥈"
                                    : previousResult.rank === 3
                                        ? "🥉"
                                        : "🏆"}
                        </div>

                        <h2>Your Last Result</h2>
                        
                        <h3>
                            You placed #{previousResult.rank}!
                        </h3>

                        <p className="previous-result-date">
                            {new Date(
                                `${previousResult.puzzleDate}T00:00:00`
                            ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                            })}
                        </p>
                        
                        <div className="previous-result-stats">
                            <div>
                                <strong>{previousResult.score}</strong>
                                <span>Score</span>
                            </div>

                            <div>
                                <strong>{previousResult.tries}</strong>
                                <span>Tries</span>
                            </div>

                            <div>
                                <strong>
                                    {formatSolveTime(previousResult.solveTimeMs)}
                                </strong>
                                <span>Time</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                localStorage.setItem(
                                    `busterdle-seen-result-${previousResult.puzzleDate}`,
                                    "true"
                                );
                                setShowPreviousResult(false);
                            }}
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}
            <section className="game-card">
                <header className="header">
                    <img
                        className="busterdle-logo"
                        src="/ui/Busterdle_logo.png"
                        alt="Busterdle"
                    />

                    <p>Guess today's Bubble Busters skin</p>
                </header>
                {isGuest && (
                    <PlayerNameSection
                        playerName={playerName}
                        onChangeName={(newName) => {
                            savePlayerName(newName);
                            setPlayerName(newName);

                            if (won && solveTimeMs !== null) {
                                void submitLeaderboardResult({
                                    playerId,
                                    playerName: newName,
                                    puzzleDate: getTodayKey(),
                                    score,
                                    tries: guesses.length,
                                    solveTimeMs,
                                })
                                    .then(() => {
                                        setLeaderboardRefreshKey(
                                            (value) => value + 1
                                        );
                                    })
                                    .catch((error) => {
                                        console.error(
                                            "Failed to update leaderboard name:",
                                            error
                                        );
                                    });
                            } else {
                                setLeaderboardRefreshKey(
                                    (value) => value + 1
                                );
                            }
                        }}
                    />
                )}
                <div className={`image-frame ${won ? "image-frame-revealed" : ""}`}>                    <img
                        className={`skin-image ${won ? "skin-image-won" : ""}`}
                        src={answer?.image}
                        alt="Mystery Bubble Busters skin"
                        draggable={false}
                        style={{
                            transform: `scale(${zoom})`,
                            transformOrigin: `${imagePosition.x}% ${imagePosition.y}%`,
                            filter: `grayscale(${1 - colorAmount})`,
                        }}
                    />
                </div>
                <button
                    type="button"
                    className="sound-toggle"
                    onClick={() => {
                        const newMuted = !muted;

                        setMutedState(newMuted);
                        setMuted(newMuted);
                    }}
                    aria-label={muted ? "Turn sound on" : "Mute sound"}
                >
                    {muted ? "🔇" : "🔊"}
                </button>
                {won && answer && (
                    <div className="win-message">
                        <h2>Correct!</h2>

                        <p className="win-skin-name">
                            {answer.buster} — {answer.skin}
                        </p>

                        <p className="win-guesses">
                            Solved in {guesses.length} guesses
                        </p>
                        {solveTimeMs !== null && (
                            <p className="win-time">
                                Time: {formatSolveTime(solveTimeMs)}
                            </p>
                        )}
                        <p className="win-score">
                            Score: {score}
                        </p>
                        <div className="stats-grid">
                            <div>
                                <strong>{stats.gamesPlayed}</strong>
                                <span>Played</span>
                            </div>

                            <div>
                                <strong>{stats.wins}</strong>
                                <span>Wins</span>
                            </div>

                            <div>
                                <strong>{stats.currentStreak}</strong>
                                <span>Current streak</span>
                            </div>
                        </div>
                        
                        <Countdown />

                        <button onClick={copyResults}>
                            Copy Results
                        </button>
                    </div>
                )}
                {won && (
                    <Leaderboard
                        playerName={playerName}
                        refreshKey={leaderboardRefreshKey}
                    />
                )}
            

                <div className="guess-area">
                    <SearchBox
                        skins={skins}
                        search={search}
                        setSearch={setSearch}
                        selectedSkin={selectedSkin}
                        setSelectedSkin={setSelectedSkin}
                        guessedIds={guesses.map((guess) => guess.id)}
                    />
                    <button
                        type="button"
                        onClick={handleGuess}
                        disabled={!selectedSkin || won}
                    >
                        {won ? "Solved!" : "Guess"}
                    </button>
                </div>

                <section className="guess-history">
                    {answer && (
                        <GuessTable
                            guesses={guesses}
                            answer={answer}
                        />
                    )}
                </section>
                <section className="how-to-play">
                    <h3>How to Play</h3>

                    <p>
                        The mystery skin starts zoomed in and in black & white.
                        Each guess zooms out and reveals more color.
                    </p>

                    <p>
                        Use the clues to find the correct skin.
                    </p>

                    <div className="how-to-clues">
                        <span><strong>✓</strong> Correct</span>
                        <span><strong>↑</strong> Higher</span>
                        <span><strong>↓</strong> Lower</span>
                        <span><strong>✕</strong> Wrong</span>
                    </div>
                    <div className="leaderboard-rules">
                        <h3>🏆 Daily Leaderboard</h3>

                        <p>
                            Start with <strong>100 points</strong>. Wrong clues cost points:
                            <br />
                            <strong>Skin −2 · Buster −10 · Rarity −5 · Energy −5</strong>
                        </p>

                        <p>
                            Highest score wins. Ties: fewer tries, then faster time.
                        </p>
                    </div>
                </section>
                {!isGuest && (
                    <PlayerNameSection
                        playerName={playerName}
                        onChangeName={(newName) => {
                            savePlayerName(newName);
                            setPlayerName(newName);

                            if (won && solveTimeMs !== null) {
                                void submitLeaderboardResult({
                                    playerId,
                                    playerName: newName,
                                    puzzleDate: getTodayKey(),
                                    score,
                                    tries: guesses.length,
                                    solveTimeMs,
                                })
                                    .then(() => {
                                        setLeaderboardRefreshKey(
                                            (value) => value + 1
                                        );
                                    })
                                    .catch((error) => {
                                        console.error(
                                            "Failed to update leaderboard name:",
                                            error
                                        );
                                    });
                            } else {
                                setLeaderboardRefreshKey(
                                    (value) => value + 1
                                );
                            }
                        }}
                    />
                )}
            </section>
        </main>
    );
}

export default App;
