//Game elements
const gameContainer = document.querySelector("#game-container");
const gameWorld = document.querySelector("#game-world");
const decorations = document.querySelector("#village-decorations");
const character = document.querySelector("#character");
const characterSprite = document.querySelector(".character-sprite");
const fadeScreen = document.querySelector("#fade-screen");

//Map dimensions
const mapWidth = 1920;
const mapHeight = 1080;

//Camera zoom
const zoomAmount = 1.55;

//Right exit leading to sledding area
const exitTop = 400;
const exitBottom = 680;

//Character size
const frameSize = 64;
//Movement speed
const moveSpeed = 500;

//Playable area inside the tree border
const playableLeft = 84;
const playableRight = mapWidth - 84;
const playableTop = 135;
const playableBottom = mapHeight - 135;

//Furniture and decoration collision boxes
const obstacles = [];

//House positions (upper-left, upper-right, lower-left, lower-right)
const houses = [
    { x: 300, y: 145 },
    { x: 1400, y: 145 },
    { x: 300, y: 625 },
    { x: 1400, y: 625 }
];

const houseWidth = 220;
const houseHeight = 251;

//The first house is the player's home
const homeHouse = houses[0];
const homeDoorX = homeHouse.x + houseWidth / 2;
const homeDoorY = homeHouse.y + houseHeight;

//Spawn in front of the home entrance
let characterX = homeDoorX - frameSize / 2;
let characterY = homeDoorY + 60 - 90;

//Animation variables
let currentDirection = 0;
let currentFrame = 0;
let isMoving = false;
let isTransitioning = false;

//Movement keys
const keys = {
    w: false,
    a: false,
    s: false,
    d: false
};

//Creates a single decoration on the map
function createDecoration(src, className, x, y, width, height) {

    const image = document.createElement("img");

    image.src = src;
    image.alt = "";
    image.className = "village-object " + className;

    image.style.left = x + "px";
    image.style.top = y + "px";
    image.style.width = width + "px";
    image.style.height = height + "px";

    //Sort objects by their bottom edge, like the home room
    image.style.zIndex = Math.round(y + height);

    decorations.appendChild(image);

    return image;

}

//Creates the border forest on all four sides
function createTreeBorders() {

    const treeWidth = 84;
    const treeHeight = 142.5;
    const columns = Math.ceil(mapWidth / treeWidth);

    //Evenly space the trees so there are no gaps at the edges
    const spacingX = (mapWidth - treeWidth) / (columns - 1);

    for (let i = 0; i < columns; i++) {

        const x = i * spacingX;

        createDecoration(
            "../assets/tree.png", "border-tree",
            x, 0, treeWidth, treeHeight
        );

        createDecoration(
            "../assets/tree.png", "border-tree",
            x, mapHeight - treeHeight, treeWidth, treeHeight
        );

    }

    //Left and right tree borders
    const rows = Math.ceil((mapHeight - 2 * treeHeight) / 108);

    for (let i = 0; i < rows; i++) {

        const y = treeHeight +
            i * ((mapHeight - 3 * treeHeight) / (rows - 1));

        createDecoration(
            "../assets/tree.png", "border-tree",
            0, y, treeWidth, treeHeight
        );

        //Checks whether the tree overlaps the exit opening
        const overlapsExit = (
            y < exitBottom &&
            y + treeHeight > exitTop
        );

        //Only creates right-side trees outside the opening
        if (!overlapsExit) {

            createDecoration(
                "../assets/tree.png", "border-tree",
                mapWidth - treeWidth, y, treeWidth, treeHeight
            );

        }

    }

}

//Creates a large Christmas tree in the middle of the village
function createChristmasTree() {

    //Enlarged factor of christmas tree
    const enlargeFactor = 5;
    const treeWidth = 57 * enlargeFactor;
    const treeHeight = 104 * enlargeFactor;

    const x = (mapWidth - treeWidth) / 2;
    const y = (mapHeight - treeHeight) / 2;

    createDecoration(
        "../assets/home/christmastree.png",
        "christmas-tree",
        x, y, treeWidth, treeHeight
    );

    //Collision
    obstacles.push({
        left: x + 38,
        right: x + treeWidth - 38,
        top: y + treeHeight * 0.58,
        bottom: y + treeHeight
    });

}

//Creates houses and a candy cane on each side
function createHouses() {

    const caneWidth = 57;
    const caneHeight = 80;

    for (const house of houses) {

        createDecoration(
            "../assets/HOUSE.png",
            "village-house",
            house.x, house.y, houseWidth, houseHeight
        );

        //House collision is around the building, not the roof
        obstacles.push({
            left: house.x + 18,
            right: house.x + houseWidth - 18,
            top: house.y + 112,
            bottom: house.y + houseHeight
        });

        //Align both candy canes with the bottom of each house
        const caneY = house.y + houseHeight - caneHeight;
        const leftCaneX = house.x - caneWidth - 18;
        const rightCaneX = house.x + houseWidth + 18;

        //Creates the two candy canes
        createDecoration(
            "../assets/candy-cane.png",
            "candy-cane candy-cane-left",
            leftCaneX, caneY, caneWidth, caneHeight
        );

        createDecoration(
            "../assets/candy-cane.png",
            "candy-cane",
            rightCaneX, caneY, caneWidth, caneHeight
        );
        //Collision around the base of each candy cane
        obstacles.push({
            left: leftCaneX + 4,
            right: leftCaneX + 40,
            top: caneY + 52,
            bottom: caneY + caneHeight
        });

        obstacles.push({
            left: rightCaneX + 17,
            right: rightCaneX + 53,
            top: caneY + 52,
            bottom: caneY + caneHeight
        });

    }

}

//Camera follows the player without showing beyond the map
function updateCamera() {

    const cameraWidth = gameContainer.clientWidth;
    const cameraHeight = gameContainer.clientHeight;

    const zoom = Math.max(
        cameraWidth / mapWidth,
        cameraHeight / mapHeight
    ) * zoomAmount;

    let cameraLeft = cameraWidth / 2 -
        (characterX + frameSize / 2) * zoom;

    let cameraTop = cameraHeight / 2 -
        (characterY + frameSize / 2) * zoom;

    cameraLeft = Math.min(
        0,
        Math.max(cameraWidth - mapWidth * zoom, cameraLeft)
    );

    cameraTop = Math.min(
        0,
        Math.max(cameraHeight - mapHeight * zoom, cameraTop)
    );

    gameWorld.style.transform =
        `translate(${cameraLeft}px, ${cameraTop}px) scale(${zoom})`;

}

window.addEventListener("resize", updateCamera);

//Listens for movement keys
document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) {
        event.preventDefault();
        if (!isTransitioning) keys[key] = true;
    }

});

document.addEventListener("keyup", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) keys[key] = false;

});

window.addEventListener("blur", function () {

    for (const key in keys) keys[key] = false;

});

//Checks the character's feet against obstacles
function canMove(x, y) {

    //Adjusted value
    const playerLeft = x + 22;
    const playerRight = x + 42;
    const playerTop = y + 48;
    const playerBottom = y + 60;

    //Checks whether the character is aligned with the exit
    const atExitHeight = (
        playerTop >= exitTop &&
        playerBottom <= exitBottom
    );

    //Extends the right boundary when aligned with the exit
    const rightBoundary = atExitHeight
        ? mapWidth
        : playableRight;

    //Prevents walking outside the playable area
    if (
        playerLeft < playableLeft ||
        playerRight > rightBoundary ||
        playerTop < playableTop ||
        playerBottom > playableBottom
    ) {

        return false;

    }

    //Checks house, tree and candy cane collisions
    for (const obstacle of obstacles) {

        if (
            playerRight > obstacle.left &&
            playerLeft < obstacle.right &&
            playerBottom > obstacle.top &&
            playerTop < obstacle.bottom
        ) {
            return false;
        }

    }

    return true;

}

//Updates the character and its depth on the map
function updateCharacter() {

    character.style.left = characterX + "px";
    character.style.top = characterY + "px";

    characterSprite.style.top =
        -(currentDirection * frameSize) + "px";

    character.style.zIndex = Math.round(characterY + 60);

}

//Returns back to home
function checkHomeEntrance() {

    //Checking location for home entrance
    const feetCenterX = characterX + frameSize / 2;
    const feetTop = characterY + 48;
    const feetBottom = characterY + 60;

    const atDoor = Math.abs(feetCenterX - homeDoorX) <= 32 &&
        feetTop <= homeDoorY + 10 &&
        feetBottom >= homeDoorY;

    if (!isTransitioning && keys.w && atDoor) {

        isTransitioning = true;
        isMoving = false;

        for (const key in keys) keys[key] = false;

        fadeScreen.classList.add("active");

        setTimeout(function () {
            window.location.href = "../home/home.html?from=village";
        }, 800);

    }

}

let lastTime = performance.now();

//Movement loop
function updateMovement(now) {

    const deltaTime = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;

    if (isTransitioning) {

        isMoving = false;

        return;

    }

    let moveX = 0;
    let moveY = 0;

    if (keys.a) {
        moveX -= 1;
        currentDirection = 1;
    }

    if (keys.d) {
        moveX += 1;
        currentDirection = 2;
    }

    if (keys.w) {
        moveY -= 1;
        currentDirection = 3;
    }

    if (keys.s) {
        moveY += 1;
        currentDirection = 0;
    }

    //Keeps diagonal movement at the same speed
    const length = Math.hypot(moveX, moveY) || 1;

    const nextX = characterX +
        moveX / length * moveSpeed * deltaTime;

    const nextY = characterY +
        moveY / length * moveSpeed * deltaTime;

    const previousX = characterX;
    const previousY = characterY;

    if (canMove(nextX, characterY)) {
        characterX = nextX;
    }

    if (canMove(characterX, nextY)) {
        characterY = nextY;
    }

    isMoving =
        characterX !== previousX ||
        characterY !== previousY;

    updateCharacter();
    updateCamera();

    //Checks if player is entering the home
    checkHomeEntrance();

    //Checks if player is leaving for sledding
    checkSledExit();

    if (!isTransitioning) {

        requestAnimationFrame(updateMovement);

    }

}

//Checks if the player is leaving toward the sledding area
function checkSledExit() {

    //Player exact coords for exit
    const playerRight = characterX + 42;
    const playerTop = characterY + 48;
    const playerBottom = characterY + 60;

    //Checks if player is inside the exit opening
    const atExit = (
        playerRight >= mapWidth - 10 &&
        playerTop >= exitTop &&
        playerBottom <= exitBottom
    );

    //Triggers transition when walking right
    if (!isTransitioning && keys.d && atExit) {

        isTransitioning = true;
        isMoving = false;

        //Disables movement
        for (const key in keys) {

            keys[key] = false;

        }

        //Fades screen to black
        fadeScreen.classList.add("active");

        //Transitions to sledding area
        setTimeout(function () {

            window.location.href = "../sled/sled.html";

        }, 800);

    }

}

//Walking animation
setInterval(function () {

    if (isMoving) {
        currentFrame = (currentFrame + 1) % 4;
    } else {
        currentFrame = 0;
    }

    characterSprite.style.left =
        -(currentFrame * frameSize) + "px";

}, 75);

//Create the village
createTreeBorders();
createChristmasTree();
createHouses();

//Initialize movement and camera
updateCharacter();
updateCamera();

requestAnimationFrame(updateMovement);
