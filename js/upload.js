const { addItem, fileName, saveImage, setMessage } = window.LostFound;

const USER_SESSION_KEY = "lost-found-user";

function requireReporterLogin() {
  if (sessionStorage.getItem(USER_SESSION_KEY)) return true;
  const currentPage = window.location.pathname.split("/").pop();
  window.location.href = `student-login.html?next=${encodeURIComponent(currentPage)}`;
  return false;
}

document.addEventListener("DOMContentLoaded", () => {
  if (!requireReporterLogin()) return;

  const form = document.getElementById("itemForm");
  if (!form) return;

  form.querySelectorAll('input[name="contact"]').forEach((input) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 10);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage("formMessage", "Saving item details...", "info");

    try {
      const formData = new FormData(form);
      const contact = formData.get("contact")?.trim() || "";
      if (!/^\d{10}$/.test(contact)) {
        setMessage("formMessage", "Contact number must contain exactly 10 digits.", "danger");
        return;
      }

      const imageFile = formData.get("image");
      const idProofFile = formData.get("id_proof");
      const imageUrl = await saveImage(imageFile);

      const savedItem = addItem({
        type: form.dataset.type,
        item_name: formData.get("item_name")?.trim(),
        description: formData.get("description")?.trim(),
        place: formData.get("place")?.trim(),
        image_url: imageUrl,
        image_name: fileName(imageFile),
        id_proof_name: fileName(idProofFile),
        uploader_name: formData.get("uploader_name")?.trim(),
        contact,
        roll_number: formData.get("roll_number")?.trim(),
        class: formData.get("class")?.trim()
      });

      form.reset();
      const label = savedItem.type === "lost" ? "Lost item updated" : "Found item updated";
      setMessage(
        "formMessage",
        `${label} successfully. It will now show on the View Items page.`,
        "success"
      );
    } catch (error) {
      const isQuotaError = error.name === "QuotaExceededError" || error.message?.includes("quota");
      setMessage(
        "formMessage",
        isQuotaError
          ? "Browser storage is full. Refresh once and try again; old oversized saved images were cleared."
          : error.message || "Item was not updated. Please try again.",
        "danger"
      );
    }
  });
});
