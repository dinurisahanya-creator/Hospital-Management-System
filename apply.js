const fs = require("fs");
const path = require("path");

function resolveTarget(relPath) {
  if (fs.existsSync(relPath)) return relPath;
  if (relPath.startsWith("frontend/")) {
    const nested = path.join("frontend", relPath);
    if (fs.existsSync(nested)) return nested;
  }
  return null;
}

const text = fs.readFileSync("portal-files.txt", "utf8").replace(/\r\n/g, "\n");
let made = 0, patched = 0, skipped = 0, failed = 0;

for (const block of text.split(/^=== /m).slice(1)) {
  const nl = block.indexOf("\n");
  let file = block.slice(0, nl).trim();
  const body = block.slice(nl + 1);

  if (file.startsWith("NEW ")) {
    file = file.slice(4).trim();
    const target = file.startsWith("frontend/") && fs.existsSync("frontend/frontend")
      ? path.join("frontend", file)
      : file;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, body.replace(/\n+$/, "\n"));
    console.log("created   " + target);
    made++;
    continue;
  }

  const target = resolveTarget(file);
  if (!target) {
    console.log("MISSING FILE  " + file);
    failed++;
    continue;
  }

  const raw = fs.readFileSync(target, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  let src = raw.replace(/\r\n/g, "\n");

  if (body.startsWith("--- APPEND\n")) {
    const add = body.slice("--- APPEND\n".length).replace(/\n+$/, "\n");
    if (src.includes(add.trim())) { skipped++; continue; }
    src = src.replace(/\n*$/, "\n") + add;
    patched++;
  } else {
    for (const part of body.split(/^--- FIND\n/m).slice(1)) {
      const [find, rest] = part.split(/^--- REPLACE\n/m);
      const f = find.replace(/\n$/, "");
      const r = rest.replace(/\n+$/, "");
      if (src.includes(r)) { skipped++; continue; }
      if (!src.includes(f)) {
        console.log("NOT FOUND in " + target + ":\n  " + f.split("\n")[0]);
        failed++;
        continue;
      }
      src = src.replace(f, () => r);
      patched++;
    }
  }

  fs.writeFileSync(target, src.replace(/\n/g, eol));
  console.log("updated   " + target);
}

console.log(`\nDone: ${made} files created, ${patched} edits applied, ${skipped} already done, ${failed} problems.`);
