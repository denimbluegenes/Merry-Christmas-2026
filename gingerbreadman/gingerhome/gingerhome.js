//Character starting position
let characterX = 200;
let characterY = 150;

character.style.left = characterX + "px";
character.style.top = characterY + "px";

//Character movement speed
const moveSpeed = 3;

//Sets camera zoom
zoomAmount = 2;

//Map dimensions
const mapWidth = 1920;
const mapHeight = 1080;

//Character dimensions
const characterWidth = 64;
const characterHeight = 64;

//Tree dimensions
const treeWidth = 56;
const treeHeight = 95;

//Tree collision padding
const treePaddingX = 15;
const treePaddingY = 20;

//Exit boundaries
const exitTop = 570;
const exitBottom = 795;

//Tracks whether the game is transitioning
let isTransitioning = false;


//Listens for input
// //Checks the keys against key array in shared.js
document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) {
        event.preventDefault();
        keys[key] = true;
    }

});

//Listens for when a button is released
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


//Checks if character is aligned with the exit
function isAtExit() {

    return (
        characterY >= exitTop &&
        characterY + characterHeight <= exitBottom
    );

}


//Prevents character from walking through border trees
function checkBoundaries(previousX) {

    //Determines the collision boundaries
    const minX = treeWidth - treePaddingX;

    const rightBoundary =
        mapWidth - characterWidth - treeWidth + treePaddingX;

    const minY = treeHeight - treePaddingY;

    const maxY =
        mapHeight - characterHeight - treeHeight + treePaddingY;

    //Top and bottom collisions
    characterY = Math.max(
        minY,
        Math.min(characterY, maxY)
    );

    //Keeps character inside the opening while crossing
    if (previousX > rightBoundary) {

        characterY = Math.max(
            exitTop,
            Math.min(characterY, exitBottom - characterHeight)
        );

    }

    //Normal right boundary
    let maxX = rightBoundary;

    //Allows character to walk through the opening
    if (isAtExit()) {
        maxX = mapWidth - characterWidth;
    }

    //Left and right collisions
    characterX = Math.max(
        minX,
        Math.min(characterX, maxX)
    );

}


//Checks if character touches the exit border
function checkExit() {

    //Prevents transition from happening twice
    if (isTransitioning) return;

    if (
        isAtExit() &&
        characterX + characterWidth >= mapWidth
    ) {

        isTransitioning = true;
        isMoving = false;

        //Fade screen to black
        const fadeScreen = document.querySelector("#fade-screen");

        fadeScreen.classList.add("active");

        //Loads the gingerbread game
        setTimeout(function () {

            window.location.href = "../gingergame/ginger.html";

        }, 800);

    }

}


//Character movement
function updateMovement() {

    //Prevents movement during transition
    if (isTransitioning) return;

    isMoving = false;

    //Stores previous character position
    const previousX = characterX;
    const previousY = characterY;

    //Move left
    if (keys.a) {
        characterX -= moveSpeed;
        currentDirection = 1;
        isMoving = true;
    }

    //Move right
    if (keys.d) {
        characterX += moveSpeed;
        currentDirection = 2;
        isMoving = true;
    }

    //Move up
    if (keys.w) {
        characterY -= moveSpeed;
        currentDirection = 3;
        isMoving = true;
    }

    //Move down
    if (keys.s) {
        characterY += moveSpeed;
        currentDirection = 0;
        isMoving = true;
    }

    //Checks tree collision boundaries
    checkBoundaries(previousX);

    //Checks if character actually moved
    isMoving = (
        characterX !== previousX ||
        characterY !== previousY
    );

    //Updates character position
    character.style.left = characterX + "px";
    character.style.top = characterY + "px";

    //Updates character direction
    characterSprite.style.top = -(currentDirection * 64) + "px";

    //Updates camera to follow character
    updateCamera();

    //Checks if character reaches the exit
    checkExit();

    requestAnimationFrame(updateMovement);
}


//Animation for walking
setInterval(function () {

    //Checks if moving
    if (isMoving) {

        //Rolling through animation frame
        currentFrame = (currentFrame + 1) % 4;

        characterSprite.style.left =
            -(currentFrame * 64) + "px";

    } else {

        //Returns character to idle position
        currentFrame = 0;
        characterSprite.style.left = "0px";

    }

}, 75);

//Starts the movement loop
requestAnimationFrame(updateMovement);

//Updates the starting camera position
updateCamera();