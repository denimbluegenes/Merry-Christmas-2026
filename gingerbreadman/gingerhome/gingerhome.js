//Character starting position
let characterX = 200;
let characterY = 150;

character.style.left = characterX + "px";
character.style.top = characterY + "px";

//Allows mrs chubman to be talked to once
let hasTalkedToMrsChubman = false;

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


//House and NPC elements
const gingerHouse = document.querySelector("#ginger-house");
const mrsChubman = document.querySelector("#mrs-chubman");
const interactionPrompt = document.querySelector("#interaction-prompt");

//Distance from Mrs. Chubman at which the player can talk
const interactionDistance = 64;

//Dialogue elements
const dialogueOverlay = document.querySelector("#arrival-dialogue");
const dialogueName = document.querySelector("#dialogue-name");
const dialogueText = document.querySelector("#dialogue-text");
const dialogueContinue = document.querySelector("#dialogue-continue");
const dialogueChoices = document.querySelector("#dialogue-choices");

let isDialogueOpen = false;
let isChoosingDialogue = false;
let dialogueLines = [];
let dialogueIndex = 0;


//Dialogue for the second level
const chubmanDialogue = [

    {
        name: "GOD",
        text: "You find Mrs. Gingerbread crying outside her house"
    },

    {
        name: "Mrs. Gingerbread",
        text: "Oh thank goodness! My husband has been missing for two weeks. I've searched everywhere...",

        choices: [

            {
                text: "Oh no... I'm so sorry. I'll help you find him",
                attribute: "nice",
                response: [

                    {
                        name: "Mrs. Chubman",
                        text: "Thank you, dear! That would mean so much to me."
                    }

                ]
            },

            {
                text: "Two weeks?! Girl, we need to go find your man.",
                attribute: "oneMore",
                response: [

                    {
                        name: "Mrs. Chubman",
                        text: "I last saw him running towards the right! You might find him there"
                    }

                ]
            },

            {
                text: "Your husband disappeared? Don't worry, I'm great at chasing men.",
                attribute: "naughty",
                response: [

                    {
                        name: "Mrs. Chubman",
                        text: "…I’m not sure if that makes me feel better."
                    }

                ]
            }

        ]
    },

    {
        name: "Mrs. Chubman",
        text: "Good luck, and be careful out there!"
    }

];


//Reads the message
function openDialogue(messages) {

    if (!Array.isArray(messages) || messages.length === 0) return;

    dialogueLines = [...messages];
    dialogueIndex = 0;

    isDialogueOpen = true;
    isMoving = false;

    for (const key in keys) keys[key] = false;

    interactionPrompt.hidden = true;
    dialogueOverlay.hidden = false;

    showDialogueLine();

}


//Shows dialogue
function showDialogueLine() {

    const line = dialogueLines[dialogueIndex];

    if (!line) {

        closeDialogue();
        return;

    }

    isChoosingDialogue = false;

    dialogueName.textContent = line.name;
    dialogueText.textContent = line.text;
    dialogueText.hidden = false;

    //Hide any response options from the previous line
    dialogueChoices.replaceChildren();
    dialogueChoices.hidden = true;

    dialogueContinue.textContent = "SPACE to continue";

    dialogueOverlay.setAttribute(
        "aria-describedby",
        "dialogue-text"
    );

    dialogueOverlay.focus({ preventScroll: true });

}


//Replaces the NPC dialogue with the player's choices, in the same box
function showDialogueChoices() {

    const choices = dialogueLines[dialogueIndex].choices || [];

    if (choices.length === 0) return;

    isChoosingDialogue = true;

    //The name tab now belongs to the player
    dialogueName.textContent = "You";

    //Replace the main text with response buttons
    dialogueText.hidden = true;
    dialogueChoices.replaceChildren();
    dialogueChoices.hidden = false;

    dialogueContinue.textContent = "Choose a response";

    choices.forEach(function (choice, index) {

        const button = document.createElement("button");

        button.type = "button";

        button.classList.add("dialogue-choice");

        button.textContent = (index + 1) + ". " + choice.text;

        button.addEventListener("click", function () {

            chooseDialogue(index);

        });

        dialogueChoices.appendChild(button);

    });

    dialogueOverlay.setAttribute(
        "aria-describedby",
        "dialogue-continue"
    );

    dialogueOverlay.focus({ preventScroll: true });

}


//Space advances ordinary dialogue or reveals choices after an NPC line
function nextDialogue() {

    if (!isDialogueOpen || isChoosingDialogue) return;

    const line = dialogueLines[dialogueIndex];

    //Show the response options before advancing to the next line
    if (line.choices && line.choices.length > 0) {

        showDialogueChoices();

        return;

    }

    dialogueIndex++;

    showDialogueLine();

}


//Adds the response for the selected answer, then continues the conversation
function chooseDialogue(index) {

    if (!isDialogueOpen || !isChoosingDialogue) return;

    const line = dialogueLines[dialogueIndex];

    const choices = line.choices || [];

    const choice = choices[index];

    if (!choice) return;

    //Increase personality score
    increaseAttribute(choice.attribute);

    //Insert the chosen response immediately after the current line
    dialogueLines.splice(

        dialogueIndex + 1,
        0,
        ...(choice.response || [])

    );

    dialogueIndex++;

    showDialogueLine();

}


//Closes dialogue and restores the player's controls
function closeDialogue() {

    dialogueOverlay.hidden = true;

    dialogueChoices.hidden = true;

    dialogueChoices.replaceChildren();

    isDialogueOpen = false;

    isChoosingDialogue = false;

    //Sets to true to prevent second interaction
    hasTalkedToMrsChubman = true;

    for (const key in keys) keys[key] = false;

    updateInteractionPrompt();

}


//Dialogue controls: Space for normal lines, mouse or number keys for choices
function handleDialogueKey(event) {

    if (!isDialogueOpen) return false;

    //Prevent movement and NPC interaction during the conversation
    const key = event.key.toLowerCase();

    if (key in keys || key === "e") event.preventDefault();

    if (isChoosingDialogue) {

        //The number keys select the corresponding response
        if (/^[1-9]$/.test(key)) {

            event.preventDefault();

            if (!event.repeat) {

                chooseDialogue(Number(key) - 1);

            }

        } else if (
            event.code === "Space" &&
            !event.target?.closest?.(".dialogue-choice")
        ) {

            //Space cannot skip a choice (focused buttons retain native controls)
            event.preventDefault();

        }

    } else if (event.code === "Space") {

        event.preventDefault();

        if (!event.repeat) {

            nextDialogue();

        }

    }

    return true;

}


//Checks if near house
function isTouchingObstacle(x, y) {

    const playerLeft = x + 22;

    const playerRight = x + characterWidth - 22;

    const playerTop = y + 48;

    const playerBottom = y + characterHeight - 4;

    //House collision box
    const houseLeft = gingerHouse.offsetLeft + 18;

    const houseRight =
        gingerHouse.offsetLeft + gingerHouse.offsetWidth - 18;

    const houseTop = gingerHouse.offsetTop + 112;

    const houseBottom =
        gingerHouse.offsetTop + gingerHouse.offsetHeight;

    //NPC collision box
    const npcLeft = mrsChubman.offsetLeft + 2;

    const npcRight =
        mrsChubman.offsetLeft + mrsChubman.offsetWidth - 2;

    const npcTop = mrsChubman.offsetTop;

    const npcBottom =
        mrsChubman.offsetTop + mrsChubman.offsetHeight;

    const touchingHouse = (

        playerLeft < houseRight &&
        playerRight > houseLeft &&
        playerTop < houseBottom &&
        playerBottom > houseTop

    );

    const touchingNPC = (

        playerLeft < npcRight &&
        playerRight > npcLeft &&
        playerTop < npcBottom &&
        playerBottom > npcTop

    );

    return touchingHouse || touchingNPC;

}


//Distance to mrschubman
function isNearMrsChubman() {

    const playerCenterX =
        characterX + characterWidth / 2;

    const playerFeetY =
        characterY + characterHeight - 10;

    const npcCenterX =
        mrsChubman.offsetLeft + mrsChubman.offsetWidth / 2;

    const npcFeetY =
        mrsChubman.offsetTop + mrsChubman.offsetHeight - 6;

    return Math.hypot(

        playerCenterX - npcCenterX,
        playerFeetY - npcFeetY

    ) <= interactionDistance;

}


//Shows the interaction prompt only when the player can talk
function updateInteractionPrompt() {

    //interactionPrompt.hidden = (

    //    isDialogueOpen ||
    //    isTransitioning ||
    //    !isNearMrsChubman()

    //);

}

//Puts the character infront or behind the house
function updateObjectDepth() {

    const playerFeetY =
        characterY + characterHeight - 4;

    for (const object of [gingerHouse, mrsChubman]) {

        const objectBottom =
            object.offsetTop + object.offsetHeight;

        object.style.zIndex =
            playerFeetY < objectBottom ? 3 : 1;

    }

}


//Listens for input
document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();

    //Dialogue controls take priority over character movement
    if (handleDialogueKey(event) || isTransitioning) return;

    //Press E to speak to Mrs. Chubman
    if (
        key === "e" &&
        !event.repeat &&
        isNearMrsChubman() &&
        !hasTalkedToMrsChubman
    ) {

        event.preventDefault();

        openDialogue(chubmanDialogue);

        return;

    }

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

        interactionPrompt.hidden = true;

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

    //Prevents movement while the player is talking
    if (isDialogueOpen) {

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
    checkBoundaries(previousX);

    //Checks house and NPC collisions separately on each axis
    const nextX = characterX;

    const nextY = characterY;

    characterX = previousX;

    characterY = previousY;

    if (!isTouchingObstacle(nextX, previousY)) {

        characterX = nextX;

    }

    if (!isTouchingObstacle(characterX, nextY)) {

        characterY = nextY;

    }

    //Checks if character actually moved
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

    //Updates the position of objects in front of or behind the player
    updateObjectDepth();

    //Checks whether Mrs. Chubman is close enough to interact
    updateInteractionPrompt();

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


//Updates initial depth and interaction prompt
updateObjectDepth();

updateInteractionPrompt();

//Starts the movement loop
requestAnimationFrame(updateMovement);

//Updates the starting camera position
updateCamera();