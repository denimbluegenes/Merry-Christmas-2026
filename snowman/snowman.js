//Character starting position
let characterX = 200;
let characterY = 535;

//Zoom amount
zoomAmount = 2.0;

character.style.left = characterX + "px";
character.style.top = characterY + "px";

const dialogueChoices = document.querySelector("#chubman-choices");
const dialogueContinue = document.querySelector("#dialogue-continue");

let isChoosingDialogue = false;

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

    //Controls dialogue and response choices
    if (isDialogueOpen) {

        //Prevents movement during dialogue
        if (key in keys) event.preventDefault();

        //Selects dialogue options using number keys
        if (isChoosingDialogue && /^[1-9]$/.test(key)) {

            event.preventDefault();

            if (!event.repeat) {

                chooseDialogue(Number(key) - 1);

            }

        } else if (event.code === "Space") {

            //Allows Space to activate a focused choice button
            if (
                isChoosingDialogue &&
                event.target?.closest?.(".chubman-choice")
            ) return;

            event.preventDefault();

            if (!event.repeat && !isChoosingDialogue) {

                nextDialogue();

            }

        }

        return;

    }

    //Character movement
    if (key in keys) {

        event.preventDefault();

        //Prevents movement during popups or customization
        if (
            isPopupOpen ||
            isDialogueOpen ||
            isCustomizingSnowman
        ) return;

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

    if (!isTouching && !isCloseLeft) {

        return;

    }

    //Prevents repeated dialogue
    if (fillerOneTriggered || isDialogueOpen) return;

    fillerOneTriggered = true;


    //Dialogue option
    openDialogue([

        {
            name: "Tony",
            text: "There you are! Where have you been?"
        },

        {
            name: "Erilyn",
            text: "Oh! Come over here!"
        },

        {
            name: "GOD.",
            text: "The player walks towards them."
        },

        {
            name: "Tony",
            text: "We're trying to build the biggest snowman ever, but we need your help."
        },

        {
            name: "Erilyn",
            text: "I found a bunch of stuff you can decorate it with. You pick everything, Tony will put it on, and I’ll keep packing the snow.",

            choices: [

                {
                    text: "Aww, okay! Let’s make him cute.",

                    attribute: "nice",

                    response: [
                        {
                            name: "Erilyn",
                            text: "Thank you! We really appreciate it."
                        }
                    ]
                },

                {
                    text: "So basically, I get to boss Tony around?",

                    attribute: "oneMore",

                    response: [
                        {
                            name: "Tony",
                            text: "Who's bossing who around?!!"
                        }
                    ]
                },

                {
                    text: "Tony does whatever I tell him to? I like this game already.",

                    attribute: "naughty",

                    response: [
                        {
                            name: "Tony",
                            text: "…We’re still talking about the snowman, right?"
                        },
                        {
                            name: "Erilyn",
                            text: "Don’t ask questions you don’t want the answer to."
                        }
                    ]
                }

            ]
        },

        {
            name: "Erilyn",
            text: "I found a bunch of stuff you can decorate it with. You pick everything, Tony will put it on, and I'll keep packing the snow."
        }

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

    isChoosingDialogue = false;

    //Gets the dialogue name and text
    dialogueName.textContent = line.name;
    dialogueText.textContent = line.text;

    dialogueText.hidden = false;

    //Hides response options
    dialogueChoices.replaceChildren();
    dialogueChoices.hidden = true;

    dialogueContinue.textContent = "SPACE to continue";

}

//Dialogue choice
function showDialogueChoices() {

    const choices = dialogueLines[dialogueIndex].choices;

    isChoosingDialogue = true;

    dialogueName.textContent = "You";

    dialogueText.hidden = true;

    dialogueChoices.replaceChildren();
    dialogueChoices.hidden = false;

    dialogueContinue.textContent = "Choose a response";

    choices.forEach(function (choice, index) {

        const button = document.createElement("button");

        button.type = "button";

        button.classList.add("chubman-choice");

        button.textContent = (index + 1) + ". " + choice.text;

        button.addEventListener("click", function () {

            chooseDialogue(index);

        });

        dialogueChoices.appendChild(button);

    });

}

//Player dialogue choices
function chooseDialogue(index) {

    if (!isDialogueOpen || !isChoosingDialogue) return;

    const line = dialogueLines[dialogueIndex];

    const choice = line.choices[index];

    if (!choice) return;

    //Awards the player's selected attribute
    increaseAttribute(choice.attribute);

    //Adds the NPC's response to the conversation
    dialogueLines.splice(

        dialogueIndex + 1,
        0,
        ...(choice.response || [])

    );

    dialogueIndex++;

    showDialogueLine();

}

//Moves to the next line of the dialogue array
function nextDialogue() {

    if (!isDialogueOpen || isChoosingDialogue) return;

    const line = dialogueLines[dialogueIndex];

    //Checks whether the current dialogue contains choices
    if (line.choices && line.choices.length > 0) {

        showDialogueChoices();

        return;

    }

    dialogueIndex++;

    if (dialogueIndex < dialogueLines.length) {

        showDialogueLine();

    } else {

        closeDialogue();

    }

}

//Closes dialogue
function closeDialogue() {

    dialogueBox.hidden = true;

    dialogueChoices.hidden = true;
    dialogueChoices.replaceChildren();

    isDialogueOpen = false;
    isChoosingDialogue = false;

    //Opens snowman customization
    openSnowmanCustomization();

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

