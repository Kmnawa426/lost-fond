const { getItems, placeholderImage, escape, formatDate } = window.LostFound;

let allItems = [];
let emptyStateText = "No active items found.";

function normalize(value) {
  return String(value || "").toLowerCase().trim();
}

function getItemSearchText(item) {
  return normalize([
    item.item_name,
    item.description,
    item.place,
    item.uploader_name,
    item.contact,
    item.roll_number,
    item.class,
    item.type,
    item.status
  ].join(" "));
}

function getStatusLabel(status) {
  return status === "resolved" ? "Resolved" : "Pending";
}

function renderItems(items) {
  const grid = document.getElementById("itemsGrid");
  const empty = document.getElementById("emptyState");
  if (!grid || !empty) return;

  grid.innerHTML = items.map((item) => `
    <article class="col">
      <div class="card h-100 shadow-sm item-card">
        <img class="card-img-top item-image" src="${escape(item.image_url || placeholderImage)}" alt="${escape(item.item_name)}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <span class="badge text-bg-${item.type === "lost" ? "danger" : "success"}">${escape(item.type)}</span>
            <span class="badge text-bg-${item.status === "resolved" ? "secondary" : "primary"}">${getStatusLabel(item.status)}</span>
          </div>
          <h2 class="h5 card-title">${escape(item.item_name)}</h2>
          <p class="card-text text-muted">${escape(item.description).slice(0, 110)}${item.description?.length > 110 ? "..." : ""}</p>
          <p class="small mb-1"><strong>Place:</strong> ${escape(item.place)}</p>
          <p class="small text-muted mb-3">${escape(formatDate(item.created_at))}</p>
          <a class="btn btn-outline-primary mt-auto" href="details.html?id=${escape(item.id)}">View Details</a>
        </div>
      </div>
    </article>
  `).join("");

  empty.classList.toggle("d-none", items.length > 0);
}

function applyFilters() {
  const type = document.getElementById("typeFilter")?.value || "all";
  const search = normalize(document.getElementById("searchInput")?.value);
  const filtered = allItems.filter((item) => {
    const matchesType = type === "all" || item.type === type;
    return matchesType && (!search || getItemSearchText(item).includes(search));
  });

  const empty = document.getElementById("emptyState");
  if (empty) {
    empty.textContent = search ? "No matching items found." : emptyStateText;
  }

  renderItems(filtered);
}

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("itemsGrid");
  if (!grid) return;

  const resolvedOnly = grid.dataset.resolved === "true";
  allItems = getItems().filter((item) => {
    return resolvedOnly ? item.status === "resolved" : item.status !== "resolved";
  });
  emptyStateText = document.getElementById("emptyState")?.textContent || emptyStateText;

  applyFilters();
  document.getElementById("typeFilter")?.addEventListener("change", applyFilters);
  document.getElementById("searchInput")?.addEventListener("input", applyFilters);
  document.getElementById("searchInput")?.addEventListener("search", applyFilters);
});
