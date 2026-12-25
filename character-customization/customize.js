//Each asset is a complete 256 x 256 sprite sheet with 16 aligned 64 x 64 frames.
const assetRoot = "../assets/character/";
const baseSpritePath = "../assets/character.png";

const customizationItems = {
    hats: [null, "hats/hat1.png", "hats/hat2.png", "hats/hat3.png"],
    hair: [null, "hair/hair1.png", "hair/hair2.png", "hair/hair3.png",
        "hair/hair4.png", "hair/hair5.png", "hair/hair6.png"],
    shirts: [null, "tees/tee1.png", "tees/tee2.png", "tees/tee3.png"],
    accessories: [null, "acessories/acc1.png", "acessories/acc2.png",
        "acessories/acc3.png", "acessories/acc4.png"]
};

//The null option removes that layer.
const selectedItems = { hats: null, hair: null, shirts: null, accessories: null };
const referenceColors = {
    skin: { hue: 30, saturation: 60, lightness: 69 },
    pants: { hue: 0, saturation: 96, lightness: 44 },
    shoes: { hue: 0, saturation: 96, lightness: 44 }
};

//The skin asset contains the face. Preserve the small eye/detail colors.
const skinPalette = new Set([
    "223,175,128", "191,127,104", "119,63,63",
    "234,203,172", "120,64,64"
]);

const loadedLayers = new Map();
const colorCache = new Map();
const compositeCanvas = document.createElement("canvas");
compositeCanvas.width = 256;
compositeCanvas.height = 256;
const compositeContext = compositeCanvas.getContext("2d");
compositeContext.imageSmoothingEnabled = false;
let assetsReady = false;
let activeCategory = "hats";
let currentSpriteData = "";

//Reads the three HSL controls for each body layer.
function getSelectedColors() {

    const colors = {};

    for (const part of ["skin", "pants", "shoes"]) {

        colors[part] = {};

        for (const property of ["hue", "saturation", "lightness"]) {

            colors[part][property] = Number(
                document.querySelector("#" + part + "-" + property).value
            );

        }

    }

    return colors;

}

//Converts a sprite pixel from RGB to HSL.
function rgbToHsl(r, g, b) {

    r /= 255; g /= 255; b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    const lightness = (max + min) / 2;

    if (delta === 0) return [0, 0, lightness * 100];

    const saturation = delta / (1 - Math.abs(2 * lightness - 1));
    let hue;

    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;

    return [(hue * 60 + 360) % 360, saturation * 100, lightness * 100];

}

//Converts each adjusted HSL pixel back to RGB.
function hslToRgb(hue, saturation, lightness) {

    hue = ((hue % 360) + 360) % 360;
    saturation /= 100;
    lightness /= 100;

    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
    const m = lightness - chroma / 2;

    let rgb;

    if (hue < 60) rgb = [chroma, x, 0];
    else if (hue < 120) rgb = [x, chroma, 0];
    else if (hue < 180) rgb = [0, chroma, x];
    else if (hue < 240) rgb = [0, x, chroma];
    else if (hue < 300) rgb = [x, 0, chroma];
    else rgb = [chroma, 0, x];

    return rgb.map(value => Math.round((value + m) * 255));

}

//Recolors the opaque pixels of a separate layer while preserving shadows and alpha.
function recolorLayer(part, color) {

    const original = loadedLayers.get(assetRoot + part + ".png");
    const reference = referenceColors[part];
    const key = [color.hue, color.saturation, color.lightness].join(",");
    const cached = colorCache.get(part);

    if (cached && cached.key === key) return cached.image;

    //The default sliders reproduce the original asset colors exactly.
    if (Object.keys(reference).every(property => color[property] === reference[property])) {

        colorCache.set(part, { key, image: original });
        return original;

    }

    const layer = document.createElement("canvas");
    layer.width = 256;
    layer.height = 256;
    const context = layer.getContext("2d");
    context.drawImage(original, 0, 0);

    const pixels = context.getImageData(0, 0, 256, 256);
    const palette = new Map();

    for (let i = 0; i < pixels.data.length; i += 4) {

        if (pixels.data[i + 3] === 0) continue;

        const rgb = [pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]];
        const paletteKey = rgb.join(",");

        if (part === "skin" && !skinPalette.has(paletteKey)) continue;

        if (!palette.has(paletteKey)) {

            const [hue, saturation, lightness] = rgbToHsl(...rgb);
            const newHue = hue + color.hue - reference.hue;
            const newSaturation = Math.min(100, saturation * color.saturation / reference.saturation);
            //Scale shades relative to the selected lightness rather than flattening the color.
            const newLightness = lightness <= reference.lightness
                ? lightness * color.lightness / reference.lightness
                : color.lightness + (lightness - reference.lightness) *
                    (100 - color.lightness) / (100 - reference.lightness);

            palette.set(paletteKey, hslToRgb(newHue, newSaturation, newLightness));

        }

        const updated = palette.get(paletteKey);
        pixels.data[i] = updated[0];
        pixels.data[i + 1] = updated[1];
        pixels.data[i + 2] = updated[2];

    }

    context.putImageData(pixels, 0, 0);
    colorCache.set(part, { key, image: layer });
    return layer;

}

//Combines all 16 frames into one sheet, preserving the existing sprite animation.
function renderPreview() {

    if (!assetsReady) return currentSpriteData;

    const colors = getSelectedColors();

    compositeContext.clearRect(0, 0, 256, 256);

    //The existing player sheet fills the uncovered portions of the outfit.
    compositeContext.drawImage(loadedLayers.get(baseSpritePath), 0, 0);

    for (const part of ["skin", "pants", "shoes"]) {

        compositeContext.drawImage(recolorLayer(part, colors[part]), 0, 0);

    }

    compositeContext.drawImage(loadedLayers.get(assetRoot + "outline.png"), 0, 0);

    //Clothing goes over the base, hair over the head, hats over hair, accessories last.
    for (const category of ["shirts", "hair", "hats", "accessories"]) {

        const item = selectedItems[category];

        if (item) compositeContext.drawImage(loadedLayers.get(assetRoot + item), 0, 0);

    }

    currentSpriteData = compositeCanvas.toDataURL("image/png");
    characterSprite.src = currentSpriteData;

    return currentSpriteData;

}

//Loads a sprite sheet and verifies its animation dimensions.
function loadLayer(path) {

    return new Promise(function (resolve, reject) {

        const image = new Image();

        image.onload = function () {

            if (image.naturalWidth !== 256 || image.naturalHeight !== 256) {

                reject(new Error("Unexpected sprite sheet dimensions: " + path));
                return;

            }

            loadedLayers.set(path, image);
            resolve();

        };

        image.onerror = function () { reject(new Error("Unable to load " + path)); };
        image.src = path;

    });

}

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



    renderPreview();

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

    renderPreview();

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

    renderPreview();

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
    selectCategory("hats");
});

hairButton.addEventListener("click", function () {
    selectCategory("hair");
});

shirtButton.addEventListener("click", function () {
    selectCategory("shirts");
});

scarfButton.addEventListener("click", function () {
    selectCategory("accessories");
});


const itemOptions = document.querySelector("#item-options");

//Shows a cropped first-frame thumbnail of the selected sprite-sheet item.
function createItemThumbnail(item) {

    const canvas = document.createElement("canvas");
    canvas.classList.add("item-preview");
    canvas.width = 44;
    canvas.height = 44;
    const context = canvas.getContext("2d");
    context.imageSmoothingEnabled = false;

    const source = loadedLayers.get(assetRoot + item);
    const frame = document.createElement("canvas");
    frame.width = 64;
    frame.height = 64;
    const frameContext = frame.getContext("2d");
    frameContext.drawImage(source, 0, 0, 64, 64, 0, 0, 64, 64);

    const pixels = frameContext.getImageData(0, 0, 64, 64).data;
    let left = 64, right = -1, top = 64, bottom = -1;

    //Find the sprite's occupied pixels so tiny accessories remain visible in their boxes.
    for (let y = 0; y < 64; y++) {

        for (let x = 0; x < 64; x++) {

            if (!pixels[(y * 64 + x) * 4 + 3]) continue;
            left = Math.min(left, x); right = Math.max(right, x);
            top = Math.min(top, y); bottom = Math.max(bottom, y);

        }

    }

    if (right < left) return canvas;

    const width = right - left + 1;
    const height = bottom - top + 1;
    const scale = Math.min(40 / width, 40 / height, 3);
    const drawWidth = Math.round(width * scale);
    const drawHeight = Math.round(height * scale);

    context.drawImage(frame, left, top, width, height,
        Math.round((44 - drawWidth) / 2), Math.round((44 - drawHeight) / 2),
        drawWidth, drawHeight);

    return canvas;

}

//Loads the real selections for the chosen tab.
function renderItemOptions() {

    itemOptions.replaceChildren();

    customizationItems[activeCategory].forEach(function (item, index) {

        //button
        const button = document.createElement("button");
        button.type = "button";
        button.classList.add("item-button");
        button.dataset.option = String(index);
        button.setAttribute("aria-label", item ? activeCategory + " " + index : "No " + activeCategory);
        button.setAttribute("aria-pressed", String(selectedItems[activeCategory] === item));

        // box image made
        const box = document.createElement("img");
        box.classList.add("item-box");
        box.alt = "";
        box.src = assetRoot + (selectedItems[activeCategory] === item
            ? "itemboxpicked.png" : "itembox.png");

        // puts box inside the button
        button.appendChild(box);

        if (item) {

            button.appendChild(createItemThumbnail(item));

        } else {

            const label = document.createElement("span");
            label.classList.add("item-none");
            label.textContent = "NONE";
            button.appendChild(label);

        }

        itemOptions.appendChild(button);

        button.addEventListener("click", function () {

            selectedItems[activeCategory] = item;

            //box is normal when clicking another box
            const allBoxes = itemOptions.querySelectorAll(".item-button");

            allBoxes.forEach(function (itemButton) {

                itemButton.querySelector(".item-box").src = assetRoot + "itembox.png";
                itemButton.setAttribute("aria-pressed", "false");

            });

            //itempicked
            box.src = assetRoot + "itemboxpicked.png";
            button.setAttribute("aria-pressed", "true");

            renderPreview();

        });

    });

}

//The existing hat, hair, shirt and scarf artwork switches the matching item category.
function selectCategory(category) {

    activeCategory = category;
    hideAllTabs();

    const tabs = {
        hats: [accButton, accPicked],
        hair: [hairButton, hairPicked],
        shirts: [shirtButton, shirtPicked],
        accessories: [scarfButton, scarfPicked]
    };

    for (const [name, pair] of Object.entries(tabs)) {

        pair[0].setAttribute("aria-pressed", String(name === category));

        if (name === category) pair[1].style.display = "block";

    }

    if (assetsReady) renderItemOptions();

}

const loadStatus = document.querySelector("#character-load-status");

//Centers the existing menu and avoids having the enlarged preview overlap its top edge.
function resizeCustomization() {

    const container = document.querySelector("#character-customization");
    const scale = Math.max(0.2, Math.min(1.2,
        (container.clientWidth - 24) / 779,
        (container.clientHeight - 24) / 470
    ));
    const top = Math.max(12, (container.clientHeight - 470 * scale) / 2) + 108 * scale;

    container.style.setProperty("--customization-scale", scale);
    container.style.setProperty("--customization-top", top + "px");
    container.style.setProperty("--preview-top", (top - 56 * scale) + "px");
    container.style.setProperty("--preview-scale", 1.65 * scale);

}

//Loads and restores selected assets before enabling Done.
async function initializeCustomization() {

    selectCategory("hats");

    try {

        const paths = [
            baseSpritePath,
            ...["skin", "pants", "shoes", "outline"].map(part => assetRoot + part + ".png"),
            ...Object.values(customizationItems).flat().filter(Boolean).map(item => assetRoot + item)
        ];

        await Promise.all(paths.map(loadLayer));

        //Restore a saved character if the player returns to this screen during the same run.
        try {

            const saved = JSON.parse(sessionStorage.getItem("playerCustomization") || "null");

            if (saved) {

                for (const category of Object.keys(customizationItems)) {

                    if (customizationItems[category].includes(saved.items?.[category])) {
                        selectedItems[category] = saved.items[category];
                    }

                }

                for (const [part, properties] of Object.entries(referenceColors)) {

                    for (const property of Object.keys(properties)) {

                        const value = saved.colors?.[part]?.[property];
                        const input = document.querySelector("#" + part + "-" + property);

                        if (Number.isFinite(value)) input.value = value;

                    }

                }

            }

        } catch (error) {

            console.warn("Could not restore character selections.", error);

        }

        assetsReady = true;

        updateSkinColor();
        updatePantsColor();
        updateShoesColor();

        selectCategory(activeCategory);
        loadStatus.hidden = true;
        doneButton.disabled = false;

    } catch (error) {

        console.error(error);
        loadStatus.textContent = "Could not load the character assets.";
        loadStatus.hidden = false;

    }

}


const doneButton = document.querySelector("#done-button");
const fadeScreen = document.querySelector("#fade-screen");

// start button for fade 
doneButton.addEventListener("click", function () {

    if (!assetsReady || doneButton.disabled) return;

    //Saves the completed 256 x 256 sprite sheet for every level
    try {

        sessionStorage.setItem("playerSprite", renderPreview());
        sessionStorage.setItem("playerCustomization", JSON.stringify({
            items: selectedItems,
            colors: getSelectedColors()
        }));

    } catch (error) {

        console.error(error);
        loadStatus.textContent = "Unable to save your character. Please try again.";
        loadStatus.hidden = false;
        return;

    }

    doneButton.disabled = true;

    // start fade black
    fadeScreen.classList.add("active");


    //wait for fade to finish
    setTimeout(function () {

        window.location.href =
            "../home/home.html"
    }, 800);
});


//Keeps the preview above the original menu on different screen sizes
window.addEventListener("resize", resizeCustomization);
resizeCustomization();

//Loads the layers before showing customization options
initializeCustomization();
