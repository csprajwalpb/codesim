/* ==========================================
   CODESIM - CORE APPLICATION LOGIC
   Vanilla JavaScript for Playground Interactions
   ========================================== */

// --- 1. CHALLENGE DATABASE ---
const challengesDatabase = {
    "reverse-string": {
        id: "reverse-string",
        title: "Reverse String",
        difficulty: "easy",
        category: "Strings",
        points: 100,
        description: "Write a function named 'reverseString' that takes a string 'str' as an argument and returns the reversed string in all lowercase.\n\nFor example, if the input is 'CodeSim', the function should return 'misedoc'.",
        constraints: [
            "1 <= str.length <= 1000",
            "Input will contain uppercase and lowercase letters and spaces"
        ],
        examples: "Input: reverseString(\"Hello\")\nOutput: \"olleh\"\n\nInput: reverseString(\"CodeSim\")\nOutput: \"misedoc\"",
        functionName: "reverseString",
        starterCode: `// Challenge: Reverse String
// Return the reversed string in all lowercase.

function reverseString(str) {
    // Write your code here
    
}`
        ,
        testCases: [
            { inputs: ["Hello"], expected: "olleh" },
            { inputs: ["CodeSim"], expected: "misedoc" },
            { inputs: ["Developer"], expected: "repoleved" }
        ]
    },
    "palindrome-checker": {
        id: "palindrome-checker",
        title: "Palindrome Checker",
        difficulty: "medium",
        category: "Logic",
        points: 200,
        description: "Write a function named 'palindrome' that returns 'true' if the given string is a palindrome, and 'false' otherwise.\n\nA palindrome is a word or sentence that's spelled the same way both forward and backward, ignoring punctuation, case, and spacing.\n\nNote: You will need to remove all non-alphanumeric characters (punctuation, spaces and symbols) and turn everything into the same case (lower or upper case) in order to check for palindromes.",
        constraints: [
            "Strings may contain alphanumeric characters, spaces, and punctuation symbols.",
            "Must return a boolean value (true/false)."
        ],
        examples: "Input: palindrome(\"racecar\")\nOutput: true\n\nInput: palindrome(\"A man, a plan, a canal. Panama\")\nOutput: true\n\nInput: palindrome(\"hello\")\nOutput: false",
        functionName: "palindrome",
        starterCode: `// Challenge: Palindrome Checker
// Return true if the input is a palindrome, false otherwise.

function palindrome(str) {
    // Write your code here
    
}`
        ,
        testCases: [
            { inputs: ["racecar"], expected: true },
            { inputs: ["A man, a plan, a canal. Panama"], expected: true },
            { inputs: ["hello"], expected: false },
            { inputs: ["0_0 (: /-\\ :) 0-0"], expected: true }
        ]
    },
    "sum-numbers": {
        id: "sum-numbers",
        title: "Sum of Array",
        difficulty: "easy",
        category: "Numbers",
        points: 100,
        description: "Write a function named 'sumArray' that takes an array of numbers 'arr' and returns the total sum of all the elements.\n\nIf the array is empty, your function should return 0.",
        constraints: [
            "Array length: 0 <= arr.length <= 100",
            "Array elements: -1000 <= arr[i] <= 1000"
        ],
        examples: "Input: sumArray([1, 2, 3, 4])\nOutput: 10\n\nInput: sumArray([])\nOutput: 0\n\nInput: sumArray([-5, 5, 2])\nOutput: 2",
        functionName: "sumArray",
        starterCode: `// Challenge: Sum of Array
// Return the sum of all elements in the array. Return 0 if empty.

function sumArray(arr) {
    // Write your code here
    
}`
        ,
        testCases: [
            { inputs: [[1, 2, 3, 4]], expected: 10 },
            { inputs: [[]], expected: 0 },
            { inputs: [[-5, 5, 2, -2]], expected: 0 },
            { inputs: [[10, 20, 30]], expected: 60 }
        ]
    }
};

// --- 2. STATE MANAGEMENT ---
let activeChallengeId = null;
let userStats = {
    solvedChallenges: [],
    points: 0,
    solvedCount: 0
};

// --- 3. DOM ELEMENTS ---
const navbar = document.getElementById("navbar");
const navMenu = document.getElementById("nav-menu");
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.querySelectorAll(".nav-link");

const codeEditor = document.getElementById("code-editor");
const editorGutter = document.getElementById("editor-gutter");
const btnRun = document.getElementById("btn-run");
const btnReset = document.getElementById("btn-reset");
const consoleOutput = document.getElementById("console-output");
const btnClearConsole = document.getElementById("btn-clear-console");

const problemTitle = document.getElementById("problem-title");
const problemDifficulty = document.getElementById("problem-difficulty");
const problemDescription = document.getElementById("problem-description");
const problemDetailsGroup = document.getElementById("problem-details-group");
const problemConstraints = document.getElementById("problem-constraints");
const problemExample = document.getElementById("problem-example");

const profileNavBtn = document.getElementById("profile-nav-btn");
const profileModal = document.getElementById("profile-modal");
const modalOverlay = document.getElementById("modal-overlay");
const modalClose = document.getElementById("modal-close");

// Stats Displays
const profileSolvedCount = document.getElementById("profile-solved-count");
const profilePoints = document.getElementById("profile-points");
const leaderboardUserSolved = document.getElementById("leaderboard-user-solved");
const leaderboardUserPoints = document.getElementById("leaderboard-user-points");
const badgesContainer = document.getElementById("badges-container");

// --- 4. COMPONENT FUNCTIONS ---

/* Line Number Gutter Synchronization */
function updateLineNumbers() {
    const lines = codeEditor.value.split("\n");
    const lineCount = Math.max(lines.length, 1);
    
    let gutterHTML = "";
    for (let i = 1; i <= lineCount; i++) {
        gutterHTML += `<div>${i}</div>`;
    }
    editorGutter.innerHTML = gutterHTML;
}

// Sync Scrolling of text area and line numbers
codeEditor.addEventListener("scroll", () => {
    editorGutter.scrollTop = codeEditor.scrollTop;
});

// Update lines on input
codeEditor.addEventListener("input", updateLineNumbers);

/* Terminal Printing Helper */
function printToConsole(message, type = "info") {
    // If first printed line, clear placeholders
    if (consoleOutput.querySelector(".console-placeholder")) {
        consoleOutput.innerHTML = "";
    }

    const logRow = document.createElement("div");
    logRow.classList.add("console-log-row", `console-log-${type}`);
    
    // Prefix indicator based on type
    let prefix = "";
    if (type === "success") prefix = "<span class='term-success'>[SUCCESS]</span> ";
    if (type === "error") prefix = "<span class='term-error'>[ERROR]</span> ";
    if (type === "warn") prefix = "<span class='term-warn'>[WARN]</span> ";
    if (type === "info") prefix = "<span class='term-info'>[LOG]</span> ";
    
    logRow.innerHTML = `${prefix}${message}`;
    consoleOutput.appendChild(logRow);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

/* Modal Open/Close Toggles */
function toggleModal(open = true) {
    if (open) {
        profileModal.classList.add("active");
        updateProfileUI();
    } else {
        profileModal.classList.remove("active");
    }
}

profileNavBtn.addEventListener("click", () => toggleModal(true));
modalOverlay.addEventListener("click", () => toggleModal(false));
modalClose.addEventListener("click", () => toggleModal(false));

/* Navbar Sticky & Mobile Menu Toggles */
navToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
    const isMenuOpen = navMenu.classList.contains("active");
    navToggle.innerHTML = isMenuOpen ? `<i class="fa-solid fa-xmark"></i>` : `<i class="fa-solid fa-bars"></i>`;
});

// Close mobile menu on clicking links
navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        if (!link.classList.contains("profile-btn")) {
            navLinks.forEach(nl => nl.classList.remove("active"));
            link.classList.add("active");
        }
        navMenu.classList.remove("active");
        navToggle.innerHTML = `<i class="fa-solid fa-bars"></i>`;
    });
});

/* Load Selected Challenge */
function loadChallenge(challengeId) {
    const challenge = challengesDatabase[challengeId];
    if (!challenge) return;

    activeChallengeId = challengeId;
    
    // Left side panel update
    problemTitle.textContent = challenge.title;
    
    // Set Difficulty Badge
    problemDifficulty.textContent = challenge.difficulty;
    problemDifficulty.className = "badge";
    problemDifficulty.classList.add(challenge.difficulty === "easy" ? "badge-easy" : "badge-medium");
    
    problemDescription.textContent = challenge.description;
    
    // Set constraints
    problemConstraints.innerHTML = challenge.constraints
        .map(con => `<li>${con}</li>`)
        .join("");
        
    // Set examples
    problemExample.textContent = challenge.examples;
    
    problemDetailsGroup.style.display = "flex";

    // Right side editor update
    codeEditor.value = challenge.starterCode;
    updateLineNumbers();
    
    // Clear terminal console and welcome user
    consoleOutput.innerHTML = "";
    printToConsole(`Loaded Challenge: "${challenge.title}" in sandbox editor.`, "info");
    printToConsole("Write your solution in Javascript and click 'Run Code'.", "info");
}

// Reset Template Button
btnReset.addEventListener("click", () => {
    if (activeChallengeId) {
        loadChallenge(activeChallengeId);
        printToConsole("Code template has been reset to starter boilerplate.", "warn");
    } else {
        codeEditor.value = `// Welcome to CodeSim Sandbox!\n// Type JavaScript code here and hit "Run Code"\n\nfunction helloCodeSim() {\n    console.log("Hello, developer!");\n    return "Ready to solve challenges!";\n}\n\nhelloCodeSim();`;
        updateLineNumbers();
        printToConsole("Sandbox editor has been reset.", "warn");
    }
});

// Clear Console Button
btnClearConsole.addEventListener("click", () => {
    consoleOutput.innerHTML = `<span class="console-placeholder">Console output cleared.</span>`;
});

// Connect Challenge Solve Buttons
document.querySelectorAll(".btn-solve").forEach(button => {
    button.addEventListener("click", (e) => {
        const challengeId = button.getAttribute("data-challenge-id");
        loadChallenge(challengeId);
        
        // Scroll smoothly to playground
        const playgroundSection = document.getElementById("playground");
        playgroundSection.scrollIntoView({ behavior: "smooth" });
    });
});

// --- 5. EVALUATION COMPILER ENGINE ---
function executeCode() {
    const userCode = codeEditor.value;
    printToConsole("Compiling scripts...", "info");
    
    // Setup Interceptor Context
    const logs = [];
    const customConsole = {
        log: (...args) => {
            const formatted = args.map(arg => {
                if (arg === null) return "null";
                if (arg === undefined) return "undefined";
                if (typeof arg === "object") return JSON.stringify(arg);
                return arg.toString();
            }).join(" ");
            logs.push(formatted);
        }
    };

    // If sandbox mode (no challenge loaded)
    if (!activeChallengeId) {
        try {
            const sandboxExecutor = new Function("console", `${userCode}`);
            sandboxExecutor(customConsole);
            
            // Print user console.logs
            if (logs.length > 0) {
                logs.forEach(logMsg => printToConsole(logMsg, "info"));
            }
            printToConsole("Execution finished with exit status 0 (Success).", "success");
        } catch (err) {
            printToConsole(err.message, "error");
        }
        return;
    }

    // Challenge mode code execution
    const challenge = challengesDatabase[activeChallengeId];
    const funcName = challenge.functionName;
    const testCases = challenge.testCases;

    try {
        // Compile code and return target function
        const compiler = new Function("console", `${userCode}\nreturn typeof ${funcName} !== "undefined" ? ${funcName} : null;`);
        const userFunction = compiler(customConsole);

        if (!userFunction || typeof userFunction !== "function") {
            throw new Error(`Syntax Error: Function "${funcName}" is not defined or is not a callable function.`);
        }

        // Run assertions
        let passedAll = true;
        let casesPassed = 0;

        printToConsole("Running test assertions...", "info");
        
        testCases.forEach((tc, idx) => {
            // deep copy inputs to avoid parameters mutation issues
            const inputClone = JSON.parse(JSON.stringify(tc.inputs));
            const expectedStr = JSON.stringify(tc.expected);
            
            // Run user function
            const result = userFunction(...inputClone);
            const resultStr = JSON.stringify(result);

            const isPassed = resultStr === expectedStr;

            if (isPassed) {
                casesPassed++;
                printToConsole(`✔ Test Case ${idx + 1}: Passed (Expected: ${expectedStr}, Got: ${resultStr})`, "success");
            } else {
                passedAll = false;
                printToConsole(`✖ Test Case ${idx + 1}: Failed (Expected: ${expectedStr}, Got: ${resultStr})`, "error");
            }
        });

        // Print logs printed by user code
        if (logs.length > 0) {
            printToConsole("--- Captured User Console Logs ---", "info");
            logs.forEach(logMsg => printToConsole(logMsg, "info"));
            printToConsole("---------------------------------", "info");
        }

        // Final result analysis
        if (passedAll) {
            printToConsole(`🎉 Awesome! All ${testCases.length}/${testCases.length} test cases passed.`, "success");
            handleChallengeSuccess(challenge);
        } else {
            printToConsole(`⚠ Completed: Passed ${casesPassed}/${testCases.length} tests. Check logic errors.`, "warn");
        }

    } catch (err) {
        printToConsole(err.message, "error");
    }
}

btnRun.addEventListener("click", executeCode);

// --- 6. STATS & REWARDS CONTROLLER ---
function handleChallengeSuccess(challenge) {
    if (userStats.solvedChallenges.includes(challenge.id)) {
        printToConsole("You have already completed this challenge! Score not duplicated.", "info");
        return;
    }

    // Update States
    userStats.solvedChallenges.push(challenge.id);
    userStats.points += challenge.points;
    userStats.solvedCount = userStats.solvedChallenges.length;

    // Trigger visual rewards
    printToConsole(`💰 Solved Award: +${challenge.points} Points added to profile!`, "success");
    
    // Refresh stats across layouts
    updateProfileUI();
    updateLeaderboardUI();
}

function updateProfileUI() {
    profileSolvedCount.textContent = userStats.solvedCount;
    profilePoints.textContent = userStats.points;
    
    // Check Badges Achievements
    checkBadgesUnlock();
}

function updateLeaderboardUI() {
    leaderboardUserSolved.textContent = `${userStats.solvedCount} / 3`;
    leaderboardUserPoints.textContent = `${userStats.points} pts`;
    
    // If successfully solved challenges, make the row look active
    if (userStats.solvedCount > 0) {
        const userRow = document.getElementById("leaderboard-user-row");
        userRow.classList.add("current-user-row");
        
        // Dynamically rank up mock calculation
        const rankBadge = userRow.querySelector(".rank-badge");
        if (userStats.points >= 400) {
            rankBadge.textContent = "4"; // Almost podium!
        } else if (userStats.points >= 200) {
            rankBadge.textContent = "24";
        } else if (userStats.points >= 100) {
            rankBadge.textContent = "78";
        }
    }
}

function checkBadgesUnlock() {
    const badgeFirstBlood = document.getElementById("badge-first-blood");
    const badgeJSAdept = document.getElementById("badge-js-adept");
    const badgePerfectionist = document.getElementById("badge-perfectionist");

    // Achievement 1: First Blood
    if (userStats.solvedCount >= 1) {
        if (badgeFirstBlood.classList.contains("badge-locked")) {
            badgeFirstBlood.classList.remove("badge-locked");
            badgeFirstBlood.classList.add("badge-unlocked");
            printToConsole("🏆 Unlocked Achievement Badge: 'First Blood'!", "success");
        }
    }

    // Achievement 2: JS Adept
    if (userStats.solvedCount >= 2) {
        if (badgeJSAdept.classList.contains("badge-locked")) {
            badgeJSAdept.classList.remove("badge-locked");
            badgeJSAdept.classList.add("badge-unlocked");
            printToConsole("🏆 Unlocked Achievement Badge: 'JS Adept'!", "success");
        }
    }

    // Achievement 3: Perfectionist
    if (userStats.solvedCount >= 3) {
        if (badgePerfectionist.classList.contains("badge-locked")) {
            badgePerfectionist.classList.remove("badge-locked");
            badgePerfectionist.classList.add("badge-unlocked");
            printToConsole("🏆 Unlocked Achievement Badge: 'Perfectionist' (Solved all available tasks)!", "success");
        }
    }
}

// --- 7. INITIALIZATION RUN ---
window.addEventListener("DOMContentLoaded", () => {
    // Generate base gutter
    updateLineNumbers();
});
