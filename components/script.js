// --- Signup/Login ---
function showSignup() {
  document.getElementById("loginForm").classList.add("hidden");
  document.getElementById("signupForm").classList.remove("hidden");
}

function showLogin() {
  document.getElementById("signupForm").classList.add("hidden");
  document.getElementById("loginForm").classList.remove("hidden");
}

function signup() {
  const name = document.getElementById("signupName").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  const role = document.getElementById("signupRole").value;

  if (!name || !email || !password || !role) {
    alert("Please fill all fields!");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  if (users.find(u => u.email === email)) {
    alert("User already exists!");
    return;
  }

  users.push({ name, email, password, role });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Signup successful! Please log in.");
  showLogin();
}

function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    alert("Invalid email or password!");
    return;
  }

  localStorage.setItem("loggedInUser", JSON.stringify(user));
  window.location.href = "dashboard.html";
}

// --- Dashboard ---
if (window.location.pathname.endsWith("dashboard.html")) {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const dashboard = document.getElementById("dashboardContent");

  if (!user) {
    window.location.href = "index.html";
    return;
  }

  let html = `<h2>Welcome, ${user.name} (${user.role.toUpperCase()})</h2>`;

  if (user.role === "farmer") {
    html += `
      <div class="section">
        <h3>Ask Questions to Experts</h3>
        <textarea id="farmerQuestion" placeholder="Type your question..."></textarea>
        <button onclick="postQuestion()">Post Question</button>
      </div>
      <div class="section">
        <h3>Your Questions & Replies</h3>
        <div id="farmerQuestions"></div>
      </div>`;
  } 
  else if (user.role === "expert") {
    html += `
      <div class="section">
        <h3>Farmer Questions</h3>
        <div id="expertQuestions"></div>
      </div>`;
  } 
  else if (user.role === "public") {
    html += `
      <div class="section">
        <h3>Farmers’ Needs & Queries Overview</h3>
        <div id="publicOverview"></div>
      </div>
      <div class="section">
        <h3>Insights & Statistics</h3>
        <div id="insightStats"></div>
      </div>`;
  } 
  else if (user.role === "admin") {
    html += `
      <div class="section">
        <h3>Manage Users</h3>
        <div id="adminUsers"></div>
      </div>
      <div class="section">
        <h3>Manage Farmer Questions</h3>
        <div id="adminQuestions"></div>
      </div>`;
  }

  dashboard.innerHTML = html;

  if (user.role === "farmer") displayFarmerQuestions(user.email);
  if (user.role === "expert") displayExpertQuestions();
  if (user.role === "public") displayPublicOverview();
  if (user.role === "admin") {
    displayAdminUsers();
    displayAdminQuestions();
  }
}

// --- Farmer posts question ---
function postQuestion() {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const questionText = document.getElementById("farmerQuestion").value.trim();
  if (!questionText) return alert("Please enter a question!");

  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  questions.push({ id: Date.now(), farmer: user.email, question: questionText, answer: null });
  localStorage.setItem("questions", JSON.stringify(questions));

  document.getElementById("farmerQuestion").value = "";
  displayFarmerQuestions(user.email);
}

function displayFarmerQuestions(email) {
  const qDiv = document.getElementById("farmerQuestions");
  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  const mine = questions.filter(q => q.farmer === email);
  qDiv.innerHTML = mine.length 
    ? mine.map(q => `
      <div class="card">
        <p><strong>Question:</strong> ${q.question}</p>
        <p><strong>Answer:</strong> ${q.answer ? q.answer : "<em>Not answered yet</em>"}</p>
      </div>`).join("") 
    : "<p>No questions yet.</p>";
}

// --- Expert ---
function displayExpertQuestions() {
  const container = document.getElementById("expertQuestions");
  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  container.innerHTML = questions.length 
    ? questions.map(q => `
      <div class="card">
        <p><strong>Farmer:</strong> ${q.farmer}</p>
        <p><strong>Question:</strong> ${q.question}</p>
        <p><strong>Answer:</strong> ${q.answer ? q.answer : "<em>No answer yet</em>"}</p>
        <textarea id="reply-${q.id}" placeholder="Write your answer..."></textarea>
        <button onclick="submitAnswer(${q.id})">Submit Answer</button>
      </div>`).join("") 
    : "<p>No questions yet.</p>";
}

function submitAnswer(id) {
  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  const ans = document.getElementById(`reply-${id}`).value.trim();
  if (!ans) return alert("Please enter an answer.");
  const i = questions.findIndex(q => q.id === id);
  if (i !== -1) questions[i].answer = ans;
  localStorage.setItem("questions", JSON.stringify(questions));
  displayExpertQuestions();
}

// --- Public ---
function displayPublicOverview() {
  const container = document.getElementById("publicOverview");
  const insightBox = document.getElementById("insightStats");
  const questions = JSON.parse(localStorage.getItem("questions")) || [];

  if (!questions.length) {
    container.innerHTML = "<p>No data available.</p>";
    return;
  }

  container.innerHTML = questions.map(q => `
    <div class="card">
      <p><strong>Farmer:</strong> ${q.farmer}</p>
      <p><strong>Question:</strong> ${q.question}</p>
      <p><strong>Answer:</strong> ${q.answer ? q.answer : "<em>No answer yet</em>"}</p>
    </div>`).join("");

  const answered = questions.filter(q => q.answer).length;
  const unanswered = questions.length - answered;
  insightBox.innerHTML = `
    <p><strong>Total Questions:</strong> ${questions.length}</p>
    <p><strong>Answered:</strong> ${answered}</p>
    <p><strong>Unanswered:</strong> ${unanswered}</p>`;
}

// --- Admin ---
function displayAdminUsers() {
  const container = document.getElementById("adminUsers");
  const users = JSON.parse(localStorage.getItem("users")) || [];
  container.innerHTML = users.map((u, i) => `
    <div class="card">
      <p><strong>${u.name}</strong> (${u.role}) - ${u.email}</p>
      <button onclick="deleteUser(${i})">Delete</button>
    </div>`).join("");
}

function deleteUser(index) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  users.splice(index, 1);
  localStorage.setItem("users", JSON.stringify(users));
  displayAdminUsers();
}

function displayAdminQuestions() {
  const container = document.getElementById("adminQuestions");
  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  container.innerHTML = questions.map((q, i) => `
    <div class="card">
      <p><strong>${q.farmer}</strong>: ${q.question}</p>
      <p><strong>Answer:</strong> ${q.answer ? q.answer : "<em>No answer</em>"}</p>
      <button onclick="deleteQuestion(${i})">Delete Question</button>
    </div>`).join("");
}

function deleteQuestion(i) {
  const questions = JSON.parse(localStorage.getItem("questions")) || [];
  questions.splice(i, 1);
  localStorage.setItem("questions", JSON.stringify(questions));
  displayAdminQuestions();
}

// --- Logout ---
function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "index.html";
}
