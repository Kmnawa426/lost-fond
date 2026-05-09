const { setMessage } = window.LostFound;

const ADMIN_EMAIL = "admin@college.com";
const ADMIN_PASSWORD = "admin123";
const ADMIN_SESSION_KEY = "lost-found-admin";
const USER_SESSION_KEY = "lost-found-user";

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(loginForm);
    const email = form.get("email")?.trim().toLowerCase();
    const password = form.get("password") || "";

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      setMessage("authMessage", "Only admins can login. Check the email and password.", "danger");
      return;
    }

    sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
    sessionStorage.removeItem(USER_SESSION_KEY);
    setMessage("authMessage", "Admin login successful. Opening dashboard...", "success");
    setTimeout(() => {
      window.location.href = "admin-dashboard.html";
    }, 500);
  });
});
