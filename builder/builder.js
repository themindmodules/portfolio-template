/* Form builder: edits a profile object, shows a live preview, and exports profile.json. */
(function () {
  "use strict";

  var SECTIONS = [
    { title: "Basics", hint: "Required fields have a red star.", fields: [
      { k: "name", label: "Full name", req: true },
      { k: "headline", label: "Headline", req: true, hint: "One line, for example: Embedded systems student | STM32 and PCB design" },
      { k: "tagline", label: "Big line for the top (optional)", hint: "Shown large in Workbench, Paper and Glass. Put words to highlight between stars: I turn rough ideas into *boards that work*." },
      { k: "location", label: "City, country" },
      { k: "photo", label: "Photo file", hint: "Upload your photo to the images folder of your repo, then write its path, for example images/me.jpg" },
      { k: "about", label: "About you", type: "textarea", hint: "Three to five honest sentences. What you build and what you want to work on." },
      { k: "resume", label: "Resume PDF file", hint: "Optional. Upload to the files folder, then write files/resume.pdf" }
    ] },
    { title: "Links", obj: "links", hint: "Leave empty what you don't use. Don't put a phone number here, the site is public.", fields: [
      { k: "email", label: "Email", type: "email" },
      { k: "github", label: "GitHub", hint: "https://github.com/your-username" },
      { k: "linkedin", label: "LinkedIn", hint: "https://www.linkedin.com/in/your-name" },
      { k: "instagram", label: "Instagram" },
      { k: "youtube", label: "YouTube" },
      { k: "website", label: "Other website" }
    ] },
    { title: "Skills", list: "skills", item: "Skill group", hint: "Group your skills, for example Embedded, Hardware, Tools.", fields: [
      { k: "group", label: "Group name", req: true },
      { k: "items", label: "Skills", type: "csv", req: true, hint: "Separate with commas: STM32, ESP32, Embedded C" }
    ] },
    { title: "Projects", list: "projects", item: "Project", hint: "Only your real projects. A GitHub link or a photo makes it believable.", fields: [
      { k: "title", label: "Title", req: true },
      { k: "description", label: "What it does and what you did", type: "textarea", req: true },
      { k: "image", label: "Image file", hint: "images/project1.jpg, or leave empty" },
      { k: "tags", label: "Tags", type: "csv", hint: "STM32, KiCad, C" },
      { k: "role", label: "Your role", hint: "Solo project, or Team of 3, I did the PCB" },
      { k: "link", label: "Code link", hint: "https://github.com/..." },
      { k: "demo", label: "Demo or video link" }
    ] },
    { title: "Experience", list: "experience", item: "Experience", hint: "Internships, freelance work, club roles.", fields: [
      { k: "title", label: "Role", req: true },
      { k: "org", label: "Company or club" },
      { k: "period", label: "When", hint: "Jun 2026 - Aug 2026" },
      { k: "points", label: "What you did", type: "lines", hint: "One point per line" }
    ] },
    { title: "Education", list: "education", item: "Education", fields: [
      { k: "degree", label: "Degree or class", req: true },
      { k: "school", label: "College or school" },
      { k: "period", label: "Years", hint: "2023 - 2027" },
      { k: "detail", label: "Detail", hint: "Optional, for example CGPA or a main subject" }
    ] },
    { title: "Certifications", list: "certifications", item: "Certificate", fields: [
      { k: "name", label: "Name", req: true },
      { k: "issuer", label: "Issued by" },
      { k: "year", label: "Year" },
      { k: "link", label: "Link to verify", hint: "https://..." }
    ] }
  ];

  var BLANK = {
    name: "", headline: "", tagline: "", location: "", photo: "", about: "", resume: "",
    links: { email: "", github: "", linkedin: "", instagram: "", youtube: "", website: "" },
    skills: [], projects: [], experience: [], education: [], certifications: [],
    theme: { accent: "#c4572f", default: "dark", layout: "workbench" }, show_credit: true
  };
  var DRAFT_KEY = "pf-builder-draft";

  var form = document.getElementById("form");
  var preview = document.getElementById("preview");
  var statusEl = document.getElementById("status");
  var state = clone(BLANK);
  var timer = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function emptyItem(sec) {
    var o = {};
    sec.fields.forEach(function (f) { o[f.k] = f.type === "csv" || f.type === "lines" ? [] : ""; });
    return o;
  }

  function toText(v, type) {
    if (type === "csv") return Array.isArray(v) ? v.join(", ") : "";
    if (type === "lines") return Array.isArray(v) ? v.join("\n") : "";
    return v == null ? "" : String(v);
  }
  function fromText(t, type) {
    if (type === "csv") return t.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (type === "lines") return t.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    return t;
  }

  function fieldEl(f, value, onChange) {
    var wrap = document.createElement("div");
    wrap.className = "b-field";
    var id = "f" + Math.random().toString(36).slice(2, 9);
    var label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = f.label;
    if (f.req) { var s = document.createElement("span"); s.className = "req"; s.textContent = " *"; label.appendChild(s); }
    var input = f.type === "textarea" || f.type === "lines" ? document.createElement("textarea") : document.createElement("input");
    if (input.tagName === "INPUT") input.type = f.type === "email" ? "email" : "text";
    input.id = id;
    input.value = toText(value, f.type);
    input.addEventListener("input", function () { onChange(fromText(input.value, f.type)); });
    wrap.appendChild(label);
    wrap.appendChild(input);
    if (f.hint) { var h = document.createElement("small"); h.textContent = f.hint; wrap.appendChild(h); }
    return wrap;
  }

  function button(text, cls, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "b-btn b-small " + (cls || "");
    b.textContent = text;
    b.addEventListener("click", onClick);
    return b;
  }

  function renderForm() {
    form.innerHTML = "";
    form.appendChild(designSection());
    SECTIONS.forEach(function (sec) {
      var box = document.createElement("div");
      box.className = "b-section";
      var h = document.createElement("h3");
      h.textContent = sec.title;
      box.appendChild(h);
      if (sec.hint) { var p = document.createElement("p"); p.className = "b-hint"; p.textContent = sec.hint; box.appendChild(p); }

      if (sec.list) {
        if (!Array.isArray(state[sec.list])) state[sec.list] = [];
        state[sec.list].forEach(function (item, i) {
          var it = document.createElement("div");
          it.className = "b-item";
          var head = document.createElement("div");
          head.className = "b-item-head";
          var t = document.createElement("span");
          t.textContent = sec.item + " " + (i + 1);
          var ctr = document.createElement("div");
          if (i > 0) ctr.appendChild(button("Move up", "", function () { move(sec.list, i, -1); }));
          ctr.appendChild(button("Remove", "b-danger", function () { state[sec.list].splice(i, 1); changed(true); }));
          head.appendChild(t);
          head.appendChild(ctr);
          it.appendChild(head);
          sec.fields.forEach(function (f) {
            it.appendChild(fieldEl(f, item[f.k], function (v) { item[f.k] = v; changed(false); }));
          });
          box.appendChild(it);
        });
        box.appendChild(button("Add " + sec.item.toLowerCase(), "", function () { state[sec.list].push(emptyItem(sec)); changed(true); }));
      } else {
        var target = sec.obj ? (state[sec.obj] = state[sec.obj] || {}) : state;
        sec.fields.forEach(function (f) {
          box.appendChild(fieldEl(f, target[f.k], function (v) { target[f.k] = v; changed(false); }));
        });
      }
      form.appendChild(box);
    });
    form.appendChild(lookSection());
  }

  /* the design picker sits at the top: people pick a look first, then fill details */
  function designSection() {
    state.theme = state.theme || {};
    var layouts = window.validateProfile.LAYOUTS;
    var current = state.theme.layout || "classic";
    var box = document.createElement("div");
    box.className = "b-section";
    var h = document.createElement("h3");
    h.textContent = "Choose a design";
    var p = document.createElement("p");
    p.className = "b-hint";
    p.textContent = "Click one and the preview changes. Each design sets its own colour, you can change it in Look at the bottom. Your details stay the same.";
    box.appendChild(h);
    box.appendChild(p);
    var grid = document.createElement("div");
    grid.className = "b-designs";
    grid.setAttribute("role", "radiogroup");
    layouts.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "b-design" + (l.id === current ? " on" : "");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", l.id === current ? "true" : "false");
      var thumb = document.createElement("span");
      thumb.className = "b-thumb t-" + l.id;
      thumb.innerHTML = "<i></i><i></i><i></i>";
      var name = document.createElement("strong");
      name.textContent = l.name;
      var about = document.createElement("small");
      about.textContent = l.about;
      b.appendChild(thumb);
      b.appendChild(name);
      b.appendChild(about);
      b.addEventListener("click", function () {
        /* each design brings its own colour; the Look section below can still change it */
        state.theme.layout = l.id;
        if (l.accent) state.theme.accent = l.accent;
        changed(true);
      });
      grid.appendChild(b);
    });
    box.appendChild(grid);
    var link = document.createElement("a");
    link.className = "b-hint b-full";
    link.href = "../?layout=" + current;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "See the sample profile full screen in this design";
    box.appendChild(link);
    return box;
  }

  function lookSection() {
    state.theme = state.theme || {};
    var box = document.createElement("div");
    box.className = "b-section";
    box.innerHTML = "<h3>Look</h3>";

    var colour = document.createElement("div");
    colour.className = "b-field";
    colour.innerHTML = "<label>Accent colour</label>";
    var c = document.createElement("input");
    c.type = "color";
    c.value = /^#[0-9a-fA-F]{6}$/.test(state.theme.accent || "") ? state.theme.accent : "#0b7a4b";
    c.addEventListener("input", function () { state.theme.accent = c.value; changed(false); });
    colour.appendChild(c);
    box.appendChild(colour);

    var mode = document.createElement("div");
    mode.className = "b-field";
    mode.innerHTML = "<label>Default theme</label>";
    var sel = document.createElement("select");
    ["dark", "light"].forEach(function (m) { var o = document.createElement("option"); o.value = m; o.textContent = m; sel.appendChild(o); });
    sel.value = state.theme.default === "light" ? "light" : "dark";
    sel.addEventListener("change", function () { state.theme.default = sel.value; try { localStorage.removeItem("pf-theme"); } catch (e) {} changed(false); });
    mode.appendChild(sel);
    box.appendChild(mode);

    var credit = document.createElement("label");
    credit.className = "b-row";
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = state.show_credit !== false;
    cb.addEventListener("change", function () { state.show_credit = cb.checked; changed(false); });
    credit.appendChild(cb);
    credit.appendChild(document.createTextNode(" Show the small \"Template by @themindmodules\" line in the footer"));
    box.appendChild(credit);
    return box;
  }

  function move(list, i, d) {
    var a = state[list];
    var t = a[i]; a[i] = a[i + d]; a[i + d] = t;
    changed(true);
  }

  /* the exported file: trimmed text, no empty list items */
  function cleaned() {
    var out = clone(state);
    function trimAll(o) {
      Object.keys(o).forEach(function (k) {
        if (typeof o[k] === "string") o[k] = o[k].trim();
        else if (o[k] && typeof o[k] === "object") trimAll(o[k]);
      });
    }
    trimAll(out);

    /* people often type github.com/name, so add https:// when it is clearly a web address */
    function fixUrl(v) {
      if (!v || /^(https?:\/\/|mailto:)/i.test(v)) return v;
      return /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(v) ? "https://" + v : v;
    }
    Object.keys(out.links || {}).forEach(function (k) { if (k !== "email") out.links[k] = fixUrl(out.links[k]); });
    (out.projects || []).forEach(function (p) { p.link = fixUrl(p.link); p.demo = fixUrl(p.demo); });
    (out.certifications || []).forEach(function (c) { c.link = fixUrl(c.link); });

    SECTIONS.forEach(function (sec) {
      if (!sec.list) return;
      out[sec.list] = (out[sec.list] || []).filter(function (item) {
        return Object.keys(item).some(function (k) { var v = item[k]; return Array.isArray(v) ? v.length : String(v || "").length; });
      });
    });
    return out;
  }

  /* in the preview, files in the repo sit one folder up */
  function forPreview(p) {
    var x = clone(p);
    function fix(v) { return v && !/^https?:\/\//i.test(v) ? "../" + v : v; }
    x.photo = fix(x.photo);
    x.resume = fix(x.resume);
    (x.projects || []).forEach(function (pr) { pr.image = fix(pr.image); });
    return x;
  }

  function changed(rebuildForm) {
    if (rebuildForm) renderForm();
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  }

  function update() {
    var data = cleaned();
    var problems = window.validateProfile(data);
    statusEl.className = "b-status " + (problems.length ? "bad" : "ok");
    if (problems.length) {
      statusEl.innerHTML = "<strong>Fix before you download:</strong>";
      var ul = document.createElement("ul");
      problems.forEach(function (p) { var li = document.createElement("li"); li.textContent = p; ul.appendChild(li); });
      statusEl.appendChild(ul);
    } else statusEl.textContent = "Looks good. Download profile.json and upload it to your repo.";
    if (data.name || data.headline) window.renderPortfolio(forPreview(data), preview, { motion: false });
    else preview.innerHTML = '<div class="wrap" style="padding:40px 20px;color:#9aa5ae">Start with your name and headline. The preview shows up here.</div>';
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) { /* storage blocked, the form still works */ }
  }

  function setState(obj) {
    state = Object.assign(clone(BLANK), obj || {});
    state.links = Object.assign(clone(BLANK.links), state.links || {});
    state.theme = Object.assign(clone(BLANK.theme), state.theme || {});
    renderForm();
    update();
  }

  /* toolbar */
  document.getElementById("download").addEventListener("click", function () {
    var data = cleaned();
    var problems = window.validateProfile(data);
    if (problems.length && !window.confirm("There are still " + problems.length + " problem(s). Download anyway?")) return;
    var blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "profile.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });

  document.getElementById("copy").addEventListener("click", function () {
    var text = JSON.stringify(cleaned(), null, 2);
    var done = function () { statusEl.className = "b-status ok"; statusEl.textContent = "Copied. Paste it into profile.json on GitHub."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      var t = document.createElement("textarea");
      t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
      t.remove();
    }
  });

  document.getElementById("load-file").addEventListener("change", function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try { setState(JSON.parse(r.result)); }
      catch (e) { statusEl.className = "b-status bad"; statusEl.textContent = "That file is not valid JSON: " + e.message; }
    };
    r.readAsText(f);
    ev.target.value = "";
  });

  document.getElementById("reset").addEventListener("click", function () {
    if (window.confirm("Clear the whole form and start from an empty profile?")) setState(clone(BLANK));
  });

  /* start: saved draft, else the sample profile, else empty */
  var draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) { draft = null; }
  if (draft) setState(draft);
  else fetch("../profile.json", { cache: "no-store" }).then(function (r) { return r.json(); })
    .then(setState, function () { setState(clone(BLANK)); });
})();
