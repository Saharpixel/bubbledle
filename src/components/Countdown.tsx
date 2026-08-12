import { useEffect, useState } from "react";

function getTimeUntilNextUtcDay() {
    const now = new Date();

    const nextUtcMidnight = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1
    );

    const difference = nextUtcMidnight - now.getTime();

    const hours = Math.floor(difference / (1000 * 60 * 60));
    const minutes = Math.floor(
        (difference % (1000 * 60 * 60)) / (1000 * 60)
    );
    const seconds = Math.floor(
        (difference % (1000 * 60)) / 1000
    );

    return {
        hours,
        minutes,
        seconds,
    };
}

function Countdown() {
    const [time, setTime] = useState(getTimeUntilNextUtcDay());

    useEffect(() => {
        const interval = window.setInterval(() => {
            setTime(getTimeUntilNextUtcDay());
        }, 1000);

        return () => {
            window.clearInterval(interval);
        };
    }, []);

    return (
        <div className="countdown">
            <span>Next Busterdle in</span>

            <strong>
                {String(time.hours).padStart(2, "0")}:
                {String(time.minutes).padStart(2, "0")}:
                {String(time.seconds).padStart(2, "0")}
            </strong>
        </div>
    );
}

export default Countdown;