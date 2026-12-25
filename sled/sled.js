const sledMusic = new Audio("../assets/music/sled.mp3");

sledMusic.volume = 0.4;
sledMusic.loop = true;

//Camera zoom amount
zoomAmount = 1.55;

// const = variabables dont plan to assign
// let = varibale for value changing during js/gameplay
const sled = document.querySelector("#sled");
const obstacleLayer = document.querySelector("#sledding-obstacle-layer");
const scoreNumber = document.querySelector("#score-number");

//keeps track of candy cane
let sleddingObstacles = [];

// now im adding bells yay ...im surprised how far ive learned
let jingleBells = [];
sledScore = 0; //Reset score to 0
let bellsSpawned = 0;
const totalBells = 40;


//controls how often they appear for candy
let obstacleSpawnTimer = 0;
let obstacleSpawnDelay = 100;

// controls how often they appear for bells
let bellSpawnTimer = 0;
let bellSpawnDelay = 190;

//Character starting position
character.style.left = "30px";
character.style.top = "510px";

//Face right
currentDirection = 2;

updateCamera();

// horiztonal lanes
const candyCaneLanes = [20, 38, 62, 85];

let nearSled = false;
let isRidingSled = false;
let sledStartTop = sled.offsetTop;
let isSledMoving = false;
let sledEndingStarted = false;

//level1//
const sledPlayer = document.querySelector("#sled-player");
const sledCharacterFrame = document.querySelector("#sled-character-frame");
const sledSprite = document.querySelector("#sled-sprite");
const sledLevel = document.querySelector("#sled-level");
const sledMap = document.querySelector("#sled-map");

//lvl 1 game stats//
let sledGameStarted = false;
//this precents gameplay continue after ending
let sledGameEnded = false;
const sledGameDuration = 75000;

// spawn for stuff down the sled
function spawnCandyCane () {
    // only spawn when lvl 1 active
    if (!sledGameStarted || sledGameEnded) return;

    //count frames
    obstacleSpawnTimer++;

    if(obstacleSpawnTimer < obstacleSpawnDelay) return;

    //distance between 
    const minSpacing = 140;

    // lanes with enough horizontal space 
    const availableLanes = candyCaneLanes.filter(lane =>
        sleddingObstacles.every(obstacle =>
            Math.abs(lane - obstacle.startX) *
            window.innerWidth / 100 >= minSpacing
        )
    );

    // do not spawn if lane is busy
    if (availableLanes.length ===0) return;

    //chooses free lane
    const lane = availableLanes[
        Math.floor(Math.random() * availableLanes.length)
    ];

    //creates candy cane
    const candy = document.createElement("img");

    candy.src ="../assets/candy-cane.png";
    candy.classList.add("candy-obstacle");
    candy.alt = "Candy cane obstacle";
    obstacleLayer.appendChild(candy);

    //rememrbing start and positon and movement
    sleddingObstacles.push({
        element: candy,
        startX: lane,
        side: lane < 50 ? "left" : "right",
        position: 40,
        speed: 0.25,
        hasPassedPlayer: false
    });

    // reset timer for next candy
    obstacleSpawnTimer = 0;
}

// gort use this for logs oki
function spawnJingleBell() {
    // can spawn only during the sled game
    if (!sledGameStarted || sledGameEnded) return;

    // stop once 15 bells have spawned
    if (bellsSpawned >= totalBells) return;
    
    // count frames until next bell
    bellSpawnTimer++;

    // not time yet
    if(bellSpawnTimer < bellSpawnDelay) return;

    // bell creation
    const bell = document.createElement("img");
    bell.src ="../assets/jinglebell.png";
    bell.classList.add("jingle-bell");

    // creating lanes
    const lane = candyCaneLanes [
        Math.floor(Math.random() * candyCaneLanes.length)   
    ];

    obstacleLayer.appendChild(bell);

    jingleBells.push({
        element: bell,
        startX: lane,
        side: lane < 50? "left" : "right",
        position: 40,
        speed: 0.25
    });

    bellsSpawned++;

    // restart timer for next bell
    bellSpawnTimer = 0;
}

function updateJingleBells(){
    for (let i = jingleBells.length - 1; i >= 0; i --) {
        const bell = jingleBells[i];

        // move down mountain
        bell.position += bell.speed;

        //remove once passs screen
        if (bell.position > 100) {
            bell.element.remove();
            jingleBells.splice(i, 1);
            continue;
        }

        // how close it is to player
        const progress = Math.min(
            (bell.position - 40) / 75,
            1
        );

        const y = bell.position;

        // start from bells lane
        let x = bell.startX;

        // follow same curve as image
        if (bell.side === "left") {
            x += Math.sin(progress * Math.PI) * 5;
        } else {
            x -= Math.sin(progress * Math.PI) * 5;
        }

        // bell growth til end
        const size = 10 + progress * 100;

        // movment and resize
        bell.element.style.left = x + "%";
        bell.element.style.top = y + "%";
        bell.element.style.width = size + "px";

        // bell + hitbox player
        const bellRect = bell.element.getBoundingClientRect();
        const playerRect = sledPlayer.getBoundingClientRect();

        const collected = 
        bellRect.left < playerRect.right &&
        bellRect.right > playerRect.left &&
        bellRect.top < playerRect.bottom &&
        bellRect.bottom > playerRect.top;

        if(collected){
            //adds x points i want
            sledScore += 100;

            scoreNumber.textContent = sledScore;

            console.log("Score:", sledScore);

            // remove bell collected
            bell.element.remove();
            jingleBells.splice(i, 1);

            continue;
            
        }
    }
}
// omgee this is the main stuff for obstracle re look at this spar time

function updateSledding() {
    for (let i = sleddingObstacles.length - 1; i >= 0; i--) {
        const obstacle = sleddingObstacles[i];

        // candy moves down
        obstacle.position += obstacle.speed;

        //remove candy after its gone
        if (obstacle.position > 100) {
            obstacle.element.remove();
            sleddingObstacles.splice(i, 1);
            continue;
        }

        // position into progress 0 - 1
        const progress = Math.min((obstacle.position - 40) / 75, 1);

        const y = obstacle.position;

        //start at original spawn point
        let x = obstacle.startX;

        // follow mountain curve
        if (obstacle.side === "left") {
            x += Math.sin(progress * Math.PI) * 5;
        } else {
            x -= Math.sin(progress * Math.PI) * 5;
        }

        // growth
        const size = 10 + progress * 400;

        //position & size
        obstacle.element.style.left = x + "%";
        obstacle.element.style.top = y + "%";
        obstacle.element.style.width = size + "px";

        // check position of candy cane, character, and sled
        const candyRect = obstacle.element.getBoundingClientRect();
        const playerRect = sledPlayer.getBoundingClientRect();
        
        const collisionLeft = playerRect.left + 35;
        const collisionRight = playerRect.right - 35;

        const collisionLine = playerRect.bottom - 20;

        const hitsHorizontally =
            candyRect.left < collisionRight &&
            candyRect.right > collisionLeft;
            
        if (!obstacle.hasPassedPlayer) {
            obstacle.element.style.zIndex = "1";
        }

        // candy reaches player
        if (
            !obstacle.hasPassedPlayer &&
            candyRect.bottom >= collisionLine
        ) {
            obstacle.hasPassedPlayer = true;

            // candy in front
            obstacle.element.style.zIndex = "3";

            // hit if lined up
            if (hitsHorizontally) {
                obstacle.hit = true;
                obstacle.element.classList.add("hit");

                // lose points
                sledScore -=50;
                scoreNumber.textContent = sledScore;

                console.log ("Score:". sledScore);
            }
        }
    }
}



/*-----------------------------*/
//character position
let playerPosition = 50;
//speed for player
let playerSpeed = 0;
//tracks direction 
let steeringDirection =0;

// end animation scale
let sledEndscale = 1;

function startSledLevel () {
    isRidingSled = true;

    const fadeScreen = document.querySelector("#fade-screen");

    fadeScreen.classList.add("active");

    setTimeout(function() {

    //hides gameworld
    gameWorld.style.display = "none";
    //shows sled level
    sledLevel.style.display = "block";

    sledGameStarted = true;


    // start level 1 music
    sledMusic.currentTime = 0;
    playMusic(sledMusic);

    setTimeout(function() {
        endSledGame();
    }, sledGameDuration);

    playerPosition = 60;
    playerSpeed = 0;
    steeringDirection = 0;

    sledPlayer.style.left = playerPosition + "%";

    fadeScreen.classList.remove("active");

    }, 800);
}

//sled movment settings
const maxPlayerSpeed = 0.45;
const acceleration = 0.08;

//sled game key controls
document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (key === "a") {
        steeringDirection = -1;
    }
    if (key === "d") {
        steeringDirection = 1;
    }
});

document.addEventListener("keyup", function(event){
    const key = event.key.toLowerCase();

    if(key === "a" || key === "d") {
        steeringDirection = 0;
    }
});

//has to go outside of the eventlistner, bcs it continusoly updates movment. eventlistenr waits for key action
function moveSledPlayer() {
    if (sledGameStarted && !sledGameEnded) {
        //has tp spawn inside the move function 
        spawnCandyCane();
        spawnJingleBell();
        updateJingleBells();
        updateSledding();

        const targetSpeed = steeringDirection * maxPlayerSpeed;

        playerSpeed += (targetSpeed - playerSpeed) * acceleration;

        playerPosition += playerSpeed;

        playerPosition = Math.max(8, Math.min(92, playerPosition));

        sledPlayer.style.left = playerPosition + "%";
    }

    requestAnimationFrame(moveSledPlayer);

}
 
moveSledPlayer();


//--------------------------------------------
const pageInfo = new URLSearchParams(window.location.search);

if (pageInfo.get("from") === "home") {
    // spawn inside left entrance
    character.style.left = "30px";
    character.style.top = "510px";
}
else {
    // normal spawn
    character.style.left = "300px";
    character.style.top = "300px";
}

updateCamera();

/* trees = find image with .tree class
treex and treey= position
istouchingtree() = checks character overlaps with boundary 

;
*/

const treePositions = [];
   
    // top bound before diagonal hill 
    // let x = where top row starts (left/right) | x<= = top row ends | += = spacing | y: how far down the top row sits //
    for (let x = 0; x <= 730; x += 56) {
        treePositions.push({ x: x, y:-40 });
    }

    // left boundary + opening //
     for (let y = 0; y <= 420; y += 56) {
        treePositions.push({ x: -20, y:y });
    }

     for (let y = 600; y <= 1000; y += 56) {
        treePositions.push({ x: -20, y:y });
    }
     for (let x = 35; x <= 1840; x += 56) {
        treePositions.push({ x: x, y:1000 });
    }

treePositions.forEach(function(position) {
    const tree = document.createElement("img");


    tree.src = "../assets/tree.png";
    tree.classList.add("tree");

    tree.style.left = position.x + "px";
    tree.style.top = position.y + "px";

    gameWorld.appendChild(tree);
});

const trees= document.querySelectorAll(".tree");

function updateDepth() {
    // stay in middle//
    character.style.zIndex = 2;

    trees.forEach(function(tree) {
        const treeY = tree.offsetTop;

        if (treeY === -40) {
            //top border behind/
            tree.style.zIndex = 1;
        }
        else if (treeY === 1000) {
            //bottom tree borders
            tree.style.zIndex = 3;
        }
        else {
            //side trees/
            const characterBottom = character.offsetTop + 64;
            const treeBase = treeY + 65;

            if (characterBottom < treeBase) {
                tree.style.zIndex = 3;
            } else {
                tree.style.zIndex = 1;
            }
        }
    });
}

function isTouchingTree(x, y) {
    return[...trees].some(function(tree) {
        const treeX = tree.offsetLeft;
        const treeY = tree.offsetTop;

        const treeLeft = treeX + 15;
        const treeRight = treeX + 43;
        const treeTop = treeY + 20;
        const treeBottom = treeY + 40;

        return (
            x < treeRight &&
            x + 64 > treeLeft &&
            y< treeBottom &&
            y + 64 > treeTop
        );
    });
}


/* document.addEventListener("keydown", function(event) {
    console.log(event.key);
}); */

/* addeventlistener = listens for an event
keydown = means a key was presesd
event.key = what key was pressed
console.log = prints resulst in browser code */

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (keys[key] !== undefined) {
        keys[key] = true;
    } // this is for one key hit done */
    if (key === "e" && nearSled && !isRidingSled) {
        
        keys.w = false;
        keys.a = false;
        keys.s = false;
        keys.d = false;
        isMoving = false;
        /*
        sled. off sled = sleds horiz. position
        sled.offsetsled top = vertixal psiton
        pz - converst css in pizel calue*/
        
        // tells game that the player is riding
        isRidingSled = true;

        //needs to place acharcer on sled first
        character.style.left = (sled.offsetLeft - 7) + "px";
        character.style.top = (sled.offsetTop - 35) + "px";

        //face right
        characterSprite.style.top =  "-128px";
        characterSprite.style.left = "0px";

        //animation sled start
        sledStartTop = sled.offsetTop;
        isSledMoving = true;
        moveSled();

        console.log("started lvl 1");
    }
    
});

document.addEventListener("keyup", function(event) {
    const key = event.key.toLowerCase();

    if (keys[key] !== undefined) {
        keys[key] = false;
    }
});


function moveCharacter() {

    if (isRidingSled) {
        requestAnimationFrame(moveCharacter);
        return;
    }

    const speed = 3;
    
    const oldX = character.offsetLeft;
    const oldY = character.offsetTop;

    let nextX = character.offsetLeft;
    let nextY = character.offsetTop;

    if (keys.d) {
        nextX += speed;
        currentDirection = 2;
    }
    else if (keys.a) {
        nextX -= speed;
        currentDirection = 1;
    }
    else if (keys.w) {
        nextY -= speed;
        currentDirection = 3;
    }
    else if (keys.s) {
        nextY += speed;
        currentDirection = 0;
    }

     /*keep character inside map */
    nextX = Math.max(0, Math.min(nextX, 1920 - 64));
    nextY = Math.max(0, Math.min(nextY, 1080 - 64));

    /* tree coliision */
    if(!isTouchingTree(nextX, nextY)) {
        character.style.left = nextX + "px";
        character.style.top = nextY + "px";
    }

        isMoving = (
            character.offsetLeft !== oldX ||
            character.offsetTop !== oldY
        );

    characterSprite.style.top = -(currentDirection * 64) + "px";
    
    updateDepth();
    checkSledDistance();
    updateCamera();
    requestAnimationFrame(moveCharacter);
    checkHomeExit();

}
moveCharacter();

/*
nextX and next Y calc. where player wants to go (have to change statements bcs character is moving X position will pass boundaies)
const old X/ y = remember current position
requestanim = checks for movement
offsetleft = current horizontal position
offsettop = vertical
offsettop: gets character current veritcal positon
character.offsetLeft = reads the characters positoin
add or subtract = calcualte new position 
currentDirection = sprite roaw and frame 
have to put the top (character sprite style) inside the event listener, if its outside it cannot register keys
%4 - keeps the frame number cycling from 0 to 3 instead of continuing forever */

setInterval(function() {
    if (isRidingSled) {
        currentFrame =0;
    }
   else if (isMoving) {
        currentFrame = (currentFrame + 1) % 4;
    } else {
        currentFrame = 0;
    }
    characterSprite.style.left = -(currentFrame *64) + "px";
}, 150);

/* 150 = every x milisecond (0.15 sec) = fast animation */

/* 
math abs = positive distance
distanceX = horizontal
distanceY - vertical */

function checkSledDistance() {
    const playerX = character.offsetLeft;
    const playerY = character.offsetTop;

    const sledX = sled.offsetLeft;
    const sledY = sled.offsetTop;

    const distanceX = Math.abs(playerX - sledX);
    const distanceY = Math.abs(playerY - sledY);

    nearSled = distanceX < 80 && distanceY < 80;
}

//fade animation // 
function loadMap (mapImage) {
    const mapBackground = document.querySelector("#map-background");
    //promise = waiting for new map image to load before continue 
    return new Promise(function(resolve,reject) {
        mapBackground.onload = function() {
            resolve();
    };

    mapBackground.onerror = function() {
        reject("Map failed to load: " + mapImage);
    };

    mapBackground.src = mapImage;
    });
}


function startLevelTransition (mapImage, spawnX, spawnY) {

    const fadeScreen = document.querySelector("#fade-screen");

    // fade
    fadeScreen.classList.add("active");
    
    requestAnimationFrame(function(){
    
    
    //waiting - this is a timer to wait for someting specific i want 
    setTimeout(function() {

        //Level 1
        loadMap(mapImage).then(function() {

            isSledMoving = false;

            character.style.left = spawnX + "px";
            character.style.top = spawnY + "px";

            updateDepth();
            updateCamera();

            //Fade back in
            fadeScreen.classList.remove("active");
        
        }).catch(function(error) {
            console.log(error);
        });

    }, 800);

    });
}

function moveSled() {
    if (!isSledMoving) return;
    // fade into level 1 

    //move right 
    sled.style.left = (sled.offsetLeft +1 ) + "px";
    character.style.left = (character.offsetLeft + 1) + "px";

    //move down hill part
    if (sled.offsetLeft >= 800){
        sled.style.top = (sled.offsetTop + 1) + "px";
        character.style.top = (character.offsetTop + 1) + "px";
    }

    //fade after travel
    if (sled.offsetTop >= sledStartTop + 200){
        isSledMoving = false;
        startSledLevel();
        return;
    }

    updateCamera();
    requestAnimationFrame(moveSled);
}

function fadeOutSledMusic() {

    const musicFade = setInterval(function() {

        sledMusic.volume -= 0.05;

        if (sledMusic.volume <= 0.004) {

            clearInterval(musicFade);

            sledMusic.pause();
            sledMusic.currentTime = 0;

            // reset volume for next time
            sledMusic.volume = 0.4;
        }

    }, 100);
}

function endSledGame () {
     
    if (sledEndingStarted) return;

    sledEndingStarted = true;;
    sledGameEnded = true;

    fadeOutSledMusic();

    // stop level 1 music
    fadeOutSledMusic();

    // steering stops
    steeringDirection = 0;
    playerSpeed = 0;

    // reset animatoin
    sledEndscale = 1;

    moveSledToCenter();
}

// aniamtion

function moveSledToCenter () {
    // move toward center
    playerPosition += (50 - playerPosition) * 0.08;

    sledPlayer.style.left = playerPosition + "%";

    // keep move until center
    if (Math.abs(playerPosition - 50) > 0.5) {
        requestAnimationFrame(moveSledToCenter);
    }
    else {
        playerPosition = 50;
        sledPlayer.style.left = "50%";

        sledRideAway();

    }
}

function sledRideAway(){

    // move up
    const currentBottom = parseFloat (
        getComputedStyle(sledPlayer).bottom
     );

    sledPlayer.style.bottom = (currentBottom + 3) + "px";

    // ho far sled traveled up
    const currentTop = sledPlayer.offsetTop;

    // slow shrink and end character
    sledEndscale -= 0.006;

    // shrink smaller than 35%
    sledEndscale = Math.max(0.35, sledEndscale);
    
    sledPlayer.style.transform =
    `translateX(-50%) scale(${sledEndscale})`;

    //stop near candy spawn area
    if (currentTop > window.innerHeight * 0.4){
        requestAnimationFrame(sledRideAway);
    }
    else {
        fadeToGingerbread();
    }
 }

 // FOR GORT

 function fadeToGingerbread() {

    const fadeScreen = document.querySelector("#fade-screen");

    // fade screen to black
    fadeScreen.classList.add("active");

    // wait for fade animation
    setTimeout(function() {

        window.location.href =
        "../gingerbreadman/gingerhome/gingerhome.html";

    }, 800);
}

// ------------ FOR THE MAIN HTML ------------

function checkHomeExit() {

    const playerX = character.offsetLeft;
    const playerY = character.offsetTop;

    // player walks through left gap
    if (
        playerX <= 5 &&
        playerY > 420 &&
        playerY < 600
    ) {
        goToHome();
    }
}

function goToHome() {

    const fadeScreen = document.querySelector("#fade-screen");

    fadeScreen.classList.add("active");

    setTimeout(function() {

        window.location.href =
            "../home/home.html?from=sled";

    }, 800);
}

// for gort if u want to test immeadaltiy 
// startSledLevel ();