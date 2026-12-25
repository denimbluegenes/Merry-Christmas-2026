const backgroundMusic = new Audio(
    "../assets/music/ornamentsbyearthtone.mp3"
);

backgroundMusic.loop = true;
backgroundMusic.volume = 0.4;

function startTitleMusic() {
    playMusic(backgroundMusic);
}

startTitleMusic();

//Removes all attribute points to reset
sessionStorage.removeItem("nice");
sessionStorage.removeItem("oneMore");
sessionStorage.removeItem("naughty");

//Resets the saved character for a new playthrough
sessionStorage.removeItem("playerSprite");
sessionStorage.removeItem("playerCustomization");

const bellButton = document.querySelector("#bell-button");
const titleBell = document.querySelector("#title-bell");
const bellSound = new Audio("../assets/sounds/jingle-bell.mp3");


bellButton.addEventListener("click", function() {
    titleBell.src ="../assets/bell.gif";

    // start bell sound
    bellSound.volume = 1;
    bellSound.currentTime = 0;
    bellSound.play();
    
    //fade out time and loop time
     setTimeout(function() {
        const fadeSound = setInterval(function(){
            bellSound.volume -= 0.1;

            if(bellSound.volume <= 0.1) {
                clearInterval(fadeSound);

                bellSound.pause();
                bellSound.currentTime = 0;
                bellSound.volume = 1;
            }
        }, 30);
     }, 700);
     
     // stop bell
    setTimeout(function() {
        titleBell.src = "../assets/bell-still.png";
    }, 1000);
});

const startButton = document.querySelector("#start-button");
const fadeScreen = document.querySelector("#fade-screen");

// start button for fade 
startButton.addEventListener("click", function() {

    // start fade black
    fadeScreen.classList.add("active");


    //wait for fade to finish
    setTimeout(function() {

    window.location.href = 
    "../character-customization/customize.html"
    }, 800);
});


