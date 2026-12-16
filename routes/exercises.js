"use strict";
const express = require("express");
const router = express.Router();
const Workout = require("../models/Workout");

// exercisedb on rapidapi
const apiUrl = "https://exercisedb.p.rapidapi.com";


// asks the api for data, endpoint is like "/exercises/name/bench"
async function getFromApi(endpoint) {
    let apiKey = process.env.RAPIDAPI_KEY;

    if (!apiKey || apiKey === "YOUR_RAPIDAPI_KEY_HERE") {
        throw new Error("RAPIDAPI_KEY is not set in the .env file");
    }

    let apiResponse = await fetch(apiUrl + endpoint, {
        headers: {
            "X-RapidAPI-Key": apiKey,
            "X-RapidAPI-Host": "exercisedb.p.rapidapi.com"
        }
    });

    if (!apiResponse.ok) {
        throw new Error("api error, status " + apiResponse.status);
    }

    return await apiResponse.json();
}


// shows the search page, results and errorMsg are filled in by the other route
async function showSearchPage(response, query, type, results, errorMsg) {
    let bodyParts = [];

    try {
        bodyParts = await getFromApi("/exercises/bodyPartList");
    } catch (error) {
        console.log("body part list error: " + error.message);
        if (errorMsg === "") { errorMsg = error.message; }
    }

    response.render("search", {
        query: query,
        type: type,
        results: results,
        errorMsg: errorMsg,
        bodyParts: bodyParts
    });
}


// used by the search box on the search page while typing
router.get("/autocomplete", async function (request, response) {
    let query = String(request.query.q || "").trim().toLowerCase();

    if (query.length < 2) {
        response.json([]);
        return;
    }

    try {
        let data = await getFromApi("/exercises/name/" + encodeURIComponent(query) + "?offset=0&limit=15");

        // names that start with what was typed go first
        let starts = [];
        let others = [];
        data.forEach(function (exercise) {
            if (exercise.name.toLowerCase().startsWith(query)) {
                starts.push(exercise);
            } else {
                others.push(exercise);
            }
        });

        response.json(starts.concat(others).slice(0, 10));
    } catch (error) {
        console.log("autocomplete error: " + error.message);
        response.json([]);
    }
});


router.get("/search", async function (request, response) {
    await showSearchPage(response, "", "name", null, "");
});


router.get("/results", async function (request, response) {
    let query = String(request.query.q || "").trim().toLowerCase();
    let type = request.query.type;

    if (query === "") {
        await showSearchPage(response, "", "name", null, "Please type something to search for");
        return;
    }

    // type is name, bodyPart, target or equipment which is also the api path
    let endpoint = "/exercises/name/";
    if (type === "bodyPart") { endpoint = "/exercises/bodyPart/"; }
    else if (type === "target") { endpoint = "/exercises/target/"; }
    else if (type === "equipment") { endpoint = "/exercises/equipment/"; }
    else { type = "name"; }

    try {
        let results = await getFromApi(endpoint + encodeURIComponent(query) + "?offset=0&limit=20");
        await showSearchPage(response, query, type, results, "");
    } catch (error) {
        console.log("search error: " + error.message);
        let errorMsg = "Could not get exercises: " + error.message;

        // the api says 400 when the body part, target or equipment is not one of its names
        if (error.message.endsWith("400")) {
            errorMsg = "The api does not know \"" + query + "\". For target and equipment use its names, like pectorals or dumbbell";
        }

        await showSearchPage(response, query, type, [], errorMsg);
    }
});


router.get("/detail/:id", async function (request, response) {
    let exercise = null;
    let errorMsg = "";
    let workouts = [];

    try {
        exercise = await getFromApi("/exercises/exercise/" + encodeURIComponent(request.params.id));
        workouts = await Workout.find({}).sort({createdAt: -1});
    } catch (error) {
        console.log("detail error: " + error.message);
        errorMsg = "Could not get that exercise: " + error.message;
    }

    // msg comes from the add to workout redirect
    let message = "";
    if (request.query.msg === "added") { message = "Added to the workout"; }
    if (request.query.msg === "already") { message = "That exercise is already in the workout"; }

    response.render("exercise", {
        exercise: exercise,
        workouts: workouts,
        message: message,
        errorMsg: errorMsg
    });
});


module.exports = router;
