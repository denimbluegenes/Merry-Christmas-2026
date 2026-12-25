//Loads the player's saved customized sprite without changing their animation.
(function () {

    const savedSprite = sessionStorage.getItem("playerSprite");

    if (!savedSprite || !savedSprite.startsWith("data:image/png;base64,")) return;

    //Only the player, including the player riding the sled, uses this image.
    const playerSprites = document.querySelectorAll(
        "#character .character-sprite, #sled-character"
    );

    playerSprites.forEach(function (sprite) {

        sprite.src = savedSprite;

    });

})();
