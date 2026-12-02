const countdown = document.querySelector("#otp-countdown");
const timeLeft = document.querySelector("#otp-time-left");

if (countdown && timeLeft) {
    const expiresAt = Number(countdown.dataset.expiresAt) * 1000;

    const updateCountdown = () => {
        const remainingSeconds = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = String(remainingSeconds % 60).padStart(2, "0");
        timeLeft.textContent = `${minutes}:${seconds}`;

        if (remainingSeconds === 0) {
            window.location.replace("signup.php?otp=expired");
        }
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
}
