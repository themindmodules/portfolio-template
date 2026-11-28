/* Runs on GitHub after every change to profile.json. Fails with a clear message if something is wrong.
   You can also run it on your PC: node scripts/check-profile.js */
"use strict";
const fs = require("fs");
const path = require("path");
const validateProfile = require("../assets/validate.js");

const root = path.join(__dirname, "..");
const file = path.join(root, "profile.json");
let data;
try {
  data = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (e) {
  console.error("profile.json is not valid JSON: " + e.message);
  console.error("Look for a missing comma or quote near that position, or make the file again with the form builder.");
  process.exit(1);
}

const problems = validateProfile(data);

/* files you point to must exist in the repo */
const files = [["photo", data.photo], ["resume", data.resume]];
(data.projects || []).forEach((p, i) => files.push(["projects #" + (i + 1) + " image", p && p.image]));
files.forEach(([where, f]) => {
  if (!f || /^https?:\/\//i.test(f)) return;
  if (!fs.existsSync(path.join(root, f))) problems.push(where + ': file "' + f + '" is not in the repo. Upload it or fix the path (capital letters matter).');
});

if (problems.length) {
  console.error("profile.json needs a few fixes:");
  problems.forEach((p) => console.error(" - " + p));
  process.exit(1);
}
console.log("profile.json looks good.");
