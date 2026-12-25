//attribute elements
const attributePopup = document.querySelector("#attribute-popup");
const attributeTitle = document.querySelector("#attribute-title");
const attributeDescription = document.querySelector("#attribute-description");
const attributeContinue = document.querySelector("#attribute-continue");

//Description
const attributeDescriptions = {

    nice: "You are a chill person, Santa noticed you like to help out and make sure everyone is having a nice day\n\nYou helped out Tony and Erilyn, alongside helping Mrs. Chubman find her husband\n\nSanta will make sure you receive lots of gifts this year!\n\nLook forward to what's under your tree!",

    oneMore: "You are a very strange person, Santa doesn't really know how to feel about you\n\nYou respond neutrally to everyone that doesn't promote positivity or negativity\n\nYou may be given one more chance to prove yourself in the future\n\nYour gifts under the christmas tree will be a gamble!",

    naughty: "Apparently, Santa noticed you spent most of Christmas flirting instead of behaving.\n\nYou chased married cookies, teased your friends, and somehow turned building a snowman into flirting.\n\nYou may not be getting coal this year…\n\n…but you should probably stop standing under the mistletoe looking so hopeful."

};

let isAttributePopupOpen = false;
let afterAttributePopup = null;

//Finds the attribute with the highest number of points
function getHighestAttribute() {

    const scores = {

        nice: Number(sessionStorage.getItem("nice")) || 0,

        oneMore: Number(sessionStorage.getItem("oneMore")) || 0,

        naughty: Number(sessionStorage.getItem("naughty")) || 0

    };

    const highestScore = Math.max(...Object.values(scores));

    //Handles a player who has not earned any attribute points
    if (highestScore === 0) {

        return {

            title: "Some how you managed to be weird",

            description: "You are never meant to see this text, something went very wrong."

        };

    }

    const highestAttributes = Object.keys(scores).filter(function (attribute) {

        return scores[attribute] === highestScore;

    });

    //Someone if they tie
    if (highestAttributes.length > 1) {

        return {

            title: highestAttributes.join(" + "),

            description: "Your choices reflect a combination of these traits."

        };

    }

    const winner = highestAttributes[0];

    return {

        title: winner,

        description: attributeDescriptions[winner.toLowerCase()]

    };

}


//Displays the result when snowman customization is finished
function showAttributePopup(onContinue = null) {

    if (isAttributePopupOpen) return;

    const result = getHighestAttribute();

    attributeTitle.textContent = result.title;

    attributeDescription.textContent = result.description;

    isAttributePopupOpen = true;

    afterAttributePopup = onContinue;

    //Uses the same movement lock as the gingerbread score popup
    isPopupOpen = true;

    isMoving = false;

    for (const key in keys) keys[key] = false;

    attributePopup.hidden = false;

    attributeContinue.focus({ preventScroll: true });

}


//Closes the result and allows the player to move again
function closeAttributePopup() {

    if (!isAttributePopupOpen) return;

    attributePopup.hidden = true;

    isAttributePopupOpen = false;

    isPopupOpen = false;

    for (const key in keys) keys[key] = false;

    const onContinue = afterAttributePopup;

    afterAttributePopup = null;

    //Optionally continues to the next level after reading the result
    if (typeof onContinue === "function") onContinue();

}


//Player can close the popup using the continue button
attributeContinue.addEventListener("click", closeAttributePopup);


//Player can also close the popup using Space
document.addEventListener("keydown", function (event) {

    if (!isAttributePopupOpen) return;

    if (event.code === "Space") {

        event.preventDefault();

        event.stopImmediatePropagation();

        if (!event.repeat) {

            closeAttributePopup();

        }

    }

}, true);