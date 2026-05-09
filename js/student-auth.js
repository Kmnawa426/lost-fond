const { setMessage } = window.LostFound;

const USER_SESSION_KEY = "lost-found-user";
const ADMIN_SESSION_KEY = "lost-found-admin";

const LOGIN_USERS = {
  student: {
    email: "student@college.com",
    password: "student123",
    label: "Student"
  },
  staff: {
    email: "staff@college.com",
    password: "staff123",
    label: "Staff"
  },
  admin: {
    email: "admin@college.com",
    password: "admin123",
    label: "Admin",
    isAdmin: true
  }
};

function getNextPage() {
  const next = new URLSearchParams(window.location.search).get("next");
  const allowedPages = ["index.html", "report-lost.html", "report-found.html"];
  return allowedPages.includes(next) ? next : "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("studentLoginForm");
  if (!loginForm) return;

  const requestedRole = new URLSearchParams(window.location.search).get("role");
  if (LOGIN_USERS[requestedRole]) {
    loginForm.elements.role.value = requestedRole;
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(loginForm);
    const role = form.get("role") || "student";
    const email = form.get("email")?.trim().toLowerCase();
    const password = form.get("password") || "";
    const account = LOGIN_USERS[role];

    if (!account || email !== account.email || password !== account.password) {
      setMessage("studentAuthMessage", "Login failed. Check your role, email, and password.", "danger");
      return;
    }

    if (account.isAdmin) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      sessionStorage.removeItem(USER_SESSION_KEY);
    } else {
      sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify({
        role,
        email: account.email,
        label: account.label
      }));
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }

    setMessage("studentAuthMessage", `${account.label} login successful. Opening ${account.isAdmin ? "dashboard" : "Lost & Found"}...`, "success");
    setTimeout(() => {
      window.location.href = account.isAdmin ? "admin-dashboard.html" : getNextPage();
    }, 500);
  });
});
