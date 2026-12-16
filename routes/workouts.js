"use strict";
const express = require("express");
const router = express.Router();
const Workout = require("../models/Workout");


router.get("/", async function (request, response) {
    let workouts = await Workout.find({}).sort({createdAt: -1});

    response.render("workouts", {workouts: workouts});
});


router.get("/new", function (request, response) {
    response.render("new_workout", {errorMsg: ""});
});


// the form on the new workout page
router.post("/create", async function (request, response) {
    let name = String(request.body.name || "").trim();
    let description = String(request.body.description || "").trim();

    if (name === "") {
        response.render("new_workout", {errorMsg: "Workout name is required"});
        return;
    }

    await Workout.create({name: name, description: description, exercises: []});

    response.redirect("/workouts");
});


// form on the exercise page, has workoutId plus the exercise info
router.post("/addExercise", async function (request, response) {
    let exercise = {
        exerciseId: request.body.exerciseId,
        name: request.body.name,
        bodyPart: request.body.bodyPart,
        target: request.body.target,
        equipment: request.body.equipment,
        gifUrl: request.body.gifUrl
    };

    let workout = await Workout.findById(request.body.workoutId);

    if (!workout) {
        response.redirect("/workouts");
        return;
    }

    let alreadyThere = workout.exercises.some(function (curr) {
        return curr.exerciseId === exercise.exerciseId;
    });

    if (alreadyThere) {
        response.redirect("/exercises/detail/" + exercise.exerciseId + "?msg=already");
        return;
    }

    workout.exercises.push(exercise);
    await workout.save();

    response.redirect("/exercises/detail/" + exercise.exerciseId + "?msg=added");
});


router.get("/:id", async function (request, response) {
    let workout = null;

    // findById throws if the id is not a valid object id
    try {
        workout = await Workout.findById(request.params.id);
    } catch (error) {
        workout = null;
    }

    if (!workout) {
        response.redirect("/workouts");
        return;
    }

    response.render("workout_detail", {workout: workout});
});


router.post("/:id/removeExercise", async function (request, response) {
    let workout = await Workout.findById(request.params.id);

    if (workout) {
        workout.exercises = workout.exercises.filter(function (curr) {
            return curr.exerciseId !== request.body.exerciseId;
        });
        await workout.save();
    }

    response.redirect("/workouts/" + request.params.id);
});


router.post("/:id/delete", async function (request, response) {
    await Workout.findByIdAndDelete(request.params.id);

    response.redirect("/workouts");
});


module.exports = router;
