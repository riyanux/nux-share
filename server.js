"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.PORT) || 3000;
const apkUrl = "https://github.com/riyanux/nux/releases/download/riya2.5/streamnux2.5.apk";
const countFile = process.env.DOWNLOAD_COUNT_FILE
  ? path.resolve(process.env.DOWNLOAD_COUNT_FILE)
  : path.join(__dirname, "downloads.json");
const pages = {
  "/": "index.html",
  "/index.html": "index.html",
  "/about": "about.html",
  "/about.html": "about.html",
  "/faq": "faq.html",
  "/faq.html": "faq.html",
  "/privacy": "privacy.html",
  "/privacy.html": "privacy.html",
  "/terms": "terms.html",
  "/terms.html": "terms.html",
  "/contact": "contact.html",
  "/contact.html": "contact.html",
  "/styles.css": "styles.css",
  "/app.js": "app.js",
  "/logo.png": "logo.png",
  "/Apps/Screenshot_20261223-095404 (1).jpg": path.join("Apps", "Screenshot_20261223-095404 (1).jpg"),
  "/Apps/Screenshot_20261229-172342.jpg": path.join("Apps", "Screenshot_20261229-172342.jpg"),
  "/Apps/Screenshot_20261229-172345.jpg": path.join("Apps", "Screenshot_20261229-172345.jpg"),
  "/Apps/Screenshot_20261229-172349.jpg": path.join("Apps", "Screenshot_20261229-172349.jpg"),
  "/Apps/Screenshot_20261229-172353.jpg": path.join("Apps", "Screenshot_20261229-172353.jpg"),
  "/Apps/Screenshot_20261229-172356.jpg": path.join("Apps", "Screenshot_20261229-172356.jpg"),
  "/Apps/Screenshot_20261229-172405.jpg": path.join("Apps", "Screenshot_20261229-172405.jpg"),
  "/Apps/Screenshot_20261229-172437.jpg": path.join("Apps", "Screenshot_20261229-172437.jpg")
};
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

function readCount() {
  try {
    const data = JSON.parse(fs.readFileSync(countFile, "utf8"));
    if (!Number.isSafeInteger(data.count) || data.count < 0) {
      throw new Error("The saved download count is invalid.");
    }
    return data.count;
  } catch (error) {
    if (error.code === "ENOENT") return 0;
    throw error;
  }
}

function saveCount(count) {
  const temporaryFile = `${countFile}.tmp`;
  fs.writeFileSync(temporaryFile, `${JSON.stringify({ count })}\n`, { encoding: "utf8" });
  fs.renameSync(temporaryFile, countFile);
}

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }

  if (pathname === "/api/downloads") {
    try {
      const body = JSON.stringify({ count: readCount() });
      response.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      });
      response.end(request.method === "HEAD" ? undefined : body);
    } catch (error) {
      console.error("Unable to read the download counter:", error);
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Counter unavailable");
    }
    return;
  }

  if (pathname === "/download") {
    if (request.method === "HEAD") {
      response.writeHead(405, { Allow: "GET" }).end("Method not allowed");
      return;
    }
    try {
      const count = readCount() + 1;
      if (!Number.isSafeInteger(count)) throw new Error("The download counter reached its maximum value.");
      saveCount(count);
      response.writeHead(302, { Location: apkUrl, "Cache-Control": "no-store" }).end();
    } catch (error) {
      console.error("Unable to update the download counter:", error);
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Download counter unavailable");
    }
    return;
  }

  const fileName = pages[pathname];
  if (!fileName) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    return;
  }

  const filePath = path.join(__dirname, fileName);
  fs.readFile(filePath, (error, contents) => {
    if (error) {
      console.error(`Unable to serve ${fileName}:`, error);
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Page unavailable");
      return;
    }
    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(fileName)],
      "X-Content-Type-Options": "nosniff"
    });
    response.end(request.method === "HEAD" ? undefined : contents);
  });
});

server.listen(port, () => {
  console.log(`Streamnux site listening on port ${port}`);
});
