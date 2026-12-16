//Character starting position
let characterX = 200;
let characterY = 150;

character.style.left = characterX + "px";
character.style.top = characterY + "px";

//Character movement speed
const moveSpeed = 3;

//Sets camera zoom
zoomAmount = 2;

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

//Character movement
function updateMovement() {

    isMoving = false;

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

    //Prevents character from leaving the map
    characterX = Math.max(0, Math.min(characterX, 1920 - 64));
    characterY = Math.max(0, Math.min(characterY, 1080 - 64));

    //Updates character position
    character.style.left = characterX + "px";
    character.style.top = characterY + "px";

    //Updates character direction
    characterSprite.style.top = -(currentDirection * 64) + "px";

    //Updates camera to follow character
    updateCamera();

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