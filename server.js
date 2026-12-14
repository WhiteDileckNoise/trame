const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { spawn } = require("child_process");

const rootDir = __dirname;
const mediaDir = path.join(rootDir, "media");
const thumbnailCacheDir = path.join(os.tmpdir(), "outil-presentation-cours-thumbnails");
const host = "127.0.0.1";
const port = Number(process.env.PORT || 4173);
const thumbnailJobs = new Map();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".pdf": "application/pdf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".otf": "font/otf",
};

function contentTypeForFile(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return mimeTypes[extension] || "application/octet-stream";
}

function send(response, statusCode, headers, body) {
  response.writeHead(statusCode, {
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store",
    ...headers,
  });
  response.end(body);
}

function normalizeRequestPath(requestUrl) {
  const url = new URL(requestUrl, `http://${host}:${port}`);
  let pathname = decodeURIComponent(url.pathname);

  if (pathname === "/") {
    pathname = "/index.html";
  }

  return pathname;
}

function resolveFilePath(pathname) {
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(rootDir, safePath);

  if (!filePath.startsWith(rootDir)) {
    return null;
  }

  return filePath;
}

function normalizeUserFileSystemPath(value) {
  let normalized = String(value || "").trim();
  const firstCharacter = normalized[0];
  const lastCharacter = normalized[normalized.length - 1];

  if (
    normalized.length >= 2 &&
    ((firstCharacter === '"' && lastCharacter === '"') ||
      (firstCharacter === "'" && lastCharacter === "'"))
  ) {
    normalized = normalized.slice(1, -1);
  }

  let previousValue;
  do {
    previousValue = normalized;
    normalized = normalized.replace(/\\(.)/g, "$1");
  } while (normalized !== previousValue);

  return normalized;
}

async function resolveMediaDirectory(coursePath) {
  if (!coursePath) {
    return mediaDir;
  }

  const trimmed = normalizeUserFileSystemPath(coursePath);
  if (!trimmed) {
    return mediaDir;
  }

  const directStat = await fs.promises.stat(trimmed).catch(() => null);
  if (directStat?.isDirectory() && path.basename(trimmed).toLowerCase() === "media") {
    return trimmed;
  }

  const nestedMediaDir = path.join(trimmed, "media");
  const nestedStat = await fs.promises.stat(nestedMediaDir).catch(() => null);
  if (nestedStat?.isDirectory()) {
    return nestedMediaDir;
  }

  return mediaDir;
}

function mediaKindFromExtension(extension) {
  if ([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"].includes(extension)) {
    return "image";
  }

  if ([".mp4", ".webm", ".mov"].includes(extension)) {
    return "video";
  }

  if ([".mp3", ".wav", ".ogg"].includes(extension)) {
    return "audio";
  }

  if (extension === ".pdf") {
    return "pdf";
  }

  return "file";
}

async function listMediaFiles(directory, nestedPrefix = "") {
  let entries;
  try {
    entries = await fs.promises.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }

  const items = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) {
      continue;
    }

    const absolutePath = path.join(directory, entry.name);
    const relativePath = nestedPrefix ? `${nestedPrefix}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      const nestedItems = await listMediaFiles(absolutePath, relativePath);
      items.push(...nestedItems);
      continue;
    }

    const stats = await fs.promises.stat(absolutePath);
    const extension = path.extname(entry.name).toLowerCase();
    items.push({
      name: entry.name,
      path: `media/${relativePath}`.replace(/\\/g, "/"),
      absolutePath,
      type: mediaKindFromExtension(extension),
      extension,
      size: stats.size,
      mtimeMs: stats.mtimeMs,
      addedAt: Math.max(stats.birthtimeMs || 0, stats.ctimeMs || 0) || stats.mtimeMs,
    });
  }

  return items.sort((a, b) => a.path.localeCompare(b.path, "fr", { sensitivity: "base" }));
}

async function getVideoThumbnail(filePath, stats) {
  const cacheKey = crypto
    .createHash("sha1")
    .update(`${filePath}:${stats.size}:${stats.mtimeMs}`)
    .digest("hex");
  const thumbnailPath = path.join(thumbnailCacheDir, `${cacheKey}.jpg`);

  const existing = await fs.promises.stat(thumbnailPath).catch(() => null);
  if (existing?.isFile()) {
    return thumbnailPath;
  }

  if (thumbnailJobs.has(cacheKey)) {
    return thumbnailJobs.get(cacheKey);
  }

  const job = fs.promises
    .mkdir(thumbnailCacheDir, { recursive: true })
    .then(
      () =>
        new Promise((resolve, reject) => {
          const ffmpeg = spawn("ffmpeg", [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-ss",
            "0.25",
            "-i",
            filePath,
            "-frames:v",
            "1",
            "-vf",
            "scale=480:-2",
            "-q:v",
            "4",
            thumbnailPath,
          ]);
          const timeout = setTimeout(() => ffmpeg.kill("SIGKILL"), 20000);

          ffmpeg.once("error", reject);
          ffmpeg.once("close", (code) => {
            clearTimeout(timeout);
            if (code === 0) {
              resolve(thumbnailPath);
              return;
            }
            reject(new Error("thumbnail-generation-failed"));
          });
        }),
    )
    .finally(() => thumbnailJobs.delete(cacheKey));

  thumbnailJobs.set(cacheKey, job);
  return job;
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url || "/", `http://${host}:${port}`);
  const pathname = normalizeRequestPath(request.url || "/");

  if (pathname === "/api/media") {
    resolveMediaDirectory(requestUrl.searchParams.get("coursePath"))
      .then((directory) => listMediaFiles(directory).then((items) => ({ directory, items })))
      .then(({ directory, items }) => {
        const payload = {
          source: directory,
          items: items.map((item) => ({
            name: item.name,
            path: item.path,
            type: item.type,
            extension: item.extension,
            size: item.size,
            addedAt: item.addedAt,
            modifiedAt: item.mtimeMs,
            webPath: `/api/media-file?file=${encodeURIComponent(item.absolutePath)}&kind=${encodeURIComponent(item.type)}`,
            thumbnailPath:
              item.type === "video"
                ? `/api/media-thumbnail?file=${encodeURIComponent(item.absolutePath)}&mtime=${encodeURIComponent(item.mtimeMs)}`
                : undefined,
          })),
        };
        send(response, 200, { "Content-Type": "application/json; charset=utf-8" }, JSON.stringify(payload));
      })
      .catch(() => {
        send(
          response,
          500,
          { "Content-Type": "application/json; charset=utf-8" },
          JSON.stringify({ source: "", items: [] }),
        );
      });
    return;
  }

  if (pathname === "/api/media-file") {
    const filePath = requestUrl.searchParams.get("file");
    if (!filePath) {
      send(response, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Missing file");
      return;
    }

    fs.stat(filePath, (statError, stats) => {
      if (statError || !stats.isFile()) {
        send(response, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found");
        return;
      }

      const range = request.headers.range;
      const commonHeaders = {
        "Content-Type": contentTypeForFile(filePath),
        "Accept-Ranges": "bytes",
        "Cache-Control": "no-store",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      };

      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        const requestedStart = match?.[1] ? Number(match[1]) : 0;
        const requestedEnd = match?.[2] ? Number(match[2]) : stats.size - 1;
        const start = Math.max(0, requestedStart);
        const end = Math.min(stats.size - 1, requestedEnd);

        if (!match || !Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stats.size) {
          response.writeHead(416, {
            ...commonHeaders,
            "Content-Range": `bytes */${stats.size}`,
          });
          response.end();
          return;
        }

        response.writeHead(206, {
          ...commonHeaders,
          "Content-Range": `bytes ${start}-${end}/${stats.size}`,
          "Content-Length": end - start + 1,
        });
        fs.createReadStream(filePath, { start, end }).pipe(response);
        return;
      }

      response.writeHead(200, {
        ...commonHeaders,
        "Content-Length": stats.size,
      });
      fs.createReadStream(filePath).pipe(response);
    });
    return;
  }

  if (pathname === "/api/media-thumbnail") {
    const filePath = requestUrl.searchParams.get("file");
    if (!filePath) {
      send(response, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Missing file");
      return;
    }

    fs.promises
      .stat(filePath)
      .then((stats) => {
        if (!stats.isFile()) {
          throw new Error("not-a-file");
        }
        return getVideoThumbnail(filePath, stats);
      })
      .then((thumbnailPath) => fs.promises.readFile(thumbnailPath))
      .then((content) => {
        send(
          response,
          200,
          {
            "Content-Type": "image/jpeg",
            "Cache-Control": "public, max-age=86400, immutable",
          },
          content,
        );
      })
      .catch(() => {
        send(response, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Thumbnail unavailable");
      });
    return;
  }

  const filePath = resolveFilePath(pathname);

  if (!filePath) {
    send(response, 403, { "Content-Type": "text/plain; charset=utf-8" }, "Forbidden");
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError) {
      send(response, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found");
      return;
    }

    const targetPath = stats.isDirectory() ? path.join(filePath, "index.html") : filePath;

    fs.readFile(targetPath, (readError, content) => {
      if (readError) {
        send(response, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found");
        return;
      }

      send(response, 200, { "Content-Type": contentTypeForFile(targetPath) }, content);
    });
  });
});

server.on("error", (error) => {
  if (error?.code === "EADDRINUSE") {
    console.error(`Le port ${port} est deja utilise. Ferme l autre instance de l outil puis relance.`);
  } else if (error?.code === "EACCES" || error?.code === "EPERM") {
    console.error(`macOS refuse l ouverture du serveur sur ${host}:${port}. Verifie les autorisations reseau.`);
  } else {
    console.error("Impossible de demarrer le serveur:", error?.message || error);
  }
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Presentation server running at http://${host}:${port}`);
  console.log(`Open editor: http://${host}:${port}/index.html`);
  console.log(`Open presentation: http://${host}:${port}/presentation.html`);
});
