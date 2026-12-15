const EMAIL = "Satyamjha8424@gmail.com";
const toast = document.getElementById("toast");
let timer = null;

function showToast(text) {
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

document.getElementById("copy-email")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    showToast(`Copied ${EMAIL}`);
  } catch {
    showToast(EMAIL);
  }
});
