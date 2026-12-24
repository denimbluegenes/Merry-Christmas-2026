//Character starting position
let characterX = 200;
let characterY = 535;

//Zoom amount
zoomAmount = 2.0;

character.style.left = characterX + "px";
character.style.top = characterY + "px";

//Character movement speed
const moveSpeed = 3;

//Map dimensions
const mapWidth = 1920;
const mapHeight = 1080;

//Character dimensions
const characterWidth = 64;
const characterHeight = 64;

//Dialogue elements
const fillerOne = document.querySelector("#filler-one");

const dialogueBox = document.querySelector("#dialogue-box");

const dialogueName = document.querySelector("#dialogue-name");

const dialogueText = document.querySelector("#dialogue-text");

//Dialogue box opened or not
let isDialogueOpen = false;

//Stores dialogue messages
let dialogueLines = [];

//Tracks the current dialogue line
let dialogueIndex = 0;

//Prevents dialogue from repeatedly triggering
let fillerOneTriggered = false;

//Interaction distance
const interactionDistance = 24;

//Playable area
const playableTop = 400;
const playableBottom = 750;

//Tree dimensions
const treeWidth = 56;

//Tree collision padding
const treePaddingX = 15;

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

    //Closes dialogue with Space
    if (isDialogueOpen && event.code === "Space") {

        event.preventDefault();

        if (!event.repeat) {
            nextDialogue();
        }

        return;

    }

    //Character movement
    if (key in keys) {

        event.preventDefault();

        if (isPopupOpen || isDialogueOpen || isCustomizingSnowman) return;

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

//Prevents character from walking through tree borders
function checkBoundaries() {

    //Left and right tree boundaries
    const minX = treeWidth - treePaddingX;

    const maxX =
        mapWidth - characterWidth - treeWidth + treePaddingX;

    //Top and bottom playable boundaries
    const minY = playableTop;

    const maxY = playableBottom - characterHeight;

    //Restricts horizontal movement
    characterX = Math.max(
        minX,
        Math.min(characterX, maxX)
    );

    //Restricts vertical movement
    characterY = Math.max(
        minY,
        Math.min(characterY, maxY)
    );

}

//Movement
function updateMovement() {

    //Prevents movement while popup is active
    if (isPopupOpen || isDialogueOpen || isCustomizingSnowman) {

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

    //Checks NPC interaction every frame
    checkFillerOneInteraction();

    requestAnimationFrame(updateMovement);

}

//Checks if the player is touching tony
function checkFillerOneInteraction() {

    //Tony is filler one, erilyn is filler two
    const npcX = fillerOne.offsetLeft;
    const npcY = fillerOne.offsetTop;

    const npcWidth = fillerOne.offsetWidth;
    const npcHeight = fillerOne.offsetHeight;

    //Notes down player current position
    const playerRight = characterX + characterWidth;
    const playerBottom = characterY + characterHeight;

    //NPC hitbox
    const npcRight = npcX + npcWidth;
    const npcBottom = npcY + npcHeight;

    //Checks if the characters overlap vertically
    const verticalOverlap = (
        characterY < npcBottom &&
        playerBottom > npcY
    );

    //Checks if the player is touching the NPC
    const isTouching = (
        playerRight >= npcX &&
        characterX <= npcRight &&
        verticalOverlap
    );

    //Checks if the player is close to the NPC's left side
    const isCloseLeft = (
        playerRight >= npcX - interactionDistance &&
        characterX <= npcX &&
        verticalOverlap
    );

    //Resets interaction when the player walks away
    if (!isTouching && !isCloseLeft) {

        fillerOneTriggered = false;

        return;

    }

    //Prevents repeated dialogue
    if (fillerOneTriggered || isDialogueOpen) return;

    fillerOneTriggered = true;

    openDialogue([

        {
            name: "GOD",
            text: "The player finds Tony and Erilyn beside a giant pile of snow"
        },

        {
            name: "Tony:",
            text: "There you are! Where have you been?"
        },

        {
            name: "Erilyn",
            text: "Oh! Come over here!"
        },

        {
            name: "GOD",
            text: "The player walks toward them."
        },

        {
            name: "Tony",
            text: "We're trying to build the biggest snowman ever, but we need your help."
        },
        {
            name: "Erilyn",
            text: "I found a bunch of stuff you can decorate it with. You pick everything, Tony will put it on, and I'll keep packing the snow."
        },

    ]);

}

//Opens dialogue
function openDialogue(messages) {

    //Put dialogue in
    dialogueLines = messages;

    dialogueIndex = 0;

    //Shows the dialogue box
    dialogueBox.hidden = false;

    isDialogueOpen = true;
    isMoving = false; //Disables movement during dialogue

    //Displays the first dialogue line
    showDialogueLine();

    //Disables movement keys
    for (const key in keys) {

        keys[key] = false;

    }

}

//FUnction to show multiple dialogue line
function showDialogueLine() {

    const line = dialogueLines[dialogueIndex];

    //Gets the dialogue name, and the text
    dialogueName.textContent = line.name;
    dialogueText.textContent = line.text;

}

//Moves to the next line of the dialogue array
function nextDialogue() {

    dialogueIndex++;

    if (dialogueIndex < dialogueLines.length) {

        showDialogueLine();

    } else {

        closeDialogue();

        //Opens snowman customization
        if (!hasCustomizedSnowman) {

            openSnowmanCustomization();

        }

    }

}

//Closes dialogue
function closeDialogue() {

    dialogueBox.hidden = true;

    isDialogueOpen = false;

}

//Animation for moving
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


//Updates starting camera position
updateCamera();

//Check for interaction with NPC
checkFillerOneInteraction();

//Starts the movement loop
requestAnimationFrame(updateMovement);

