const characterSprite =
    document.querySelector(".character-sprite");

    let currentFrame = 0;

    //facing towrads me
    characterSprite.style.top = "0px";

    //running animation
    setInterval(function() {
        // cycling frames 0,1,2,3
        currentFrame = (currentFrame + 1) % 4;

        // moves sheet horizontal
        characterSprite.style.left =
        -(currentFrame * 64) + "px";



    }, 150);
