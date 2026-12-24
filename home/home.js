//Game elements
const gameContainer = document.querySelector("#game-container");
const gameWorld = document.querySelector("#game-world");
const character = document.querySelector("#character");
const characterSprite = document.querySelector(".character-sprite");

//Room dimensions
const mapWidth = 912;
const mapHeight = 912;

//Fade screen
const fadeScreen = document.querySelector("#fade-screen");

let isTransitioning = false;

//Character starting position
let characterX = 360;
let characterY = 630;

const frameSize = 192;

//Speed
const moveSpeed = 500;

//Animation variables
let currentFrame = 0;
let currentDirection = 0;
let isMoving = false;

//Movement keys
const keys = {
    w: false,
    a: false,
    s: false,
    d: false
};

//Playable floor boundaries
const floorLeft = 8;
const floorRight = 904;
const floorTop = 200;
const floorBottom = 904;

//Furniture collision boxes
const furniture = [

    //Bed
    { left: 36, right: 244, top: 200, bottom: 428 },

    //Christmas tree
    { left: 656, right: 856, top: 280, bottom: 432 },

    //Table
    { left: 648, right: 868, top: 500, bottom: 720 }

];

//Exit function
function checkVillageExit() {

    const feetCenterX = characterX + frameSize / 2;
    const feetBottom = characterY + 180;

    const atDoor = (
        feetCenterX >= 352 &&
        feetCenterX <= 536 &&
        feetBottom >= floorBottom - 10
    );

    if (!isTransitioning && keys.s && atDoor) {

        isTransitioning = true;
        isMoving = false;

        //Disables movement during transition
        for (const key in keys) {
            keys[key] = false;
        }

        //Fades screen to black
        fadeScreen.classList.add("active");

        //Transitions into the village
        setTimeout(function () {

            window.location.href =
                "../village/village.html?from=home";

        }, 800);

    }

}

//Fits the entire room inside the browser window
function updateCamera() {

    const zoom = Math.min(
        gameContainer.clientWidth / mapWidth,
        gameContainer.clientHeight / mapHeight
    );

    const cameraLeft =
        (gameContainer.clientWidth - mapWidth * zoom) / 2;

    const cameraTop =
        (gameContainer.clientHeight - mapHeight * zoom) / 2;

    gameWorld.style.transform =
        `translate(${cameraLeft}px, ${cameraTop}px) scale(${zoom})`;

}

//Updates camera when browser window is resized
window.addEventListener("resize", updateCamera);

//Listens for movement keys
document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) {

        event.preventDefault();

        keys[key] = true;

    }

});

//Stops movement when key is released
document.addEventListener("keyup", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) {

        keys[key] = false;

    }

});

//Resets keys when leaving the browser window
window.addEventListener("blur", function () {

    for (const key in keys) {

        keys[key] = false;

    }

});

//Checks character collision
function canMove(x, y) {

    //Character foot hitbox
    const playerLeft = x + 66;
    const playerRight = x + 126;
    const playerTop = y + 144;
    const playerBottom = y + 180;

    //Prevents walking outside the floor
    if (
        playerLeft < floorLeft ||
        playerRight > floorRight ||
        playerTop < floorTop ||
        playerBottom > floorBottom
    ) {

        return false;

    }

    //Prevents walking through furniture
    for (const object of furniture) {

        if (
            playerRight > object.left &&
            playerLeft < object.right &&
            playerBottom > object.top &&
            playerTop < object.bottom
        ) {

            return false;

        }

    }

    return true;

}

//Updates character position
function updateCharacter() {

    character.style.left = characterX + "px";
    character.style.top = characterY + "px";

    //Changes character direction
    characterSprite.style.top =
        -(currentDirection * frameSize) + "px";

    //Allows character to appear in front of or behind furniture
    character.style.zIndex = Math.round(characterY + 180);

}

//Tracks previous frame time
let lastTime = performance.now();

//Character movement
function updateMovement(now) {

    //Keeps movement consistent across different refresh rates
    const deltaTime = Math.min(
        (now - lastTime) / 1000,
        0.05
    );

    lastTime = now;

    let moveX = 0;
    let moveY = 0;

    //Move left
    if (keys.a) {

        moveX -= 1;
        currentDirection = 1;

    }

    //Move right
    if (keys.d) {

        moveX += 1;
        currentDirection = 2;

    }

    //Move up
    if (keys.w) {

        moveY -= 1;
        currentDirection = 3;

    }

    //Move down
    if (keys.s) {

        moveY += 1;
        currentDirection = 0;

    }

    //Keeps diagonal movement at the same speed
    const length = Math.hypot(moveX, moveY) || 1;

    //Calculates next character position
    const nextX = characterX +
        moveX / length * moveSpeed * deltaTime;

    const nextY = characterY +
        moveY / length * moveSpeed * deltaTime;

    //Stores previous character position
    const previousX = characterX;
    const previousY = characterY;

    //Checks horizontal collision
    if (canMove(nextX, characterY)) {

        characterX = nextX;

    }

    //Checks vertical collision
    if (canMove(characterX, nextY)) {

        characterY = nextY;

    }

    //Checks if character actually moved
    isMoving = (
        characterX !== previousX ||
        characterY !== previousY
    );

    updateCharacter();

    //Checks if the player is leaving the room
    checkVillageExit();

    //Continues movement if not transitioning
    if (!isTransitioning) {

        requestAnimationFrame(updateMovement);

    }

}

//Character walking animation
setInterval(function () {

    //Checks if character is moving
    if (isMoving) {

        //Cycles through animation frames
        currentFrame = (currentFrame + 1) % 4;

    } else {

        //Returns character to idle position
        currentFrame = 0;

    }

    //Updates sprite frame
    characterSprite.style.left =
        -(currentFrame * frameSize) + "px";

}, 75);

//Updates starting character position
updateCharacter();

//Updates starting camera position
updateCamera();

//Starts movement loop
requestAnimationFrame(updateMovement);