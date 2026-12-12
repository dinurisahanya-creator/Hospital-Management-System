// Writes every file listed in ui-files.txt (replacing the old version). Run from the project root: node apply-ui.js
const fs = require("fs");
const path = require("path");
const text = fs.readFileSync("ui-files.txt", "utf8").replace(/\r\n/g, "\n");
let n = 0;
for (const block of text.split(/^=== /m).slice(1)) {
  const nl = block.indexOf("\n");
  const file = block.slice(0, nl).trim();
  const body = block.slice(nl + 1).replace(/\n+$/, "\n");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
  console.log("wrote " + file);
  n++;
}
console.log("\n" + n + " files written. Restart the frontend (npm run dev).");