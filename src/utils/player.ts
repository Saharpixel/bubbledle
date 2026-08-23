const PLAYER_ID_KEY = "busterdle-player-id";
const PLAYER_NAME_KEY = "busterdle-player-name";

function createGuestName(): string {
    const number = Math.floor(1000 + Math.random() * 9000);

    return `Guest-${number}`;
}

export function getPlayerId(): string {
    let playerId = localStorage.getItem(PLAYER_ID_KEY);

    if (!playerId) {
        playerId = crypto.randomUUID();
        localStorage.setItem(PLAYER_ID_KEY, playerId);
    }

    return playerId;
}

export function getPlayerName(): string {
    let playerName = localStorage.getItem(PLAYER_NAME_KEY);

    if (!playerName) {
        playerName = createGuestName();
        localStorage.setItem(PLAYER_NAME_KEY, playerName);
    }

    return playerName;
}

export function savePlayerName(name: string) {
    localStorage.setItem(
        PLAYER_NAME_KEY,
        name.trim()
    );
}