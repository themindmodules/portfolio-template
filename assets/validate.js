/* Checks a profile object and returns a list of problems in plain words.
   Works in the browser (window.validateProfile) and in Node (require). */
(function (root) {
  "use strict";

  var SAFE_URL = /^(https?:\/\/|mailto:)/i;
  var SAFE_PATH = /^[a-zA-Z0-9_\-./]+$/;

  function isStr(v) { return typeof v === "string"; }
  function isArr(v) { return Array.isArray(v); }

  function checkUrl(v, where, out) {
    if (!v) return;
    if (!isStr(v)) { out.push(where + " must be text"); return; }
    if (!SAFE_URL.test(v)) out.push(where + " must start with https://");
  }

  function checkFile(v, where, out) {
    if (!v) return;
    if (!isStr(v)) { out.push(where + " must be text"); return; }
    if (/^https?:\/\//i.test(v)) return;
    if (!SAFE_PATH.test(v) || v.indexOf("..") !== -1) {
      out.push(where + " should be a file in your repo, like images/photo.jpg (no spaces)");
    }
  }

  function list(p, key, out) {
    if (p[key] === undefined) return [];
    if (!isArr(p[key])) { out.push('"' + key + '" must be a list [ ... ]'); return []; }
    return p[key];
  }

  function need(obj, key, where, out) {
    if (!obj || !isStr(obj[key]) || !obj[key].trim()) out.push(where + ': "' + key + '" is required');
  }

  function validateProfile(p) {
    var out = [];
    if (!p || typeof p !== "object" || isArr(p)) return ["The file must contain one { ... } object"];

    need(p, "name", "profile", out);
    need(p, "headline", "profile", out);
    ["location", "about", "tagline"].forEach(function (k) {
      if (p[k] !== undefined && !isStr(p[k])) out.push('"' + k + '" must be text');
    });
    checkFile(p.photo, '"photo"', out);
    checkFile(p.resume, '"resume"', out);

    if (p.links !== undefined) {
      if (!p.links || typeof p.links !== "object" || isArr(p.links)) out.push('"links" must be an object { ... }');
      else {
        Object.keys(p.links).forEach(function (k) {
          var v = p.links[k];
          if (!v) return;
          if (k === "email") {
            if (!isStr(v) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) out.push('"links.email" does not look like an email address');
          } else checkUrl(v, '"links.' + k + '"', out);
        });
      }
    }

    list(p, "skills", out).forEach(function (g, i) {
      var w = "skills #" + (i + 1);
      need(g, "group", w, out);
      if (!g || !isArr(g.items) || !g.items.length) out.push(w + ': "items" needs at least one skill');
    });

    list(p, "projects", out).forEach(function (pr, i) {
      var w = "projects #" + (i + 1);
      need(pr, "title", w, out);
      need(pr, "description", w, out);
      if (!pr) return;
      if (pr.tags !== undefined && !isArr(pr.tags)) out.push(w + ': "tags" must be a list');
      checkFile(pr.image, w + ' "image"', out);
      checkUrl(pr.link, w + ' "link"', out);
      checkUrl(pr.demo, w + ' "demo"', out);
    });

    list(p, "experience", out).forEach(function (x, i) {
      var w = "experience #" + (i + 1);
      need(x, "title", w, out);
      if (x && x.points !== undefined && !isArr(x.points)) out.push(w + ': "points" must be a list');
    });

    list(p, "education", out).forEach(function (x, i) { need(x, "degree", "education #" + (i + 1), out); });

    list(p, "certifications", out).forEach(function (x, i) {
      var w = "certifications #" + (i + 1);
      need(x, "name", w, out);
      if (x) checkUrl(x.link, w + ' "link"', out);
    });

    if (p.theme !== undefined && p.theme !== null) {
      if (p.theme.accent && !/^#[0-9a-fA-F]{6}$/.test(p.theme.accent)) out.push('"theme.accent" must be a colour like #0b7a4b');
      if (p.theme.default && ["dark", "light"].indexOf(p.theme.default) === -1) out.push('"theme.default" must be "dark" or "light"');
      if (p.theme.layout && LAYOUTS.map(function (l) { return l.id; }).indexOf(p.theme.layout) === -1) {
        out.push('"theme.layout" must be one of: ' + LAYOUTS.map(function (l) { return l.id; }).join(", "));
      }
    }
    return out;
  }

  /* the page designs a profile can pick with theme.layout */
  var LAYOUTS = [
    { id: "workbench", name: "Workbench", accent: "#c4572f", about: "Warm dark page, moving PCB traces, big serif lines and your best board up top." },
    { id: "paper", name: "Paper", accent: "#3f5a46", about: "Magazine style. Huge name, numbered sections and projects, calm colours." },
    { id: "scope", name: "Scope", accent: "#f5c518", about: "Oscilloscope screen with a live waveform and glowing cards." },
    { id: "glass", name: "Glass", accent: "#7c5cff", about: "Soft colour glow behind frosted glass cards. Modern and clean." },
    { id: "classic", name: "Classic", accent: "#0b7a4b", about: "Round photo, cards for everything. Safe for any profile." },
    { id: "sidebar", name: "Sidebar", accent: "#2563eb", about: "Your photo and links stay on the left while the work scrolls on the right." },
    { id: "minimal", name: "Minimal", accent: "#0b7a4b", about: "No boxes, lots of white space, serif headings. Reads like a clean resume." },
    { id: "terminal", name: "Terminal", accent: "#2ea043", about: "Monospace, command prompt headings. For firmware and Linux people." },
    { id: "blueprint", name: "Blueprint", accent: "#4cc2ff", about: "Engineering drawing grid with a title block. For PCB and hardware people." },
    { id: "bold", name: "Bold", accent: "#6d28d9", about: "Big coloured header and large type. Stands out when shared on social media." }
  ];
  validateProfile.LAYOUTS = LAYOUTS;

  if (typeof module !== "undefined" && module.exports) module.exports = validateProfile;
  else root.validateProfile = validateProfile;
})(this);
