"use strict";

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const downloadCount = document.querySelector("#download-count");
const downloadCountLabel = document.querySelector("#download-count-label");
const downloadLinks = document.querySelectorAll("[data-download-link]");

async function getReleaseDownloadCount() {
  const response = await fetch(
    "https://api.github.com/repos/riyanux/nux/releases/tags/riya2.5",
    { headers: { Accept: "application/vnd.github+json" } }
  );
  if (!response.ok) {
    throw new Error(`GitHub release count request failed: ${response.status}`);
  }

  const release = await response.json();
  const apk = release.assets.find((asset) => asset.name === "streamnux2.5.apk");
  if (!apk || !Number.isSafeInteger(apk.download_count) || apk.download_count < 0) {
    throw new Error("GitHub did not return a valid APK download count.");
  }
  return apk.download_count;
}

async function showDownloadCount() {
  if (!downloadCount) return;

  try {
    const response = await fetch("./api/downloads", {
      headers: { Accept: "application/json" }
    });
    if (response.ok) {
      const data = await response.json();
      if (!Number.isSafeInteger(data.count) || data.count < 0) {
        throw new Error("The site download counter response was invalid.");
      }
      downloadCount.textContent = new Intl.NumberFormat().format(data.count);
      if (downloadCountLabel) downloadCountLabel.textContent = "download requests";
      downloadLinks.forEach((link) => {
        link.href = "./download";
      });
      return;
    }
  } catch {
    // Static hosting has no site counter; use GitHub's release asset count instead.
  }

  try {
    const count = await getReleaseDownloadCount();
    downloadCount.textContent = new Intl.NumberFormat().format(count);
    if (downloadCountLabel) downloadCountLabel.textContent = "APK downloads on GitHub";
  } catch (error) {
    console.error(error);
    downloadCount.textContent = "Unavailable";
    downloadCount.setAttribute("aria-label", "APK download count unavailable");
  }
}

showDownloadCount();
