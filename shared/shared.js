const character = document.querySelector("#character");
const characterSprite = document.querySelector(".character-sprite");

const gameContainer = document.querySelector("#game-container");
const gameWorld = document.querySelector("#game-world");

// --- MOVEMENT

let currentFrame = 0;
let currentDirection = 0;
let isMoving = false;

const keys = {
    w: false,
    a: false,
    s: false,
    d: false
};

//------- CAMERA SYSTEM

function resizeGame() {
    updateCamera();
}

window.addEventListener("resize", resizeGame);

function updateCamera() {
    const cameraWidth = gameContainer.clientWidth;
    const cameraHeight = gameContainer.clientHeight;

    const zoom = Math.max(
        cameraWidth / 1920,
        cameraHeight / 1080
    ) * 2;

    let cameraLeft =
        cameraWidth / 2 - (character.offsetLeft + 32) * zoom;

    let cameraTop =
        cameraHeight / 2 - (character.offsetTop + 32) * zoom;

    cameraLeft = Math.min(
        0,
        Math.max(cameraWidth - 1920 * zoom, cameraLeft)
    );

    cameraTop = Math.min(
        0,
        Math.max(cameraHeight - 1080 * zoom, cameraTop)
    );

    gameWorld.style.transform =
        `translate(${cameraLeft}px, ${cameraTop}px) scale(${zoom})`;
}

