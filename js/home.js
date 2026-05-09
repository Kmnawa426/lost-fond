document.addEventListener("DOMContentLoaded", () => {
  const copyButton = document.getElementById("copySqlBtn");
  const sqlQuery = document.getElementById("sqlQuery");
  const status = document.getElementById("copySqlStatus");

  copyButton?.addEventListener("click", async () => {
    if (!sqlQuery) return;
    try {
      await navigator.clipboard.writeText(sqlQuery.textContent.trim());
      status.textContent = "Copied. Paste it in Supabase SQL Editor.";
      setTimeout(() => {
        status.textContent = "";
      }, 3500);
    } catch (error) {
      status.textContent = "Copy failed. Select the query and copy manually.";
    }
  });
});
