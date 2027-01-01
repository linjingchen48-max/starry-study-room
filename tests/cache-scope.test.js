const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

test("activation preserves other applications' caches on the same origin", async () => {
  const handlers = {}, removed = [];
  const sw = fs.readFileSync(path.join(__dirname, "../sw.js"), "utf8");
  const current = sw.match(/const CACHE_NAME = "([^"]+)"/)[1];
  const keys = ["starry-study-room-v11", "starry-study-room-v2.0.0-12345678",
                current, "other-site", "starry-study-room-vendor"];
  const context = {
    self: { addEventListener: (type, fn) => { handlers[type] = fn; },
            clients: { claim() {} } },
    caches: { keys: async () => keys, delete: async key => removed.push(key) }
  };
  vm.runInNewContext(sw, context);
  let ready;
  handlers.activate({ waitUntil(promise) { ready = promise; } });
  await ready;
  assert.deepEqual(removed, keys.slice(0, 2));
});
