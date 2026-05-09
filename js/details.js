const { qs, findItem, placeholderImage, escape, formatDate } = window.LostFound;

function getStatusBadge(item) {
  const isResolved = item.status === "resolved";
  const label = isResolved ? "Resolved" : "Pending";
  const color = isResolved ? "secondary" : "primary";
  return `<span class="badge text-bg-${color}">${label}</span>`;
}

function showItem(item) {
  const root = document.getElementById("detailRoot");
  if (!root) return;

  const isResolved = item.status === "resolved";

  root.innerHTML = `
    <div class="row g-4">
      <div class="col-lg-5">
        <img class="img-fluid rounded border detail-image" id="detailImage" src="${escape(item.image_url || placeholderImage)}" alt="${escape(item.item_name)}">
      </div>
      <div class="col-lg-7">
        <div class="card shadow-sm">
          <div class="card-body">
            <div class="d-flex flex-wrap gap-2 mb-3">
              <span class="badge text-bg-${item.type === "lost" ? "danger" : "success"}">${escape(item.type)}</span>
              ${getStatusBadge(item)}
            </div>
            <h1 class="h2">${escape(item.item_name)}</h1>
            ${isResolved ? '<div class="alert alert-success">This item has been resolved by admin.</div>' : ""}
            <p class="text-muted">${escape(item.description)}</p>

            <dl class="row border-top pt-3 mb-0">
              <dt class="col-sm-4">Location</dt>
              <dd class="col-sm-8">${escape(item.place)}</dd>
              <dt class="col-sm-4">Contact</dt>
              <dd class="col-sm-8">${escape(item.contact)}</dd>
              <dt class="col-sm-4">Name</dt>
              <dd class="col-sm-8">${escape(item.uploader_name || "-")}</dd>
              <dt class="col-sm-4">Roll number</dt>
              <dd class="col-sm-8">${escape(item.roll_number || "-")}</dd>
              <dt class="col-sm-4">Class</dt>
              <dd class="col-sm-8">${escape(item.class || "-")}</dd>
              <dt class="col-sm-4">Posted</dt>
              <dd class="col-sm-8">${escape(formatDate(item.created_at))}</dd>
              ${isResolved ? `
                <dt class="col-sm-4">Resolved</dt>
                <dd class="col-sm-8">${escape(formatDate(item.resolved_at || item.updated_at))}</dd>
              ` : ""}
            </dl>

            <div class="d-flex flex-wrap gap-2 mt-4">
              <a class="btn btn-outline-secondary" href="${isResolved ? "resolved.html" : "items.html"}">Back to ${isResolved ? "Resolved" : "Items"}</a>
            </div>
            <div id="detailMessage" class="d-none" role="status"></div>
          </div>
        </div>
      </div>
    </div>
  `;

}

document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("detailRoot");
  const id = qs("id");

  if (!root) return;
  if (!id) {
    root.innerHTML = '<div class="alert alert-warning">No item was selected.</div>';
    return;
  }

  const item = findItem(id);
  if (!item) {
    root.innerHTML = '<div class="alert alert-warning">Item details were not found. Please open the item again from View Items.</div>';
    return;
  }

  showItem(item);
});
