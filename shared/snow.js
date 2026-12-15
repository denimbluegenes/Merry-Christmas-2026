const snowLayer = document.querySelector("#snow-layer");

function createSnowflake() {
    const snowflake = document.createElement("div");

    // css connect
    snowflake.classList.add ("snowflake");

    snowflake.textContent = "❄";

    const randomX = Math.random() * 100;
    snowflake.style.left = randomX + "%";

    snowLayer.appendChild(snowflake);
}
// creates x amount
setInterval (createSnowflake, 200);

// math.random | generates a number in between 0---x, since multiplied by 100 will give more
// randomX + "%" | means the snowflake spawn random across screen