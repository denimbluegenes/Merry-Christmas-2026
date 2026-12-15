function playMusic(audio) {

    // try playing immediately
    audio.play().catch(function() {

        // browser blocked autoplay
        function unlockMusic() {
            audio.play();

            document.removeEventListener("click", unlockMusic);
            document.removeEventListener("keydown", unlockMusic);
        }

        // wait for player's first interaction
        document.addEventListener("click", unlockMusic);
        document.addEventListener("keydown", unlockMusic);
    });
}