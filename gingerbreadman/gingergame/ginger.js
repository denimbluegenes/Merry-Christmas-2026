let screenY = "535px"; // Halfway mark for screen

// Sets the start position for the character
let characterX = 100;
character.style.top = screenY;
character.style.left = characterX + "px"; //Registers as 100px

//Score tracker
const scoreNumber = document.querySelector("#score-number");

const scoreReward = 100; //Adds 100 points

const scoreMinus = -50; //Minus 50

let characterScore = 0;

//Max 30 logs will spawn
const maxLog = 30;

let logsCompleted = 0;

let gameEnd = false;


function updatePoints(points) {
    characterScore += points;
    scoreNumber.textContent = characterScore;
}


// Sets the variables for chubman
const chubman = document.querySelector("#chubman");
const chubmanSprite = document.querySelector(".chubman-sprite");

// Starting position of chubman
chubman.style.top = screenY;
chubman.style.left = characterX + 600 + "px"; //Puts chubman ahead of the character by however many pixels

const groundY = parseFloat(screenY);
let playerY = groundY;

let velocityY = 0;
const gravity = 900; //Gravity value determines how fast he falls
const jumpStrength = 400; //How fast he accelerates up

let isJumping = false;

function jump() {

    //Checks that they haven't jumped
    if (!isJumping) {
        isJumping = true;
        velocityY = -jumpStrength; //Move the character upward
    }
}

document.addEventListener("keydown", function (event) {
    if (event.code === "Space") {
        //Prevents spacebar scrolling
        event.preventDefault();


        if (!event.repeat) {
            jump();
        }

    }
});

let lastJumpTime = performance.now();

function updateJump(currentTime) {

    //
    const deltaTime = Math.min(
        (currentTime - lastJumpTime) / 1000,
        0.05
    );

    lastJumpTime = currentTime;

    if (isJumping) {

        // Apply gravity
        velocityY += gravity * deltaTime; //Moves the character down

        // Update vertical position
        playerY += velocityY * deltaTime;

        // Check if character has landed
        if (playerY >= groundY) {

            playerY = groundY;
            velocityY = 0;
            isJumping = false;

        }

        // Apply position to character
        character.style.top = playerY + "px";

    }

    requestAnimationFrame(updateJump);

}

requestAnimationFrame(updateJump);

// Total amount of sprites in one row
let row = 4;

let frame = 0;
let direction = 2; // right-facing row

// Sets the character to face right
characterSprite.style.top = -(direction * 64) + "px";

// Animation for running
setInterval(function () {

    //Main character animation running
    frame = (frame + 1) % row;
    characterSprite.style.left = -(frame * 64) + "px";

    //Chubman animation
    chubmanSprite.style.left = -(frame * 64) + "px";
}, 75);

//Random number generator between min and max
function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function checkCollision(object1, object2) {

    const box1 = object1.getBoundingClientRect();
    const box2 = object2.getBoundingClientRect();

    // Character hitbox padding
    //Shrinks the hitbox that's being checked closer to the character size
    const playerPaddingX = box1.width * 0.20;
    const playerPaddingY = box1.height * 0.10;

    // Log hitbox padding
    //Shrinks the log hitbox
    const logPaddingX = box2.width * 0.15;
    const logPaddingY = box2.height * 0.20;

    return (
        box1.left + playerPaddingX < box2.right - logPaddingX &&
        box1.right - playerPaddingX > box2.left + logPaddingX &&
        box1.top + playerPaddingY < box2.bottom - logPaddingY &&
        box1.bottom - playerPaddingY > box2.top + logPaddingY
    );
}


//Log spacing calculator
function logSpacing() {

    let chance = Math.random();

    if (chance < 0.3) {
        // Tight spacing
        return randomNumber(1200, 1800);
    }

    else if (chance < 0.8) {
        // Normal spacing
        return randomNumber(1800, 3000);
    }

    else {
        // Wide spacing
        return randomNumber(3000, 5000);
    }
}

//Spawn logs
function spawnLog() {

    //Prevents multiple collisions from registering
    let hasCollided = false;

    // Create log container
    const logDiv = document.createElement("div");
    logDiv.classList.add("log");

    // Create the log image
    const logImage = document.createElement("img");
    logImage.src = "../../assets/log.gif";
    logImage.classList.add("log-image");

    // Put image inside container
    logDiv.appendChild(logImage);

    // Put log into game world
    gameWorld.appendChild(logDiv);

    // Starting position of the log
    let logX = character.offsetLeft + 1500;
    let logY = screenY;

    logDiv.style.left = logX + "px";
    logDiv.style.top = logY;

    // Speed of log
    const logSpeed = 200;
    let lastTime = performance.now();

    //Setting passed to false before log rolls through
    let hasPassed = false;

    function moveLog(currentTime) {
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;

        logX -= logSpeed * deltaTime;
        logDiv.style.left = logX + "px";

        // Award points when the player clears the log
        // Award points when the player clears the log
        if (!hasPassed &&
            logX + logDiv.offsetWidth < character.offsetLeft) {

            hasPassed = true;

            updatePoints(scoreReward);

            logDiv.remove();

            completeLog();

            return;
        }

        // Check for collision with the character
        if (!hasCollided && checkCollision(character, logDiv)) {

            hasCollided = true;
            hasPassed = true;

            logDiv.remove();

            updatePoints(scoreMinus);

            completeLog();

            return;
        }

        // Remove log once it leaves the world
        if (logX < -logDiv.offsetWidth) {
            logDiv.remove();
            return;
        }

        requestAnimationFrame(moveLog);
    }

    requestAnimationFrame(moveLog);
}

//Chubman jumping
function updateChubman() {

    const logs = document.querySelectorAll(".log");

    const chubmanLeft = chubman.offsetLeft;
    const chubmanRight = chubmanLeft + chubman.offsetWidth;

    const jumpDistance = 55;

    let jumpHeight = 0;

    //Detects each log
    logs.forEach(function (log) {

        const logLeft = log.offsetLeft;
        const logRight = logLeft + log.offsetWidth;

        if (log.offsetWidth === 0) return;

        // Distance before the log reaches Chubman
        const distance = logLeft - chubmanRight;

        // Distance after the log passes Chubman
        const passedDistance = chubmanLeft - logRight;

        // Ignore logs that are too far away
        if (distance > jumpDistance) return;
        if (passedDistance > jumpDistance) return;

        // Calculate the full distance of the jump
        const jumpLength =
            chubman.offsetWidth +
            log.offsetWidth +
            jumpDistance * 2;

        // Calculate jump progress from 0 to 1
        const progress =
            (chubmanRight + jumpDistance - logLeft)
            / jumpLength;

        // Calculate the height needed to clear the log
        const clearance = Math.max(
            0,
            groundY + chubman.offsetHeight - log.offsetTop
        ) + 8;

        const edge = jumpDistance / jumpLength;

        const peakHeight =
            clearance / (4 * edge * (1 - edge));

        // Create a curved jump
        const height =
            4 * peakHeight * progress * (1 - progress);

        jumpHeight = Math.max(jumpHeight, height);

    });

    chubman.style.top = (groundY - jumpHeight) + "px";

    requestAnimationFrame(updateChubman);
}

let logSpawned = 0;

function spawnNextLog() {

    // Stop spawning after 30 logs
    if (logSpawned >= maxLog || gameEnd) {
        return;
    }

    spawnLog();

    logSpawned++;

    let delay = logSpacing(); //Determine a random time to spawn next log

    setTimeout(spawnNextLog, delay); //Spawn the next log after delay
}

//End game
function endGame() {
    if (gameEnd) return;

    gameEnd = true;


    //Selects fadeScreen in CSS
    const fadeScreen = document.querySelector("#fade-screen");

    //Saves player's final score
    //Session storage is a built in JS class that can store variables in between pages when browsing on the same site
    sessionStorage.setItem("gingerScore", characterScore);

    //Transitions to snowman home
    setTimeout(function () {

        window.location.href = "../../snowman/snowman.html";

    }, 800);
}

function completeLog() {

    logsCompleted++;

    if (logsCompleted >= maxLog) {
        endGame();
    }
}

spawnNextLog();

//Updates chubman jumping
requestAnimationFrame(updateChubman);

updateCamera();