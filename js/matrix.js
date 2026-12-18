
const canvas = document.getElementById("matrix");
const ctx = canvas.getContext("2d");

const fontSize = 16;
const maxActiveColumns = 50;
let activeColumns = [];
let columns;
let drops;
activeColumns = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    columns = Math.floor(canvas.width / fontSize);

    drops = Array.from({ length: columns }, () =>
        Math.random() * (canvas.height / fontSize)
    );

    ctx.fillStyle = "#080510";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = fontSize + "px monospace";
    ctx.fillStyle = "#a855f7";

    for (let i = 0; i < columns; i++) {
        const y = Math.floor(drops[i]) * fontSize;
        const character = Math.random() > 0.5 ? "1" : "0";

        ctx.fillText(character, i * fontSize, y);
    }
}

function drawMatrix() {
    ctx.fillStyle = "rgba(8, 5, 16, 0.22)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#2a153d";
    ctx.font = fontSize + "px monospace";

    if (activeColumns.length < maxActiveColumns && Math.random() > 0.80) 
    {
        let randomColumn = Math.floor(Math.random() * columns);

        if (!activeColumns.includes(randomColumn)) 
        {
            activeColumns.push(randomColumn);
            drops[randomColumn] = 0;
        }
    }

    for (let i = activeColumns.length - 1; i >= 0; i--) {
        let column = activeColumns[i];

        const text = Math.random() > 0.5 ? "1" : "0";

        ctx.fillText(text, column * fontSize, drops[column] * fontSize);

        drops[column]++;

        if (drops[column] * fontSize > canvas.height) {
            activeColumns.splice(i, 1);
        }
    }
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

setInterval(drawMatrix, 50);
