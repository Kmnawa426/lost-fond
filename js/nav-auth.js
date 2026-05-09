const NAV_USER_SESSION_KEY = "lost-found-user";
const NAV_ADMIN_SESSION_KEY = "lost-found-admin";

function getSignedInUser() {
  try {
    return JSON.parse(sessionStorage.getItem(NAV_USER_SESSION_KEY));
  } catch {
    return null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const user = getSignedInUser();
  const isAdmin = sessionStorage.getItem(NAV_ADMIN_SESSION_KEY) === "true";

  document.querySelectorAll("[data-user-auth-link]").forEach((link) => {
    if (!user) {
      link.textContent = "Student Logout";
      link.href = "student-login.html";
      return;
    }

    link.textContent = `${user.label || "Student"} Logout`;
    link.href = "#";
    link.classList.remove("btn-outline-primary");
    link.classList.add("btn-outline-danger");
    link.addEventListener("click", (event) => {
      event.preventDefault();
      sessionStorage.removeItem(NAV_USER_SESSION_KEY);
      window.location.href = "student-login.html?next=index.html";
    });
  });

  document.querySelectorAll("[data-admin-auth-link]").forEach((link) => {
    if (!isAdmin) {
      link.textContent = "Admin Logout";
      link.href = "login.html";
      return;
    }

    link.textContent = "Admin Logout";
    link.href = "#";
    link.classList.remove("btn-outline-dark");
    link.classList.add("btn-outline-danger");
    link.addEventListener("click", (event) => {
      event.preventDefault();
      sessionStorage.removeItem(NAV_ADMIN_SESSION_KEY);
      window.location.href = "login.html";
    });
  });
});
