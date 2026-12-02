const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

// Timer and session variables
let timer = [0, 0, 0];
let interval;
let timerRunning = false;
let startTime = 0;
let elapsedTime = 0;
let errors = 0;
let previousInput = "";
let testCompleted = false;

// Five different paragraphs for random selection
const paragraphs = [
    "I am proud to be a Matador. CSUN has been my home for the past few years.",
    "I love studying computer science! It is an awesome field with so many possibilities.",
    "Learning something new about technology always interests me. There is always something new to discover.",
    "Technology connects people around the world and provides creative solutions to many everyday problems.",
    "The quick brown fox jumps over the lazy dog. How fast can you type this sentence?"
];

// Retrieve saved scores from localStorage
let scores = JSON.parse(localStorage.getItem("typingScores") || "[]");

// Add leading zero to numbers 9 or below
function leadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }
    return time;
}

// Format elapsed time into minutes, seconds, and hundredths
function formatTime(milliseconds) {
    let minutes = Math.floor(milliseconds / 60000);
    let seconds = Math.floor(milliseconds / 1000) % 60;
    let hundredths = Math.floor(milliseconds / 10) % 100;

    return leadingZero(minutes) + ":" +
           leadingZero(seconds) + ":" +
           leadingZero(hundredths);
}

// Run a standard minute/second/hundredths timer
function runTimer() {
    elapsedTime = Date.now() - startTime;

    timer[0] = Math.floor(elapsedTime / 60000);
    timer[1] = Math.floor(elapsedTime / 1000) % 60;
    timer[2] = Math.floor(elapsedTime / 10) % 100;

    theTimer.textContent = formatTime(elapsedTime);

    updateWPM();
}

// Calculate words per minute
function updateWPM() {
    let totalSeconds = elapsedTime / 1000;
    let totalCharacters = testArea.value.length;

    let wpm = totalSeconds > 0
        ? Math.round((totalCharacters / 5) / (totalSeconds / 60))
        : 0;

    document.querySelector("#wpm").textContent = wpm;
}

// Match the entered text with the origin text
function spellCheck() {
    if (testCompleted) {
        return;
    }

    let textEntered = testArea.value;
    let targetText = originText.textContent;

    // Count newly entered incorrect characters
    for (let i = 0; i < textEntered.length; i++) {
        if (textEntered[i] !== previousInput[i] &&
            textEntered[i] !== targetText[i]) {
            errors++;
        }
    }

    previousInput = textEntered;

    document.querySelector("#errors").textContent = errors;

    // Green: typing test completed successfully
    if (textEntered === targetText) {
        runTimer();
        clearInterval(interval);
        timerRunning = false;
        testCompleted = true;

        testWrapper.style.borderColor = "#22c55e";
        testArea.readOnly = true;

        saveScore();
    }

    // Grey: no text entered
    else if (textEntered.length === 0) {
        testWrapper.style.borderColor = "#9ca3af";
    }

    // Blue: text matches correctly
    else if (targetText.startsWith(textEntered)) {
        testWrapper.style.borderColor = "#3b82f6";
    }

    // Red: typing mistake detected
    else {
        testWrapper.style.borderColor = "#ef4444";
    }

    updateWPM();
}

// Start the timer when the user begins typing
function startTimer() {
    if (!timerRunning && !testCompleted &&
        testArea.value.length > 0) {

        startTime = Date.now();
        timerRunning = true;
        interval = setInterval(runTimer, 10);
    }

    spellCheck();
}

// Save the three fastest completed scores
function saveScore() {
    scores.push(elapsedTime);

    scores.sort(function(a, b) {
        return a - b;
    });

    scores = scores.slice(0, 3);

    localStorage.setItem("typingScores", JSON.stringify(scores));

    displayScores();
}

// Display the top three scores
function displayScores() {
    const scoreList = document.querySelector("#score-list");

    scoreList.innerHTML = "";

    for (let i = 0; i < 3; i++) {
        let item = document.createElement("li");

        if (scores[i] !== undefined) {
            item.textContent = formatTime(scores[i]);
        } else {
            item.textContent = "No score yet";
        }

        scoreList.appendChild(item);
    }
}

// Select a random paragraph
function randomParagraph() {
    let availableParagraphs = paragraphs.filter(function(paragraph) {
        return paragraph !== originText.textContent;
    });

    let randomIndex = Math.floor(
        Math.random() * availableParagraphs.length
    );

    originText.textContent = availableParagraphs[randomIndex];
}

// Reset everything
function resetTest() {
    clearInterval(interval);
    interval = null;

    timer = [0, 0, 0];
    timerRunning = false;
    testCompleted = false;
    startTime = 0;
    elapsedTime = 0;
    errors = 0;
    previousInput = "";

    testArea.value = "";
    testArea.readOnly = false;

    theTimer.textContent = "00:00:00";

    document.querySelector("#wpm").textContent = "0";
    document.querySelector("#errors").textContent = "0";

    testWrapper.style.borderColor = "#9ca3af";

    randomParagraph();

    testArea.focus();
}

// Event listeners for typing input and reset button
testArea.addEventListener("input", startTimer);
resetButton.addEventListener("click", resetTest);

// Initialize the application
randomParagraph();
displayScores();

// Note: Copying and pasting the entire paragraph may result
// in a completion time of 00:00:00. This application is
// intended for manual typing practice.