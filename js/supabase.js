const STORAGE_KEY = "lost-found-items-v2";
const LEGACY_STORAGE_KEY = "lost-found-items";
const SUPABASE_URL = "https://tymthuznpjjsrajpdpsw.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_GdI-rUvPLLWrs24noVPTXQ_hziuN_eQ";
const ITEM_IMAGE_BUCKET = "item-images";
const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

try {
  localStorage.removeItem(LEGACY_STORAGE_KEY);
} catch {
  // Ignore blocked storage cleanup; saving will show a user-facing error if needed.
}

const app = {
  placeholderImage:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23edf2f7'/%3E%3Cpath d='M180 410h440L493 260 390 372l-58-69z' fill='%23a0aec0'/%3E%3Ccircle cx='292' cy='216' r='48' fill='%23cbd5e0'/%3E%3C/svg%3E",

  qs(name) {
    return new URLSearchParams(window.location.search).get(name);
  },

  escape(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  },

  formatDate(value) {
    if (!value) return "";
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(value));
  },

  getItems() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  },

  saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  },

  addItem(item) {
    const items = app.getItems();
    const savedItem = {
      ...item,
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      status: "pending",
      created_at: new Date().toISOString()
    };
    items.unshift(savedItem);
    app.saveItems(items);
    return savedItem;
  },

  findItem(id) {
    return app.getItems().find((item) => item.id === id) || null;
  },

  updateItem(id, changes) {
    const items = app.getItems();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...changes, updated_at: new Date().toISOString() };
    app.saveItems(items);
    return items[index];
  },

  setMessage(id, text, type = "info") {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `alert alert-${type} mt-3`;
    el.classList.remove("d-none");
  },

  fileName(file) {
    return file?.size ? file.name : "";
  },

  async saveImage(file) {
    if (!file || !file.size) return "";
    if (!supabaseClient) {
      throw new Error("Supabase library is not loaded. Check your internet connection and try again.");
    }

    const ext = file.name.split(".").pop() || "jpg";
    const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const path = `public/${id}.${ext}`;
    const { error } = await supabaseClient.storage.from(ITEM_IMAGE_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false
    });
    if (error) throw error;

    return supabaseClient.storage.from(ITEM_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
  },

};

window.LostFound = app;
