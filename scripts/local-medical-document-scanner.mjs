import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { createConnection } from "node:net";

const token = process.env.MEDICAL_DOCUMENT_SCANNER_TOKEN;
const maxBytes = 4 * 1024 * 1024;
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
if (!token || Buffer.byteLength(token) < 32) {
  throw new Error("Set MEDICAL_DOCUMENT_SCANNER_TOKEN to a random token of at least 32 bytes.");
}
const expectedAuthorization = Buffer.from(`Bearer ${token}`);

function scan(bytes) {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host: "127.0.0.1", port: 3310 });
    const timeout = setTimeout(() => socket.destroy(new Error("Scan timed out")), 8000);
    let reply = "";
    socket.once("connect", () => {
      const length = Buffer.alloc(4);
      length.writeUInt32BE(bytes.length);
      socket.write("zINSTREAM\0");
      socket.write(length);
      socket.write(bytes);
      socket.write(Buffer.alloc(4));
    });
    socket.on("data", chunk => {
      reply += chunk.toString("utf8");
      if (reply.length > 4096) return socket.destroy(new Error("Invalid scan response"));
      if (!reply.endsWith("\0")) return;
      const verdict = reply === "stream: OK\0" ? "clean" : /^stream: .+ FOUND\0$/s.test(reply) ? "infected" : null;
      if (verdict) {
        resolve(verdict);
        socket.destroy();
      } else {
        socket.destroy(new Error("Scan failed"));
      }
    });
    socket.once("error", reject);
    socket.once("close", () => {
      clearTimeout(timeout);
      reject(new Error("Scan ended without a verdict"));
    });
  });
}

function reply(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

const server = createServer({ requestTimeout: 10000, headersTimeout: 5000 }, async (request, response) => {
  if (request.method !== "POST" || request.url !== "/scan") return reply(response, 404, {});
  const actualAuthorization = Buffer.from(request.headers.authorization ?? "");
  if (actualAuthorization.length !== expectedAuthorization.length || !timingSafeEqual(actualAuthorization, expectedAuthorization)) {
    return reply(response, 401, {});
  }
  if (!allowedTypes.has(request.headers["content-type"])) return reply(response, 415, {});
  if (Number(request.headers["content-length"]) > maxBytes) return reply(response, 413, {});
  try {
    const chunks = [];
    let size = 0;
    const body = request.iterator({ destroyOnReturn: false });
    for await (const chunk of body) {
      size += chunk.length;
      if (size > maxBytes) {
        response.setHeader("Connection", "close");
        return reply(response, 413, {});
      }
      chunks.push(chunk);
    }
    if (!size) return reply(response, 400, {});
    const verdict = await scan(Buffer.concat(chunks, size));
    return reply(response, 200, { verdict });
  } catch {
    return reply(response, 503, {});
  }
});
server.maxConnections = 12;
server.listen(5188, "127.0.0.1", () => console.log("Local medical document scanner is listening on 127.0.0.1:5188."));
