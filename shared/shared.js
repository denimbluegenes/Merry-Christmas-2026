const character = document.querySelector("#character");
const characterSprite = document.querySelector(".character-sprite");

const gameContainer = document.querySelector("#game-container");
const gameWorld = document.querySelector("#game-world");

const cameraTarget = character; //The camera target will look for the regular "character" or the "running character"

//Player personality attributes
let nice = Number(sessionStorage.getItem("nice")) || 0;
let oneMore = Number(sessionStorage.getItem("oneMore")) || 0;
let naughty = Number(sessionStorage.getItem("naughty")) || 0;

var sledScore = 0;
var gingerBreadScore = 0;

let currentFrame = 0; //Initial frame
let currentDirection = 0; //Initial direction
let isMoving = false; //In motion
let zoomAmount = 2; //Zoom magnify amount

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
    ) * zoomAmount;

    let cameraLeft =
        cameraWidth / 2 -
        (cameraTarget.offsetLeft + cameraTarget.offsetWidth / 2) * zoom;

    let cameraTop =
        cameraHeight / 2 -
        (cameraTarget.offsetTop + cameraTarget.offsetHeight / 2) * zoom;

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

//Increase the trait for personality later
function increaseAttribute(attribute) {

    switch (attribute) {

        case "nice":

            nice++;
            sessionStorage.setItem("nice", nice);
            break;

        case "oneMore":

            oneMore++;
            sessionStorage.setItem("oneMore", oneMore);
            break;

        case "naughty":

            naughty++;
            sessionStorage.setItem("naughty", naughty);
            break;

    }

}