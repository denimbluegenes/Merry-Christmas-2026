//Chubman's dialogue
(function () {

    //NPC and existing dialogue box elements
    const chubman = document.querySelector("#chubman");
    const box = document.querySelector("#dialogue-box");
    const name = document.querySelector("#dialogue-name");
    const text = document.querySelector("#dialogue-text");
    const continueText = document.querySelector("#dialogue-continue");
    const choices = document.querySelector("#chubman-choices");

    if (!chubman || !box || !name || !text || !continueText || !choices) {

        console.error("Chubman's NPC or dialogue elements are missing.");
        return;

    }

    //Track to ensure 1 conversation of chubman
    let hasTalkedToChubman = false;

    let isChubmanDialogueOpen = false;
    let isChoosingChubmanDialogue = false;
    let chubmanLines = [];
    let chubmanIndex = 0;

    //Distance to trigger chat
    const chubmanInteractionDistance = 80;

    //Dialogue
    const chubmanDialogue = [

        {
            name: "Gingerbread Man",
            text: "Grrr! You actually found me?! I ran away because I just wanted to get away from everything!"
        },

        {
            name: "Player",
            text: "Your wife has been looking everywhere for you."
        },

        {
            name: "Gingerbread Man",
            text: "I know… I just couldn’t take it anymore.",

            choices: [

                {
                    text: "Yes! She's worried about you.",
                    attribute: "nice",
                    response: [

                        {
                            name: "Chubman",
                            text: "Oh no! I'd better let her know I'm alright."
                        }

                    ]
                },

                {
                    text: "You know you could’ve just told her you needed some space, right?",
                    attribute: "oneMore",
                    response: [

                        {
                            name: "Chubman",
                            text: "I'm nervous with her and didn't want her to worry."
                        }

                    ]
                },

                {
                    text: "Sooo… if you’re single now, does that mean I can keep you?",
                    attribute: "naughty",
                    response: [

                        {
                            name: "Chubman",
                            text: "KEEP ME!???????"
                        },

                        {
                            name: "Player",
                            text: "I’m just asking."
                        },

                        {
                            name: "Gingerbread Man",
                            text: "I HAVE A WIFE!"
                        },

                        {
                            name: "Player",
                            text: "So that’s a no?"
                        },

                        {
                            name: "Gingerbread Man",
                            text: "TAKE ME HOME."
                        },
                        
                    ]
                }

            ]
        },

        {
            name: "Chubman",
            text: "Anyways I saw to hoomans up ahead, I think you should go say hello."
        }

    ];


    //Checks if the player is near Chubman
    function isNearChubman() {

        const playerCenterX =
            characterX + characterWidth / 2;

        const playerCenterY =
            characterY + characterHeight / 2;

        const npcCenterX =
            chubman.offsetLeft + chubman.offsetWidth / 2;

        const npcCenterY =
            chubman.offsetTop + chubman.offsetHeight / 2;

        return Math.hypot(

            playerCenterX - npcCenterX,
            playerCenterY - npcCenterY

        ) <= chubmanInteractionDistance;

    }


    //Starts the conversation once the player is close enough
    function checkChubmanInteraction() {

        if (hasTalkedToChubman || isChubmanDialogueOpen) return;

        //Waits for the gingerbread score popup and any other dialogue to finish
        const customizing = (

            typeof isCustomizingSnowman !== "undefined" &&
            isCustomizingSnowman

        );

        if (
            !isPopupOpen &&
            !isDialogueOpen &&
            !customizing &&
            isNearChubman()
        ) {

            openChubmanDialogue();

            return;

        }

        requestAnimationFrame(checkChubmanInteraction);

    }


    //Opens Chubman's dialogue and pauses the existing movement loop
    function openChubmanDialogue() {

        chubmanLines = [...chubmanDialogue];

        chubmanIndex = 0;

        isChubmanDialogueOpen = true;

        isDialogueOpen = true;

        isMoving = false;

        for (const key in keys) keys[key] = false;

        box.classList.add("chubman-dialogue");

        box.setAttribute("tabindex", "-1");

        box.hidden = false;

        showChubmanLine();

    }


    //Displays the current line in the existing chatbox
    function showChubmanLine() {

        const line = chubmanLines[chubmanIndex];

        if (!line) {

            closeChubmanDialogue();

            return;

        }

        isChoosingChubmanDialogue = false;

        name.textContent = line.name;

        text.textContent = line.text;

        text.hidden = false;

        choices.replaceChildren();

        choices.hidden = true;

        continueText.textContent = "SPACE to continue";

        box.focus({ preventScroll: true });

    }


    //Displays response buttons inside the same chatbox
    function showChubmanChoices() {

        const options = chubmanLines[chubmanIndex].choices;

        isChoosingChubmanDialogue = true;

        name.textContent = "You";

        text.hidden = true;

        choices.replaceChildren();

        choices.hidden = false;

        continueText.textContent = "Choose a response";

        options.forEach(function (option, index) {

            const button = document.createElement("button");

            button.type = "button";

            button.classList.add("chubman-choice");

            button.textContent = (index + 1) + ". " + option.text;

            button.addEventListener("click", function () {

                chooseChubmanDialogue(index);

            });

            choices.appendChild(button);

        });

        box.focus({ preventScroll: true });

    }


    //Advances the text or reveals choices after Chubman's question
    function nextChubmanDialogue() {

        if (isChoosingChubmanDialogue) return;

        const line = chubmanLines[chubmanIndex];

        if (line.choices && line.choices.length > 0) {

            showChubmanChoices();

            return;

        }

        chubmanIndex++;

        showChubmanLine();

    }


    //Adds the selected response before the remaining dialogue
    function chooseChubmanDialogue(index) {

        if (!isChubmanDialogueOpen || !isChoosingChubmanDialogue) return;

        const option = chubmanLines[chubmanIndex].choices[index];

        if (!option) return;

        increaseAttribute(option.attribute);

        chubmanLines.splice(

            chubmanIndex + 1,
            0,
            ...(option.response || [])

        );

        chubmanIndex++;

        showChubmanLine();

    }


    //Closes only Chubman's dialogue without starting snowman customization
    function closeChubmanDialogue() {

        hasTalkedToChubman = true;

        isChubmanDialogueOpen = false;

        isChoosingChubmanDialogue = false;

        box.hidden = true;

        box.classList.remove("chubman-dialogue");

        text.hidden = false;

        choices.hidden = true;

        choices.replaceChildren();

        continueText.textContent = "SPACE to continue";

        isDialogueOpen = false;

        for (const key in keys) keys[key] = false;

    }


    //Handles Chubman's controls before the existing snowman dialogue listener
    document.addEventListener("keydown", function (event) {

        if (!isChubmanDialogueOpen) return;

        const key = event.key.toLowerCase();

        if (key in keys || key === "e") {

            event.preventDefault();

            event.stopImmediatePropagation();

            return;

        }

        if (
            isChoosingChubmanDialogue &&
            /^[1-9]$/.test(key)
        ) {

            event.preventDefault();

            event.stopImmediatePropagation();

            if (!event.repeat) {

                chooseChubmanDialogue(Number(key) - 1);

            }

            return;

        }

        if (event.code === "Space") {

            event.stopImmediatePropagation();

            //Allows Space to activate a focused choice button
            if (
                isChoosingChubmanDialogue &&
                event.target?.closest?.(".chubman-choice")
            ) return;

            event.preventDefault();

            if (!event.repeat) {

                nextChubmanDialogue();

            }

        }

    }, true);


    //Checks proximity without replacing the existing snowman movement loop
    requestAnimationFrame(checkChubmanInteraction);

})();