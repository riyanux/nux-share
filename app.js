"use strict";

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const downloadCount = document.querySelector("#download-count");
const downloadLinks = document.querySelectorAll("[data-download-link]");

if (location.protocol === "file:") {
  if (downloadCount) downloadCount.textContent = "Server needed";
} else if (downloadCount || downloadLinks.length > 0) {
  fetch("./api/downloads", { headers: { Accept: "application/json" } })
    .then((response) => {
      if (!response.ok) throw new Error(`Count request failed: ${response.status}`);
      return response.json();
    })
    .then((data) => {
      if (!Number.isSafeInteger(data.count) || data.count < 0) {
        throw new Error("The download count response was invalid.");
      }
      if (downloadCount) {
        downloadCount.textContent = new Intl.NumberFormat().format(data.count);
      }
      downloadLinks.forEach((link) => {
        link.href = "./download";
      });
    })
    .catch(() => {
      if (downloadCount) {
        downloadCount.textContent = "Unavailable";
        downloadCount.setAttribute("aria-label", "Download count unavailable");
      }
    });
}
