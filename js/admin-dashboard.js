const { getItems, updateItem, placeholderImage, escape, formatDate, setMessage } = window.LostFound;

const ADMIN_SESSION_KEY = "lost-found-admin";
let pendingItems = [];

function getStatusLabel(status) {
  return status === "resolved" ? "Resolved" : "Pending";
}

function requireAdmin() {
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "true") return true;
  window.location.href = "login.html";
  return false;
}

function renderItems(items) {
  const grid = document.getElementById("adminItems");
  const empty = document.getElementById("emptyState");
  if (!grid || !empty) return;

  grid.innerHTML = items.map((item) => `
    <article class="col">
      <div class="card h-100 shadow-sm item-card">
        <img class="card-img-top item-image" src="${escape(item.image_url || placeholderImage)}" alt="${escape(item.item_name)}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <span class="badge text-bg-${item.type === "lost" ? "danger" : "success"}">${escape(item.type)}</span>
            <span class="badge text-bg-warning">${getStatusLabel(item.status)}</span>
          </div>
          <h2 class="h5 card-title">${escape(item.item_name)}</h2>
          <p class="text-muted">${escape(item.description)}</p>
          <p class="small mb-1"><strong>Place:</strong> ${escape(item.place)}</p>
          <p class="small mb-1"><strong>Contact:</strong> ${escape(item.contact)}</p>
          <p class="small text-muted mb-3">${escape(formatDate(item.created_at))}</p>
          <div class="d-flex gap-2 mt-auto">
            <a class="btn btn-outline-primary flex-fill" href="details.html?id=${escape(item.id)}">View</a>
            <button class="btn btn-success flex-fill" data-resolve-id="${escape(item.id)}" type="button">Resolve</button>
          </div>
        </div>
      </div>
    </article>
  `).join("");

  empty.classList.toggle("d-none", items.length > 0);
}

function applyFilters() {
  const type = document.getElementById("typeFilter")?.value || "all";
  const search = (document.getElementById("searchInput")?.value || "").toLowerCase().trim();
  const filtered = pendingItems.filter((item) => {
    const matchesType = type === "all" || item.type === type;
    const text = `${item.item_name} ${item.description} ${item.place} ${item.uploader_name}`.toLowerCase();
    return matchesType && (!search || text.includes(search));
  });
  renderItems(filtered);
}

function refreshItems() {
  pendingItems = getItems().filter((item) => item.status !== "resolved");
  applyFilters();
}

document.addEventListener("DOMContentLoaded", () => {
  if (!requireAdmin()) return;

  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    window.location.href = "index.html";
  });

  document.getElementById("typeFilter")?.addEventListener("change", applyFilters);
  document.getElementById("searchInput")?.addEventListener("input", applyFilters);

  document.getElementById("adminItems")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-resolve-id]");
    if (!button) return;

    const updated = updateItem(button.dataset.resolveId, {
      status: "resolved",
      resolved_at: new Date().toISOString()
    });
    if (!updated) {
      setMessage("adminMessage", "Item was not resolved. Please try again.", "danger");
      return;
    }

    setMessage("adminMessage", "Item marked as resolved.", "success");
    refreshItems();
  });

  refreshItems();
});
