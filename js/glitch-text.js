

function startGlitch(element) {
    const original = element.textContent;
    const specialChars = "!@#$%&*/\\[]{}▓▒░∆ЖΨ¤§";

    element.innerHTML = "";

    original.split("").forEach(char => {
        const span = document.createElement("span");
        span.textContent = char;
        span.dataset.original = char;
        element.appendChild(span);
    });

    const letters = [...element.children];

    function glitch() {
        const active = letters.filter(
            s => s.dataset.glitched === "true"
        );

        const available = letters.filter(
            s => !s.dataset.glitched && s.dataset.original.trim() !== ""
        );

        if (!available.length || active.length >= 3) return;

        const max = Math.min(3 - active.length, available.length);
        const count = Math.floor(Math.random() * max) + 1;

        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * available.length);
            const span = available.splice(index, 1)[0];

            span.dataset.glitched = "true";

            const stages = 3 + Math.floor(Math.random() * 1);
            let currentStage = 0;

            function nextStage() {
                if (currentStage < stages) {
                    let newChar;

                    do {
                        newChar = specialChars[
                            Math.floor(Math.random() * specialChars.length)
                        ];
                    } while (newChar === span.textContent);

                    span.textContent = newChar;
                    currentStage++;

                    setTimeout(nextStage, 40 + Math.random() * 80);

                } else {
                    span.textContent = span.dataset.original;
                    delete span.dataset.glitched;
                }
            }

            nextStage();
        }
    }

    function schedule() {
        setTimeout(() => {
            glitch();
            schedule();
        }, 100 + Math.random() * 200);
    }

    schedule();
}

document.querySelectorAll(".glitch-text").forEach(element => {
    startGlitch(element);
});
