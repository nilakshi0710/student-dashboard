document.addEventListener("DOMContentLoaded", () => {
  

  // ===== Registration =====
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", e => {
      e.preventDefault();

      let name = document.getElementById("name").value.trim();
      let email = document.getElementById("email").value.trim();
      let password = btoa(document.getElementById("password").value);

      if (!name || !email || !password) return alert("⚠️ Fill all fields!");

      let users = JSON.parse(localStorage.getItem("users")) || [];
      if (users.find(u => u.email === email)) return alert("⚠️ Email already registered!");

      users.push({ name, email, password });
      localStorage.setItem("users", JSON.stringify(users));

      alert("✅ Registered Successfully!");
      window.location.href = "index.html";
    });
  }

  // ===== Login =====
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", e => {
      e.preventDefault();

      let email = document.getElementById("email").value.trim();
      let password = btoa(document.getElementById("password").value);
      let users = JSON.parse(localStorage.getItem("users")) || [];

      let found = users.find(u => u.email === email && u.password === password);
      if (found) {
        sessionStorage.setItem("isLoggedIn", "true");
        sessionStorage.setItem("currentUser", found.name);
        alert("✅ Login Successful!");
        window.location.href = "dashboard.html";
      } else {
        alert("⚠️ Invalid Credentials!");
      }
    });
  }

  // ===== Dashboard =====
  if (window.location.pathname.includes("dashboard.html")) {
    if (sessionStorage.getItem("isLoggedIn") !== "true") {
      alert("⚠️ Please login first!");
      window.location.href = "index.html";
      return;
    }

    document.getElementById("welcome").innerText =
      "👋 Hello, " + sessionStorage.getItem("currentUser");

    function showSection(id) {
      ["home", "marks", "records"].forEach(s =>
        document.getElementById(s).style.display = "none"
      );
      document.getElementById(id).style.display = "block";
    }

    document.getElementById("tabHome").onclick = () => showSection("home");
    document.getElementById("tabMarks").onclick = () => showSection("marks");
    document.getElementById("tabRecords").onclick = () => {
      showSection("records");
      loadRecords();
    };

    let subjects = [];

    // ===== Add marks with duplicate check =====
    document.getElementById("marksForm").addEventListener("submit", e => {
      e.preventDefault();
      let subject = document.getElementById("subject").value.trim();
      let marks = parseInt(document.getElementById("marksInput").value);

      if (!subject || isNaN(marks)) return alert("⚠️ Enter subject & marks!");

      // Prevent duplicate subjects (case-insensitive)
      if (subjects.find(s => s.subject.toLowerCase() === subject.toLowerCase())) {
        return alert("⚠️ Subject already added!");
      }

      subjects.push({ subject, marks });
      displaySubjects();
      calculateResults();

      document.getElementById("subject").value = "";
      document.getElementById("marksInput").value = "";
    });

    window.deleteSubject = index => {
      subjects.splice(index, 1);
      displaySubjects();
      calculateResults();
    };

    function displaySubjects() {
      let list = document.getElementById("marksList");
      list.innerHTML = "";
      subjects.forEach((s, i) => {
        list.innerHTML += `<li>${s.subject}: ${s.marks} 
          <button onclick="deleteSubject(${i})">❌</button></li>`;
      });
    }

    function calculateResults() {
      if (subjects.length === 0) {
        document.getElementById("total").innerText = "Total: 0";
        document.getElementById("average").innerText = "Average: 0";
        document.getElementById("percentage").innerText = "Percentage: 0%";
        document.getElementById("feedback").innerText = "Feedback: -";
        return;
      }

      let total = subjects.reduce((sum, s) => sum + s.marks, 0);
      let avg = total / subjects.length;
      let percent = (total / (subjects.length * 100)) * 100;

      document.getElementById("total").innerText = "Total: " + total;
      document.getElementById("average").innerText = "Average: " + avg.toFixed(2);
      document.getElementById("percentage").innerText = "Percentage: " + percent.toFixed(2) + "%";

      let feedback = "";
      if (percent >= 80) feedback = "🌟 Excellent Performance!";
      else if (percent >= 50) feedback = "🙂 Good! Keep Improving!";
      else feedback = "⚠ Needs Serious Improvement!";

      let fbEl = document.getElementById("feedback");
      fbEl.innerText = "Feedback: " + feedback;
      fbEl.className = percent >= 80 ? "good" : percent >= 50 ? "average" : "bad";
    }

    // ===== Save record =====
    window.saveRecord = () => {
      if (subjects.length === 0) return alert("⚠️ Enter subjects first!");

      let total = subjects.reduce((sum, s) => sum + s.marks, 0);
      let percent = (total / (subjects.length * 100)) * 100;
      let feedback = percent >= 80 ? "🌟 Excellent" :
                     percent >= 50 ? "🙂 Good" : "⚠ Poor";

      let record = {
        subjects: subjects.map(s => `${s.subject}: ${s.marks}`).join(", "),
        total,
        percentage: percent.toFixed(2),
        feedback
      };

      // Save record
      let records = JSON.parse(localStorage.getItem("records")) || [];
      records.push(record);
      localStorage.setItem("records", JSON.stringify(records));

      alert("✅ Record Saved!");
      subjects = [];
      displaySubjects();
      calculateResults();
    };

    // ===== Load records =====
window.loadRecords = () => {
  let records = JSON.parse(localStorage.getItem("records")) || [];
  let table = document.getElementById("recordsTable");
  table.innerHTML = "<tr><th>Subjects</th><th>Total</th><th>Percentage</th><th>Feedback</th><th>Action</th></tr>";
  records.forEach((r, i) => {
    table.innerHTML += `<tr>
      <td>${r.subjects}</td>
      <td>${r.total}</td>
      <td>${r.percentage}%</td>
      <td>${r.feedback}</td>
      <td><button onclick="deleteRecord(${i})" class="delBtn">🗑️ Delete</button></td>
    </tr>`;
  });
};

// ===== Delete Record =====
window.deleteRecord = index => {
  let records = JSON.parse(localStorage.getItem("records")) || [];
  if (!confirm("🗑️ Are you sure you want to delete this record?")) return;
  records.splice(index, 1);
  localStorage.setItem("records", JSON.stringify(records));
  loadRecords();
};

// ===== Dark Mode Toggle =====
const toggleBtn = document.getElementById("toggleMode");
if (toggleBtn) {
  // Load mode preference
  const currentTheme = localStorage.getItem("theme");
  if (currentTheme === "dark") {
    document.body.classList.add("dark");
    toggleBtn.textContent = "☀️ Light Mode";
  } else {
    toggleBtn.textContent = "🌙 Dark Mode";
  }

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    toggleBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
  });
}



    // ===== Logout =====
    window.logout = () => {
      sessionStorage.clear();
      alert("👋 Logged out!");
      window.location.href = "index.html";
    };
  }

}
);
