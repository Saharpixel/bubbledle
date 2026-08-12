const correctSound = new Audio("/sound/correctVariable.wav");
const wrongSound = new Audio("/sound/wrongVariable.ogg");
const winSound = new Audio("/sound/winGame.wav");
const mainTheme = new Audio("/sound/mainTheme.ogg");

correctSound.volume = 0.1;
wrongSound.volume = 0.5;
winSound.volume = 0.7;

mainTheme.volume = 0.01;
mainTheme.loop = true;

let musicStarted = false;
let muted = localStorage.getItem("busterdle-muted") === "true";

function playSound(path: string, volume: number) {
    if (muted) {
        return;
    }

    const sound = new Audio(path);
    sound.volume = volume;

    void sound.play();
}

export function playCorrectSound() {
    playSound("/sound/correctVariable.wav", 0.1);
}

export function playWrongSound() {
    playSound("/sound/wrongVariable.ogg", 0.5);
}

export function playWinSound() {
    playSound("/sound/winGame.wav", 0.5);
}

export function startMusic() {
    if (musicStarted || muted) {
        return;
    }

    musicStarted = true;
    void mainTheme.play();
}

export function setMuted(value: boolean) {
    muted = value;

    localStorage.setItem(
        "busterdle-muted",
        String(value)
    );

    if (muted) {
        mainTheme.pause();
    } else {
        musicStarted = true;
        void mainTheme.play();
    }
}

export function isMuted() {
    return muted;
}
export async function playClueSequence(results: boolean[]) {
    if (muted) {
        return;
    }

    for (const isCorrect of results) {
        const sound = new Audio(
            isCorrect
                ? "/sound/correctVariable.wav"
                : "/sound/wrongVariable.ogg"
        );

        sound.volume = isCorrect ? 0.05 : 0.5;

        await sound.play();

        // Wait before revealing/playing the next variable
        await new Promise((resolve) => {
            window.setTimeout(resolve, 500);
        });
    }
}