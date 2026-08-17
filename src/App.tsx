import "./App.css";

import { useEffect, useState } from "react";
import type { Skin } from "./types/Skins";
import { loadSkins } from "./utils/loadSkins";
import SearchBox from "./components/SearchBox";
import GuessTable from "./components/GuessTable";
import { loadSavedGame, saveGame } from "./utils/storage";
import { buildShareText } from "./utils/share";
import {getDailyAnswer, getPuzzleNumber, getDailyImagePosition,} from "./utils/daily";
import {loadStats, saveStats, isYesterday,} from "./utils/stats";
import Countdown from "./components/Countdown";
import {playWinSound, playClueSequence, startMusic, setMuted, isMuted,} from "./utils/sounds";
import confetti from "canvas-confetti";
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

            if (savedGame.won) {
                setZoom(
                    Math.max(
                        1,
                        START_ZOOM - restoredGuesses.length * ZOOM_STEP
                    )
                );

                setColorAmount(
                    Math.min(
                        1,
                        restoredGuesses.length * COLOR_STEP
                    )
                );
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

        if (isWinningGuess) {            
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
    return (
        <main className="app">
            <section className="game-card">
                <header className="header">
                    <img
                        className="busterdle-logo"
                        src="/ui/Busterdle_logo.png"
                        alt="Busterdle"
                    />

                    <p>Guess today's Bubble Busters skin</p>
                </header>

                <div className="image-frame">
                    <img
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
                </section>
            </section>
        </main>
    );
}

export default App;// trigger deploy
// trigger deploy
