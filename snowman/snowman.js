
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

//Pop up constants
//Will look for the score from sessionStorage in gingerbread game
const scorePopup = document.querySelector("#score-popup");
const finalScore = document.querySelector("#final-score");

//Tracks whether the popup is active
let isPopupOpen = false;

//Retrieves the final gingerbread score
const gingerScore = sessionStorage.getItem("gingerScore");


//Checks if the gingerbread game was completed
if (gingerScore !== null) {

    //Displays the player's score
    finalScore.textContent = gingerScore;

    //Makes the popup visible
    scorePopup.hidden = false;

    //Prevents character movement
    isPopupOpen = true;

    //Removes the stored score
    sessionStorage.removeItem("gingerScore");

    //Waits 3 seconds before fading out
    setTimeout(function () {

        scorePopup.classList.add("fade-out");

        //Waits for fade animation to finish
        setTimeout(function () {

            //Hides the popup
            scorePopup.hidden = true;

            //Restores character movement
            isPopupOpen = false;

            //Resets movement keys
            for (const key in keys) {

                keys[key] = false;

            }

        }, 800);

    }, 3000);

}

//Listens for input
document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) {

        event.preventDefault();

        //Prevents input during the popup
        if (isPopupOpen) return;

        keys[key] = true;

    }

});

//Stops when button releases
document.addEventListener("keyup", function (event) {

    const key = event.key.toLowerCase();

    if (key in keys) {

        keys[key] = false;

    }

});

//---------- TREE COLLISIONS ----------

//Prevents character from walking through tree borders
function checkBoundaries() {

    const minX = treeWidth - treePaddingX;

    const maxX =
        mapWidth - characterWidth - treeWidth + treePaddingX;

    const minY = treeHeight - treePaddingY;

    const maxY =
        mapHeight - characterHeight - treeHeight + treePaddingY;

    //Left and right boundaries
    characterX = Math.max(
        minX,
        Math.min(characterX, maxX)
    );

    //Top and bottom boundaries
    characterY = Math.max(
        minY,
        Math.min(characterY, maxY)
    );

}

//Movement
function updateMovement() {

    //Prevents movement while popup is active
    if (isPopupOpen) {

        isMoving = false;

        requestAnimationFrame(updateMovement);

        return;

    }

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
    checkBoundaries();

    //Checks if the character actually moved
    isMoving = (
        characterX !== previousX ||
        characterY !== previousY
    );

    //Updates character position
    character.style.left = characterX + "px";
    character.style.top = characterY + "px";

    //Updates character direction
    characterSprite.style.top =
        -(currentDirection * 64) + "px";

    //Updates camera
    updateCamera();

    requestAnimationFrame(updateMovement);

}

//Animation
setInterval(function () {

    //Checks if moving
    if (isMoving) {

        //Cycles through animation frames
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

//Updates starting camera position
updateCamera();
