//Tracks customization state
let isCustomizingSnowman = false;
let hasCustomizedSnowman = false;

//Keeps track of what accessories are selected
const snowmanSelections = {
    hat: 1,
    nose: 1,
    scarf: 1
};

//Accessory categories
const snowmanCategories = [
    "hat",
    "nose",
    "scarf"
];

//Map dimensions
const snowmanMapWidth = 1920;
const snowmanMapHeight = 1080;


//Selects the HTML element
const snowmanMenu =
    document.querySelector("#snowman-customization");

const snowmanOptionGroups =
    document.querySelector("#snowman-option-groups");

const snowmanDone =
    document.querySelector("#snowman-done");

const customizationStatus =
    document.querySelector("#customization-status");

const snowmanMapImage =
    document.querySelector("#snowman-map-image");

const snowmanMapCanvas =
    document.querySelector("#snowman-map-canvas");

const snowmanPreview =
    document.querySelector("#snowman-preview");


//Canvas to allow js draw the different previews of the assets
const snowmanMapContext =
    snowmanMapCanvas.getContext("2d", {
        willReadFrequently: true
    });

const snowmanPreviewContext =
    snowmanPreview.getContext("2d");


//Stores original map pixels
let baseSnowmanPixels;

//Stores accessory pixel differences
const accessoryLayers = {};


//Thumbnail crop positions
const accessoryCrops = {

    hat: [1165, 155, 440, 260],

    nose: [1260, 330, 150, 115],

    scarf: [1260, 370, 310, 170]

};

//Loads an image before using it
function loadSnowmanImage(path) {

    return new Promise(function (resolve, reject) {

        const image = new Image();

        //If it works
        image.onload = function () {
            resolve(image);
        };
        //If not
        image.onerror = reject;

        image.src = path;

    });

}


//Retrieves image pixel data
function getSnowmanPixels(image) {

    snowmanMapContext.clearRect(
        0,
        0,
        snowmanMapWidth,
        snowmanMapHeight
    );

    snowmanMapContext.drawImage(image, 0, 0);

    return snowmanMapContext.getImageData(
        0,
        0,
        snowmanMapWidth,
        snowmanMapHeight
    );

}

//Finds pixels different from the original snowman
function createAccessoryLayer(original, accessory) {

    const indices = [];
    const values = [];

    for (let i = 0; i < original.length; i += 4) {

        //Checks whether the pixel has changed
        const changed = (
            original[i] !== accessory[i] ||
            original[i + 1] !== accessory[i + 1] ||
            original[i + 2] !== accessory[i + 2] ||
            original[i + 3] !== accessory[i + 3]
        );

        //Ignores fully transparent pixels
        const visible =
            original[i + 3] || accessory[i + 3];

        if (changed && visible) {

            indices.push(i);

            values.push(
                accessory[i],
                accessory[i + 1],
                accessory[i + 2],
                accessory[i + 3]
            );

        }

    }

    return {
        indices: Uint32Array.from(indices),
        values: Uint8ClampedArray.from(values)
    };

}

function renderSnowman() {

    //Copies the original map
    const finalImage = new ImageData(
        new Uint8ClampedArray(baseSnowmanPixels.data),
        snowmanMapWidth,
        snowmanMapHeight
    );

    //Controls accessory layering order
    const layerOrder = [
        "scarf",
        "nose",
        "hat"
    ];

    //Applies each selected accessory
    for (const category of layerOrder) {

        const option =
            snowmanSelections[category];

        const layer =
            accessoryLayers[category + option];

        //Applies only the changed pixels
        for (let i = 0; i < layer.indices.length; i++) {

            const position = layer.indices[i];

            finalImage.data.set(
                layer.values.subarray(i * 4, i * 4 + 4),
                position
            );

        }

    }

    //Updates the full map
    snowmanMapContext.putImageData(
        finalImage,
        0,
        0
    );

    //Fills the preview background
    snowmanPreviewContext.fillStyle = "#B8B8B8";

    snowmanPreviewContext.fillRect(
        0,
        0,
        760,
        560
    );

    snowmanPreviewContext.imageSmoothingEnabled = false;

    //Focuses the preview on the snowman
    snowmanPreviewContext.drawImage(

        snowmanMapCanvas,

        1010,
        140,

        760,
        560,

        0,
        0,

        760,
        560

    );

    //Updates selected buttons
    document.querySelectorAll(".snowman-option")
        .forEach(function (button) {

            const category = button.dataset.category;

            const option = Number(button.dataset.option);

            const selected =
                snowmanSelections[category] === option;

            button.classList.toggle(
                "selected",
                selected
            );

        });

}

function createAccessoryButtons(images) {

    snowmanOptionGroups.innerHTML = "";

    for (const category of snowmanCategories) {

        //Creates accessory category
        const categoryDiv =
            document.createElement("div");

        categoryDiv.classList.add("snowman-category");

        //Creates category heading
        const heading = document.createElement("h3");

        heading.textContent = category.toUpperCase();

        categoryDiv.appendChild(heading);

        //Holds the three accessory options
        const optionsDiv =
            document.createElement("div");

        optionsDiv.classList.add("snowman-options");


        for (let i = 1; i <= 3; i++) {

            //Creates selection button
            const button =
                document.createElement("button");

            button.classList.add("snowman-option");

            button.type = "button";

            button.dataset.category = category;
            button.dataset.option = i;

            //Creates the thumbnail
            const thumbnail =
                document.createElement("canvas");

            thumbnail.width = 96;
            thumbnail.height = 60;

            const context =
                thumbnail.getContext("2d");

            context.imageSmoothingEnabled = false;

            context.fillStyle = "#B8B8B8";

            context.fillRect(0, 0, 96, 60);

            //Finds the accessory crop
            const [x, y, w, h] =
                accessoryCrops[category];

            //Preserves the thumbnail proportions
            const scale = Math.min(
                96 / w,
                60 / h
            );

            const drawWidth = w * scale;
            const drawHeight = h * scale;

            //Draws the accessory thumbnail
            context.drawImage(

                images[category + i],

                x,
                y,
                w,
                h,

                (96 - drawWidth) / 2,
                (60 - drawHeight) / 2,

                drawWidth,
                drawHeight

            );

            button.appendChild(thumbnail);

            //Adds option number
            const label =
                document.createElement("span");

            label.textContent = i;

            button.appendChild(label);


            //Changes selected accessory
            button.addEventListener("click", function () {

                snowmanSelections[category] = i;

                renderSnowman();

            });

            optionsDiv.appendChild(button);

        }

        categoryDiv.appendChild(optionsDiv);

        snowmanOptionGroups.appendChild(categoryDiv);

    }

}

async function openSnowmanCustomization() {

    if (isCustomizingSnowman || hasCustomizedSnowman) {
        return;
    }

    isCustomizingSnowman = true;

    snowmanMenu.hidden = false;

    snowmanDone.disabled = true;

    customizationStatus.textContent =
        "Loading accessories...";

    try {

        //Loads original snowman map
        const baseImage = await loadSnowmanImage(
            "../assets/snowman-map.png"
        );

        baseSnowmanPixels =
            getSnowmanPixels(baseImage);

        //Loads accessory images
        const images = {};

        for (const category of snowmanCategories) {

            for (let i = 1; i <= 3; i++) {

                const name = category + i;

                const image = await loadSnowmanImage(
                    "../assets/snowman/" + name + ".png"
                );

                images[name] = image;

                const pixels = getSnowmanPixels(image);

                //Stores accessory layer
                accessoryLayers[name] =
                    createAccessoryLayer(
                        baseSnowmanPixels.data,
                        pixels.data
                    );

            }

        }

        //Builds the selection menu
        createAccessoryButtons(images);

        //Displays the initial combination
        renderSnowman();

        customizationStatus.textContent = "";

        snowmanDone.disabled = false;

    } catch (error) {

        console.error("Customization loading failed:", error);

        snowmanMenu.hidden = true;

        isCustomizingSnowman = false;

    }

}

snowmanDone.addEventListener("click", function () {

    //Displays customized map
    snowmanMapImage.hidden = true;

    snowmanMapCanvas.hidden = false;

    //Closes customization menu
    snowmanMenu.hidden = true;

    isCustomizingSnowman = false;

    //Displays the final personality result
    showAttributePopup();

    hasCustomizedSnowman = true;

    //Resets movement keys
    for (const key in keys) {

        keys[key] = false;

    }

});
