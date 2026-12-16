"use strict";

// suggestions show up under the search box while typing
let box = document.getElementById("searchBox");
let suggestions = document.getElementById("suggestions");
let timer;

box.addEventListener("input", function () {
    clearTimeout(timer);

    let text = box.value.trim();
    if (text.length < 2) {
        suggestions.innerHTML = "";
        return;
    }

    // wait a bit so we dont call the api on every key
    timer = setTimeout(function () {
        getSuggestions(text);
    }, 300);
});

async function getSuggestions(text) {
    let reply = await fetch("/exercises/autocomplete?q=" + encodeURIComponent(text));
    let list = await reply.json();

    // user kept typing, this answer is old
    if (box.value.trim() !== text) { return; }

    suggestions.innerHTML = "";
    list.forEach(function (curr) {
        let link = document.createElement("a");
        link.href = "/exercises/detail/" + curr.id;
        link.textContent = curr.name + " (" + curr.bodyPart + ", " + curr.target + ")";
        suggestions.appendChild(link);
        suggestions.appendChild(document.createElement("br"));
    });
}
