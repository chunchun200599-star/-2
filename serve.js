const http = require("http");
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const port = Number(process.env.PORT || 5173);

const defaultRoutes = {
  "/": "index.html",
};

function send(res, code, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(code, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function mime(p) {
  if (p.endsWith(".html")) return "text/html; charset=utf-8";
  if (p.endsWith(".css")) return "text/css; charset=utf-8";
  if (p.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (p.endsWith(".gif")) return "image/gif";
  if (p.endsWith(".png")) return "image/png";
  if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
  if (p.endsWith(".svg")) return "image/svg+xml; charset=utf-8";
  return "application/octet-stream";
}

http
  .createServer((req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      let p = decodeURIComponent(url.pathname);
      p = defaultRoutes[p] || p.slice(1);
      if (!p) p = "index.html";

      const fp = path.join(root, p);
      if (!fp.startsWith(root)) return send(res, 403, "Forbidden");

      fs.readFile(fp, (err, data) => {
        if (err) return send(res, 404, "Not Found");
        return send(res, 200, data, mime(fp));
      });
    } catch {
      return send(res, 500, "Server error");
    }
  })
  .listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Static server running at http://localhost:${port}`);
  });

