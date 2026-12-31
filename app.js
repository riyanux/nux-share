"use strict";

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const downloadLinks = document.querySelectorAll("[data-download-link]");

async function useTrackedDownloadLinks() {
  try {
    const response = await fetch("./api/downloads", {
      headers: { Accept: "application/json" }
    });
    if (response.ok) {
      const data = await response.json();
      if (!Number.isSafeInteger(data.count) || data.count < 0) {
        throw new Error("The site download counter response was invalid.");
      }
      downloadLinks.forEach((link) => {
        link.href = "./download";
      });
    }
  } catch {
    // Static hosting links directly to the release asset.
  }
}

useTrackedDownloadLinks();
