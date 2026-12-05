const path = require("path");
const fs = require("fs");
const http = require("http");
const { DatabaseSync } = require("node:sqlite");

const port = Number(process.env.PORT) || 3000;
const root = path.resolve(__dirname);
const database = new DatabaseSync(path.join(root, "messages.db"));

database.exec(`
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const insertMessage = database.prepare(`
  INSERT INTO contact_messages (name, email, topic, message)
  VALUES (?, ?, ?, ?)
`);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

const server = http.createServer((request, response) => {
  if (request.method === "POST" && request.url === "/api/contact") {
    let rawBody = "";
    request.setEncoding("utf8");

    request.on("data", (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 25 * 1024) request.destroy();
    });

    request.on("end", () => {
      try {
        const body = JSON.parse(rawBody);
        const name = String(body.name ?? "").trim();
        const email = String(body.email ?? "").trim();
        const topic = String(body.topic ?? "").trim();
        const message = String(body.message ?? "").trim();

        if (!name || !email || !message) {
          sendJson(response, 400, { ok: false, error: "Please complete every required field." });
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          sendJson(response, 400, { ok: false, error: "Please enter a valid email address." });
          return;
        }
        if (name.length > 100 || email.length > 254 || topic.length > 150 || message.length > 5000) {
          sendJson(response, 400, { ok: false, error: "One of the fields is too long." });
          return;
        }

        const result = insertMessage.run(name, email, topic, message);
        sendJson(response, 201, { ok: true, id: Number(result.lastInsertRowid) });
      } catch {
        sendJson(response, 400, { ok: false, error: "Unable to read the message." });
      }
    });
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    sendJson(response, 405, { ok: false, error: "Method not allowed." });
    return;
  }

  const pathname = decodeURIComponent(
    new URL(request.url, `http://${request.headers.host}`).pathname,
  );
  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const filePath = path.resolve(root, relativePath);

  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500);
      response.end(error.code === "ENOENT" ? "Not found" : "Server error");
      return;
    }
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(request.method === "HEAD" ? undefined : data);
  });
});

server.listen(port, () => {
  console.log(`Portfolio is running at http://localhost:${port}`);
});
