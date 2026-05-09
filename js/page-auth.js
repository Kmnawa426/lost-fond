const USER_SESSION_KEY = "lost-found-user";
const ADMIN_SESSION_KEY = "lost-found-admin";

document.addEventListener("DOMContentLoaded", () => {
  const hasUserSession = sessionStorage.getItem(USER_SESSION_KEY);
  const hasAdminSession = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";

  if (!hasUserSession && !hasAdminSession) {
    window.location.href = "student-login.html?next=index.html";
  }
});
