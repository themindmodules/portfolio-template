/* Renders a portfolio from profile.json. Used by index.html and by the builder preview. */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) {
    u = String(u || "").trim();
    if (/^(https?:\/\/|mailto:)/i.test(u)) return u;
    if (/^[a-zA-Z0-9_\-./]+$/.test(u) && u.indexOf("..") === -1) return u;
    return "";
  }
  function initials(name) {
    return String(name || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
  }
  function arr(v) { return Array.isArray(v) ? v : []; }

  var LINK_LABELS = { github: "GitHub", linkedin: "LinkedIn", instagram: "Instagram", website: "Website", youtube: "YouTube", email: "Email" };

  function renderPortfolio(p, root) {
    var links = p.links || {};
    var theme = p.theme || {};
    root.style.setProperty("--accent", /^#[0-9a-fA-F]{6}$/.test(theme.accent || "") ? theme.accent : "#0b7a4b");
    var ids = ((window.validateProfile && window.validateProfile.LAYOUTS) || []).map(function (l) { return l.id; });
    root.setAttribute("data-layout", ids.indexOf(theme.layout) !== -1 ? theme.layout : "classic");

    var h = [];
    var nav = [];
    if (p.about) nav.push('<a href="#about">About</a>');
    if (arr(p.skills).length) nav.push('<a href="#skills">Skills</a>');
    if (arr(p.projects).length) nav.push('<a href="#projects">Projects</a>');
    if (arr(p.experience).length) nav.push('<a href="#experience">Experience</a>');
    if (arr(p.education).length) nav.push('<a href="#education">Education</a>');

    h.push('<div class="bar"><div class="wrap"><span class="brand">' + esc(p.name) + '</span><nav>' + nav.join("") +
      '</nav><button class="theme-btn" type="button" data-theme-toggle>Theme</button></div></div>');

    var photo = safeUrl(p.photo);
    var avatar = photo
      ? '<img class="avatar" src="' + esc(photo) + '" alt="' + esc(p.name) + '" data-initials="' + esc(initials(p.name)) + '">'
      : '<div class="avatar">' + esc(initials(p.name)) + "</div>";

    var btns = [];
    if (p.resume && safeUrl(p.resume)) btns.push('<a class="btn primary" href="' + esc(safeUrl(p.resume)) + '" target="_blank" rel="noopener">Resume</a>');
    Object.keys(LINK_LABELS).forEach(function (k) {
      var v = links[k];
      if (!v) return;
      var url = k === "email" ? "mailto:" + v : safeUrl(v);
      if (url) btns.push('<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">' + LINK_LABELS[k] + "</a>");
    });

    h.push('<div class="wrap"><div class="hero">' + avatar + "<div><h1>" + esc(p.name) + '</h1><p class="headline">' + esc(p.headline) +
      "</p>" + (p.location ? '<div class="loc">' + esc(p.location) + "</div>" : "") + '<div class="links">' + btns.join("") + "</div></div></div>");

    if (p.about) h.push('<section id="about"><h2>About</h2><p class="about">' + esc(p.about) + "</p></section>");

    if (arr(p.skills).length) {
      h.push('<section id="skills"><h2>Skills</h2><div class="skills">' + arr(p.skills).map(function (g) {
        return '<div class="skill-group"><h3>' + esc(g.group) + '</h3><div class="chips">' +
          arr(g.items).map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("") + "</div></div>";
      }).join("") + "</div></section>");
    }

    if (arr(p.projects).length) {
      h.push('<section id="projects"><h2>Projects</h2><div class="projects">' + arr(p.projects).map(function (pr) {
        var img = safeUrl(pr.image);
        var act = [];
        if (safeUrl(pr.link)) act.push('<a class="btn" href="' + esc(safeUrl(pr.link)) + '" target="_blank" rel="noopener">Code</a>');
        if (safeUrl(pr.demo)) act.push('<a class="btn" href="' + esc(safeUrl(pr.demo)) + '" target="_blank" rel="noopener">Demo</a>');
        return '<article class="card">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(pr.title) + '" loading="lazy" data-hide-on-error>' : "") +
          '<div class="body">' + (pr.role ? '<span class="role">' + esc(pr.role) + "</span>" : "") + "<h3>" + esc(pr.title) + "</h3><p>" +
          esc(pr.description) + "</p>" + (arr(pr.tags).length ? '<div class="chips">' + arr(pr.tags).map(function (t) {
            return '<span class="chip">' + esc(t) + "</span>";
          }).join("") + "</div>" : "") + (act.length ? '<div class="actions">' + act.join("") + "</div>" : "") + "</div></article>";
      }).join("") + "</div></section>");
    }

    function timeline(id, title, items, render) {
      if (!arr(items).length) return;
      h.push('<section id="' + id + '"><h2>' + title + '</h2><div class="timeline">' + arr(items).map(render).join("") + "</div></section>");
    }
    timeline("experience", "Experience", p.experience, function (x) {
      return '<div class="item"><div class="top"><h3>' + esc(x.title) + '</h3><span class="when">' + esc(x.period) + "</span></div>" +
        (x.org ? '<div class="org">' + esc(x.org) + "</div>" : "") +
        (arr(x.points).length ? "<ul>" + arr(x.points).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
    });
    timeline("education", "Education", p.education, function (x) {
      return '<div class="item"><div class="top"><h3>' + esc(x.degree) + '</h3><span class="when">' + esc(x.period) + "</span></div>" +
        (x.school ? '<div class="org">' + esc(x.school) + "</div>" : "") + (x.detail ? "<p>" + esc(x.detail) + "</p>" : "") + "</div>";
    });
    timeline("certifications", "Certifications", p.certifications, function (x) {
      var name = safeUrl(x.link) ? '<a href="' + esc(safeUrl(x.link)) + '" target="_blank" rel="noopener">' + esc(x.name) + "</a>" : esc(x.name);
      return '<div class="item"><div class="top"><h3>' + name + '</h3><span class="when">' + esc(x.year) + "</span></div>" +
        (x.issuer ? '<div class="org">' + esc(x.issuer) + "</div>" : "") + "</div>";
    });

    h.push("<footer>&copy; " + new Date().getFullYear() + " " + esc(p.name) +
      (p.show_credit === false ? "" : ' &middot; Template by <a href="https://www.instagram.com/themindmodules/" target="_blank" rel="noopener">@themindmodules</a>') +
      "</footer></div>");

    root.innerHTML = h.join("");

    /* broken images: avatar falls back to initials, project images are hidden */
    Array.prototype.forEach.call(root.querySelectorAll("img"), function (img) {
      img.addEventListener("error", function () {
        if (img.classList.contains("avatar")) {
          var d = document.createElement("div");
          d.className = "avatar";
          d.textContent = img.getAttribute("data-initials") || "?";
          img.replaceWith(d);
        } else if (img.hasAttribute("data-hide-on-error")) img.remove();
      });
    });

    /* theme: saved choice, else the profile default, else dark */
    var saved = null;
    try { saved = localStorage.getItem("pf-theme"); } catch (e) { /* storage blocked */ }
    root.setAttribute("data-theme", saved || theme.default || "dark");
    var btn = root.querySelector("[data-theme-toggle]");
    if (btn) btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("pf-theme", next); } catch (e) { /* ignore */ }
    });
  }

  function showError(root, title, problems) {
    root.setAttribute("data-theme", "dark");
    root.innerHTML = '<div class="error"><h2>' + esc(title) + "</h2><p>Fix these in <code>profile.json</code>, save, and refresh in a minute:</p><ul>" +
      problems.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
      "</ul><p>Tip: the form builder makes a correct file for you.</p></div>";
  }

  window.renderPortfolio = renderPortfolio;
  window.showPortfolioError = showError;

  /* on the real portfolio page, load profile.json */
  var root = document.getElementById("portfolio");
  if (!root) return;
  fetch("profile.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("profile.json not found"); return r.text(); })
    .then(function (text) {
      var data;
      try { data = JSON.parse(text); } catch (e) {
        showError(root, "profile.json is not valid JSON", [String(e.message), "Look for a missing comma or quote near that position."]);
        return;
      }
      var problems = window.validateProfile ? window.validateProfile(data) : [];
      if (problems.length) { showError(root, "profile.json needs a few fixes", problems); return; }
      document.title = data.name + " | " + data.headline;
      /* ?layout=terminal lets anyone try another design without editing the file */
      var m = /[?&]layout=([a-z]+)/.exec(location.search);
      if (m) { data.theme = data.theme || {}; data.theme.layout = m[1]; }
      renderPortfolio(data, root);
    })
    .catch(function (e) { showError(root, "Could not load the profile", [String(e.message)]); });
})();
