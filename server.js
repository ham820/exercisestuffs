"use strict";
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

require("dotenv").config({path: path.resolve(__dirname, ".env")});

const exerciseRoutes = require("./routes/exercises");
const workoutRoutes = require("./routes/workouts");

// render gives us a PORT, locally it is 3000
let portNumber = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
    .then(function () {
        console.log("connected to mongodb");
    })
    .catch(function (error) {
        console.log("mongodb connection error: " + error.message);
    });

const app = express();
app.set("views", path.resolve(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.resolve(__dirname, "public")));
app.use(express.urlencoded({extended: false}));


app.get("/", function (request, response) {
    response.render("index");
});

app.use("/exercises", exerciseRoutes);
app.use("/workouts", workoutRoutes);

// if something throws in a route (like mongo being down) we end up here
app.use(function (error, request, response, next) {
    console.log("error: " + error.message);
    response.status(500).send("Something went wrong<br><a href='/'>HOME</a>");
});


app.listen(portNumber, function () {
    console.log("Web server started and running at http://localhost:" + portNumber);
});
