
// ===================================
// FITTRACK FITNESS TRACKING APP
// ===================================

// Default application data

const defaultData = {
  user: null,
  goal: 8000,
  steps: 6250,
  calories: 320,
  distance: 4.2,
  weeklySteps: [4800, 6000, 3500, 7200, 5600, 6400, 6250],
  weeklyCalories: 2240,
  selectedWorkout: "Walking",
  activities: []
};

// Load saved data from browser storage

let appData;

try {
  const savedData = localStorage.getItem("fittrackData");
  appData = savedData
    ? { ...defaultData, ...JSON.parse(savedData) }
    : { ...defaultData };
} catch (error) {
  console.error("Could not load saved data:", error);
  appData = { ...defaultData };
}

// Save application data

function saveData() {
  try {
    localStorage.setItem(
      "fittrackData",
      JSON.stringify(appData)
    );
  } catch (error) {
    alert("Unable to save your data in this browser.");
  }
}

// ===================================
// SCREEN NAVIGATION
// ===================================

function showScreen(screenId) {

  const screens = document.querySelectorAll(".screen");

  screens.forEach(screen => {
    screen.classList.remove("active");
  });

  const selectedScreen = document.getElementById(screenId);

  if (selectedScreen) {
    selectedScreen.classList.add("active");
  }

  updateDashboard();
  window.scrollTo(0, 0);
}

// ===================================
// USER REGISTRATION
// ===================================

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const goal = Number(document.getElementById("goal").value);

  if (!name || !email || password.length < 6) {
    alert("Please enter valid registration details.");
    return;
  }

  if (!Number.isInteger(goal) || goal <= 0) {
    alert("Please select a valid fitness goal.");
    return;
  }

  // Store profile information.
  // This is a local demo, not secure account authentication.

  appData.user = {
    name: name,
    email: email
  };

  appData.goal = goal;

  saveData();

  signupForm.reset();

  alert("Welcome to FitTrack, " + name + "!");

  showScreen("dashboard");

});

// ===================================
// UPDATE DASHBOARD
// ===================================

function updateDashboard() {

  const userName = appData.user
    ? appData.user.name
    : "Rahul";

  const steps = appData.steps;
  const goal = appData.goal;

  const percentage = Math.min(
    (steps / goal) * 100,
    100
  );

  // Dashboard values

  document.getElementById("userName").textContent =
    userName + "!";

  document.getElementById("steps").textContent =
    steps.toLocaleString();

  document.getElementById("calories").textContent =
    appData.calories;

  document.getElementById("distance").textContent =
    appData.distance.toFixed(2);

  document.getElementById("stepProgress").style.width =
    percentage + "%";

  document.getElementById("goalText").textContent =
    "Goal: " + goal.toLocaleString() + " steps (" +
    Math.round(percentage) + "%)";

  // Activity screen values

  document.getElementById("activitySteps").textContent =
    steps.toLocaleString();

  document.getElementById("activityCalories").textContent =
    appData.calories;

  document.getElementById("activityDistance").textContent =
    appData.distance.toFixed(2);

  // Weekly progress

  const totalSteps = appData.weeklySteps.reduce(
    (total, value) => total + value,
    0
  );

  const average = Math.round(
    totalSteps / appData.weeklySteps.length
  );

  document.getElementById("weeklyAverage").textContent =
    average.toLocaleString();

  document.getElementById("weeklyCalories").textContent =
    appData.weeklyCalories.toLocaleString();

  const completion = Math.min(
    Math.round((average / goal) * 100),
    100
  );

  document.getElementById("completion").textContent =
    completion + "%";

  updateChart();
}

// ===================================
// WORKOUT SELECTION
// ===================================

function selectWorkout(workout) {

  appData.selectedWorkout = workout;

  const descriptions = {
    Walking: "A simple walk to improve daily activity.",
    Running: "Get your heart pumping with a run.",
    Cycling: "Enjoy a cycling workout.",
    Yoga: "Relax and improve your flexibility."
  };

  document.getElementById("workoutTitle").textContent =
    workout + " Workout";

  document.getElementById("workoutDescription").textContent =
    descriptions[workout];

  // Highlight selected activity

  document.querySelectorAll(".activity-option").forEach(button => {

    button.classList.remove("selected");

    if (button.textContent.includes(workout)) {
      button.classList.add("selected");
    }

  });

}

// ===================================
// LOG WORKOUT
// ===================================

function logWorkout() {

  const workout = appData.selectedWorkout;

  // Demo values for a 15-minute workout

  const workoutData = {
    Walking: {
      steps: 1500,
      calories: 65,
      distance: 1.0
    },

    Running: {
      steps: 2200,
      calories: 140,
      distance: 2.0
    },

    Cycling: {
      steps: 0,
      calories: 110,
      distance: 3.0
    },

    Yoga: {
      steps: 0,
      calories: 45,
      distance: 0
    }
  };

  const result = workoutData[workout];

  if (!result) {
    alert("Please select a valid workout.");
    return;
  }

  appData.steps += result.steps;

  appData.calories += result.calories;

  appData.distance = Number(
    (appData.distance + result.distance).toFixed(2)
  );

  appData.weeklyCalories += result.calories;

  // Update today's entry in weekly chart

  appData.weeklySteps[6] = appData.steps;

  // Save activity history

  appData.activities.push({
    type: workout,
    date: new Date().toLocaleString(),
    calories: result.calories,
    distance: result.distance,
    steps: result.steps
  });

  saveData();

  updateDashboard();

  alert(
    workout + " workout logged successfully!\n" +
    result.calories + " calories burned."
  );

}

// ===================================
// WEEKLY CHART
// ===================================

function updateChart() {

  const chart = document.getElementById("weeklyChart");

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const maximum = Math.max(
    appData.goal,
    ...appData.weeklySteps,
    1
  );

  chart.innerHTML = "";

  appData.weeklySteps.forEach((steps, index) => {

    const height = Math.max(
      (steps / maximum) * 100,
      3
    );

    const column = document.createElement("div");
    column.className = "chart-column";

    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = height + "%";

    const label = document.createElement("span");
    label.textContent = days[index];

    column.appendChild(bar);
    column.appendChild(label);

    chart.appendChild(column);

  });

}

// ===================================
// INITIALIZE APP
// ===================================

document.addEventListener("DOMContentLoaded", function() {

  updateDashboard();

  // Restore previous session

  if (appData.user) {
    showScreen("dashboard");
  } else {
    showScreen("welcome");
  }

});
