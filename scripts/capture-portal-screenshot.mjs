import { writeFile } from "node:fs/promises";

const [wsUrl, pageUrl, role, outputPath, widthValue = "1440", heightValue = "1000"] = process.argv.slice(2);
if (!wsUrl || !pageUrl || !role || !outputPath) throw new Error("wsUrl, pageUrl, role and outputPath are required");

const socket = new WebSocket(wsUrl);
const pending = new Map();
let nextId = 1;

socket.addEventListener("message", (event) => {
  const message = JSON.parse(String(event.data));
  if (!message.id) return;
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});

await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

function call(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

const url = new URL(pageUrl);
await call("Network.enable");
await call("Network.setCookie", {
  name: "nest_portal_demo_role",
  value: role,
  domain: url.hostname,
  path: "/",
  httpOnly: true,
  sameSite: "Strict",
});
await call("Emulation.setDeviceMetricsOverride", {
  width: Number(widthValue),
  height: Number(heightValue),
  deviceScaleFactor: 1,
  mobile: Number(widthValue) < 700,
});
await call("Page.enable");
await call("Page.navigate", { url: pageUrl });
await new Promise((resolve) => setTimeout(resolve, 1500));
const { data } = await call("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
await writeFile(outputPath, Buffer.from(data, "base64"));
socket.close();
