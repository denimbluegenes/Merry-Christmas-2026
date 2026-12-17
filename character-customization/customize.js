const characterSprite =
    document.querySelector(".character-sprite");

let currentFrame = 0;

//facing towrads me
characterSprite.style.top = "0px";

//running animation
setInterval(function () {
    // cycling frames 0,1,2,3
    currentFrame = (currentFrame + 1) % 4;

    // moves sheet horizontal
    characterSprite.style.left =
        -(currentFrame * 64) + "px";



}, 150);

//skin sliders 
const skinHue = document.querySelector("#skin-hue");
const skinSaturation = document.querySelector("#skin-saturation");
const skinLightness = document.querySelector("#skin-lightness");
function updateSkinColor() {

    const hue = skinHue.value;
    const saturation = skinSaturation.value;
    const lightness = skinLightness.value;

    skinSaturation.style.background =
        `linear-gradient(to right,
    hsl(${hue}, 0%, 50%),
    hsl(${hue}, 100%, 50%))`;

    skinLightness.style.background =
        `linear-gradient(to right,
        black,
        hsl(${hue}, ${saturation}%, 50%),
        white)`;



}

skinHue.addEventListener("input", updateSkinColor);
skinSaturation.addEventListener("input", updateSkinColor);
skinLightness.addEventListener("input", updateSkinColor);

updateSkinColor();


//pants sliders 
const pantsHue = document.querySelector("#pants-hue");
const pantsSaturation = document.querySelector("#pants-saturation");
const pantsLightness = document.querySelector("#pants-lightness");
function updatePantsColor() {

    const hue = pantsHue.value;
    const saturation = pantsSaturation.value;
    const lightness = pantsLightness.value;

    pantsSaturation.style.background =
        `linear-gradient(to right,
    hsl(${hue}, 0%, 50%),
    hsl(${hue}, 100%, 50%))`;

    pantsLightness.style.background =
        `linear-gradient(to right,
        black,
        hsl(${hue}, ${saturation}%, 50%),
        white)`;

}

pantsHue.addEventListener("input", updatePantsColor);
pantsSaturation.addEventListener("input", updatePantsColor);
pantsLightness.addEventListener("input", updatePantsColor);

updatePantsColor();


//shoes sliders 
const shoesHue = document.querySelector("#shoes-hue");
const shoesSaturation = document.querySelector("#shoes-saturation");
const shoesLightness = document.querySelector("#shoes-lightness");
function updateShoesColor() {

    const hue = shoesHue.value;
    const saturation = shoesSaturation.value;
    const lightness = shoesLightness.value;

    shoesSaturation.style.background =
        `linear-gradient(to right,
    hsl(${hue}, 0%, 50%),
    hsl(${hue}, 100%, 50%))`;

    shoesLightness.style.background =
        `linear-gradient(to right,
        black,
        hsl(${hue}, ${saturation}%, 50%),
        white)`;

}

shoesHue.addEventListener("input", updateShoesColor);
shoesSaturation.addEventListener("input", updateShoesColor);
shoesLightness.addEventListener("input", updateShoesColor);

updateShoesColor();


// the buttons 
const accButton = document.querySelector("#acc-button");
const hairButton = document.querySelector("#hair-button");
const shirtButton = document.querySelector("#shirt-button");
const scarfButton = document.querySelector("#scarf-button");

// picked
const accPicked = document.querySelector("#acc-picked");
const hairPicked = document.querySelector("#hair-picked");
const shirtPicked = document.querySelector("#shirt-picked");
const scarfPicked = document.querySelector("#scarf-picked");

function hideAllTabs() {
    accPicked.style.display = "none";
    hairPicked.style.display = "none";
    shirtPicked.style.display = "none";
    scarfPicked.style.display = "none";

}

accButton.addEventListener("click", function () {
    hideAllTabs();

    accPicked.style.display = "block";
});

hairButton.addEventListener("click", function () {
    hideAllTabs();

    hairPicked.style.display = "block";
});

shirtButton.addEventListener("click", function () {
    hideAllTabs();

    shirtPicked.style.display = "block";
});

scarfButton.addEventListener("click", function () {
    hideAllTabs();

    scarfPicked.style.display = "block";
});


const itemOptions = document.querySelector("#item-options");

const testItems =[
    "item1",
    "item2",
    "item3",
    "item4",
    "item5",
];

testItems.forEach(function (item) {
    //button
    const button = document.createElement("button");
    button.classList.add("item-button");

    // box image made
    const box = document.createElement("img");
    box.classList.add("item-box");

    box.src = "../assets/character/itembox.png";

    // puts box inside the button
    button.appendChild(box);

    itemOptions.appendChild(button);

    button.addEventListener("click", function () {

        //box is normal when clicking another box
        const allBoxes = document.querySelectorAll(".item-box");

        allBoxes.forEach(function (itemBox) {
            itemBox.src = "../assets/character/itembox.png";
        })
        //itempicked
        box.src = "../assets/character/itemboxpicked.png";
    })
});



const doneButton = document.querySelector("#done-button");
const fadeScreen = document.querySelector("#fade-screen");

// start button for fade 
doneButton.addEventListener("click", function () {

    // start fade black
    fadeScreen.classList.add("active");


    //wait for fade to finish
    setTimeout(function () {

        window.location.href =
            "../home/home.html"
    }, 800);
});
