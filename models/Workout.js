"use strict";
const mongoose = require("mongoose");

// one exercise saved inside a workout
const exerciseSchema = new mongoose.Schema({
    exerciseId: {type: String, required: true},
    name: {type: String, required: true},
    bodyPart: String,
    target: String,
    equipment: String,
    gifUrl: String
});

const workoutSchema = new mongoose.Schema({
    name: {type: String, required: true},
    description: {type: String, default: ""},
    exercises: [exerciseSchema],
    createdAt: {type: Date, default: Date.now}
});

module.exports = mongoose.model("Workout", workoutSchema);
