"use strict";

/* =========================================================
   WEBSITE ASSISTANT (English / Deutsch)
   ---------------------------------------------------------
   A chat window that answers visitors' questions about this
   portfolio. It reads its answers straight from the page
   (certificates, skills, experience, projects, contact...),
   so whenever you edit index.html / de.html the assistant
   automatically knows the new information.

   It runs completely in the browser: no server, no API key,
   no cost. Remove this file's <script> tag to turn it off.
========================================================= */

(function () {
  const isGerman = document.documentElement.lang === "de";

  /* ---------- UI text ---------- */

  const UI = isGerman
    ? {
        launcher: "Frag mich",
        title: "Emrans Assistent",
        subtitle: "Online · antwortet aus dieser Website",
        placeholder: "Stelle eine Frage…",
        send: "Senden",
        close: "Schließen",
        note: "Antworten basieren auf den Inhalten dieser Website.",
        chips: ["Über Emran", "Fähigkeiten", "Erfahrung", "Projekte", "Zertifikate", "Sprachen", "Kontakt", "Lebenslauf"],
      }
    : {
        launcher: "Ask me",
        title: "Emran's Assistant",
        subtitle: "Online · answers from this website",
        placeholder: "Ask a question…",
        send: "Send",
        close: "Close",
        note: "Answers are based on the content of this website.",
        chips: ["About Emran", "Skills", "Experience", "Projects", "Certificates", "Languages", "Contact", "CV"],
      };

  /* ---------- Helpers ---------- */

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function clean(text) {
    return String(text || "")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function norm(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9äöü+#.\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function hasWord(query, word) {
    const w = norm(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (!w) return false;
    return new RegExp("(^|[^a-z0-9äöü])" + w + "([^a-z0-9äöü]|$)").test(query);
  }

  function link(href, label) {
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + "</a>";
  }

  function usableHref(a) {
    if (!a) return null;
    const raw = a.getAttribute("href");
    if (!raw || raw === "#") return null;
    return a.href;
  }

  function list(items) {
    return "<ul>" + items.map((i) => "<li>" + i + "</li>").join("") + "</ul>";
  }

  function level(pct) {
    if (isGerman) {
      if (pct >= 90) return "sehr gut";
      if (pct >= 75) return "gut";
      if (pct >= 55) return "solide";
      return "Grundkenntnisse";
    }
    if (pct >= 90) return "very strong";
    if (pct >= 75) return "strong";
    if (pct >= 55) return "solid";
    return "basic";
  }

  /* ---------- Read everything from the page ---------- */

  function readSite() {
    const hero = document.querySelector(".hero");
    const site = {
      name: clean(hero && hero.querySelector("h1") && hero.querySelector("h1").textContent) || "Emran Azizi",
      about: hero ? Array.from(hero.querySelectorAll(":scope > p")).map((p) => clean(p.textContent)) : [],
      availability: clean(document.querySelector(".open-badge") && document.querySelector(".open-badge").textContent),
      cv: usableHref(document.querySelector('.hero a[href*="cv"]')),
      certificates: [],
      languages: [],
      skillGroups: [],
      experience: [],
      projectGroups: [],
      contact: {},
    };

    document.querySelectorAll("#certificates .card").forEach(function (card) {
      site.certificates.push({
        title: clean(card.querySelector("h3") && card.querySelector("h3").textContent),
        desc: clean(card.querySelector("p") && card.querySelector("p").textContent),
        href: usableHref(card.querySelector("a.btn")),
      });
    });

    const langHeading = Array.from(document.querySelectorAll("section > h2")).find((h) =>
      /^(languages|sprachen)$/i.test(h.textContent.trim()),
    );
    if (langHeading) {
      langHeading.parentElement.querySelectorAll(".card").forEach(function (card) {
        const fill = card.querySelector(".progress-fill");
        site.languages.push({
          name: clean(card.firstChild && card.firstChild.textContent) || clean(card.textContent),
          pct: fill ? parseInt(fill.dataset.target || fill.style.width, 10) || 0 : 0,
        });
      });
    }

    document.querySelectorAll("#skills .skills-group").forEach(function (group) {
      const items = [];
      group.querySelectorAll(".card").forEach(function (card) {
        const fill = card.querySelector(".progress-fill");
        items.push({
          name: clean(card.textContent),
          pct: fill ? parseInt(fill.dataset.target || fill.style.width, 10) || 0 : 0,
        });
      });
      site.skillGroups.push({
        title: clean(group.querySelector(".skills-subheading") && group.querySelector(".skills-subheading").textContent),
        items: items,
      });
    });

    document.querySelectorAll("#experience .card").forEach(function (card) {
      site.experience.push({
        title: clean(card.querySelector("h3") && card.querySelector("h3").textContent),
        badge: clean(card.querySelector(".badge") && card.querySelector(".badge").textContent),
        desc: clean(card.querySelector(".desc") && card.querySelector(".desc").textContent),
        bullets: Array.from(card.querySelectorAll("li")).map((li) => clean(li.textContent)),
      });
    });

    document.querySelectorAll(".project-column").forEach(function (col) {
      const projects = [];
      col.querySelectorAll(".project-card:not(.project-card-empty)").forEach(function (card) {
        const buttons = card.querySelectorAll(".project-card-actions a");
        projects.push({
          name: clean(card.querySelector("h4") && card.querySelector("h4").textContent),
          desc: clean(card.querySelector("p") && card.querySelector("p").textContent),
          live: usableHref(buttons[0]),
          repo: usableHref(card.querySelector(".btn-secondary")),
        });
      });
      site.projectGroups.push({
        title: clean(col.querySelector("h3") && col.querySelector("h3").textContent),
        projects: projects,
      });
    });

    const social = document.querySelectorAll(".footer-social a");
    social.forEach(function (a) {
      const href = a.getAttribute("href") || "";
      if (href.indexOf("github.com") !== -1) site.contact.github = href;
      else if (href.indexOf("linkedin.com") !== -1) site.contact.linkedin = href;
      else if (href.indexOf("mailto:") === 0) site.contact.email = href.replace("mailto:", "");
    });

    return site;
  }

  /* ---------- Answers ---------- */

  function firstName(site) {
    return site.name.split(" ")[0];
  }

  const A = {
    greet: function (site) {
      return isGerman
        ? "<p>Hallo! 👋 Ich bin der Assistent von " + esc(site.name) + ". Frag mich gerne nach seinen Fähigkeiten, seiner Erfahrung, seinen Projekten, Zertifikaten oder wie du ihn erreichen kannst.</p>"
        : "<p>Hi! 👋 I'm " + esc(site.name) + "'s assistant. Ask me anything about his skills, experience, projects, certificates, or how to get in touch.</p>";
    },

    thanks: function () {
      return isGerman
        ? "<p>Gern geschehen! 😊 Hast du noch eine Frage?</p>"
        : "<p>You're welcome! 😊 Anything else you'd like to know?</p>";
    },

    about: function (site) {
      const paras = site.about.map((p) => "<p>" + esc(p) + "</p>").join("");
      return (
        paras +
        (site.availability ? '<p class="muted">✅ ' + esc(site.availability) + "</p>" : "")
      );
    },

    location: function () {
      return isGerman
        ? "<p>Emran lebt und studiert in <strong>Berlin</strong>, Deutschland – an der GISMA University of Applied Sciences.</p>"
        : "<p>Emran lives and studies in <strong>Berlin</strong>, Germany – at GISMA University of Applied Sciences.</p>";
    },

    availability: function (site) {
      const contactHint = isGerman
        ? "Schreib ihm gern über das Kontaktformular unten auf der Seite"
        : "Feel free to reach out through the contact form at the bottom of the page";
      return (
        "<p>✅ " + esc(site.availability || "") + "</p>" +
        "<p>" + contactHint + (site.contact.email ? (isGerman ? " oder per E-Mail: " : " or by email: ") + link("mailto:" + site.contact.email, site.contact.email) : "") + ".</p>"
      );
    },

    skills: function (site) {
      const intro = isGerman ? "<p>Das sind Emrans Fähigkeiten:</p>" : "<p>Here are Emran's skills:</p>";
      const groups = site.skillGroups
        .map(function (g) {
          return "<p><strong>" + esc(g.title) + ":</strong> " + g.items.map((i) => esc(i.name)).join(", ") + "</p>";
        })
        .join("");
      return intro + groups;
    },

    skill: function (site, item) {
      return isGerman
        ? "<p>Ja! <strong>" + esc(item.name) + "</strong> gehört zu Emrans Fähigkeiten – sein Niveau ist <strong>" + level(item.pct) + "</strong>.</p>"
        : "<p>Yes! <strong>" + esc(item.name) + "</strong> is one of Emran's skills – his level is <strong>" + level(item.pct) + "</strong>.</p>";
    },

    experience: function (site) {
      const intro = isGerman ? "<p>Emrans Berufserfahrung:</p>" : "<p>Emran's work experience:</p>";
      return (
        intro +
        list(
          site.experience.map(function (e) {
            return "<strong>" + esc(e.title) + "</strong> – " + esc(e.desc);
          }),
        )
      );
    },

    job: function (site, e) {
      return (
        "<p><strong>" + esc(e.title) + "</strong>" + (e.badge ? ' <span class="muted">(' + esc(e.badge) + ")</span>" : "") + "</p>" +
        "<p>" + esc(e.desc) + "</p>" +
        (e.bullets.length ? list(e.bullets.map(esc)) : "")
      );
    },

    projects: function (site) {
      const intro = isGerman
        ? "<p>Emrans Projekte – scrolle zum Bereich <em>Projekte</em>, um alle Details zu sehen:</p>"
        : "<p>Emran's projects – scroll to the <em>Projects</em> section to see them all:</p>";
      return (
        intro +
        site.projectGroups
          .map(function (g) {
            return "<p><strong>" + esc(g.title) + ":</strong> " + g.projects.map((p) => esc(p.name)).join(", ") + "</p>";
          })
          .join("")
      );
    },

    project: function (site, p) {
      const links = [];
      if (p.live) links.push(link(p.live, isGerman ? "Ansehen" : "View live"));
      if (p.repo) links.push(link(p.repo, isGerman ? "Code auf GitHub" : "Code on GitHub"));
      return (
        "<p><strong>" + esc(p.name) + "</strong></p>" +
        "<p>" + esc(p.desc) + "</p>" +
        (links.length ? "<p>" + links.join(" · ") + "</p>" : "")
      );
    },

    certificates: function (site) {
      const intro = isGerman ? "<p>Emrans Zertifikate & Ausbildung:</p>" : "<p>Emran's certificates & education:</p>";
      return (
        intro +
        list(
          site.certificates.map(function (c) {
            return (
              "<strong>" + esc(c.title) + "</strong>" +
              (c.href ? " – " + link(c.href, isGerman ? "ansehen" : "view") : "")
            );
          }),
        )
      );
    },

    certificate: function (site, c) {
      return (
        "<p><strong>" + esc(c.title) + "</strong></p>" +
        "<p>" + esc(c.desc) + "</p>" +
        (c.href ? "<p>" + link(c.href, isGerman ? "Zertifikat ansehen" : "View certificate") + "</p>" : "")
      );
    },

    languages: function (site) {
      const intro = isGerman ? "<p>Emran spricht:</p>" : "<p>Emran speaks:</p>";
      return intro + list(site.languages.map((l) => esc(l.name)));
    },

    contact: function (site) {
      const items = [];
      if (site.contact.email) items.push("📧 " + link("mailto:" + site.contact.email, site.contact.email));
      if (site.contact.linkedin) items.push("💼 " + link(site.contact.linkedin, "LinkedIn"));
      if (site.contact.github) items.push("💻 " + link(site.contact.github, "GitHub"));
      const intro = isGerman
        ? "<p>So erreichst du Emran:</p>"
        : "<p>Here's how to reach Emran:</p>";
      const form = isGerman
        ? '<p class="muted">Oder nutze das Kontaktformular unten auf der Seite.</p>'
        : '<p class="muted">Or use the contact form at the bottom of the page.</p>';
      return intro + list(items) + form;
    },

    cv: function (site) {
      if (!site.cv) return A.fallback(site);
      return isGerman
        ? "<p>Hier ist Emrans Lebenslauf: " + link(site.cv, "Lebenslauf öffnen (PDF)") + "</p>"
        : "<p>Here is Emran's CV: " + link(site.cv, "Open CV (PDF)") + "</p>";
    },

    fallback: function () {
      return isGerman
        ? "<p>Dazu habe ich leider keine Information auf dieser Website. 🤔</p><p>Du kannst mich nach <strong>Fähigkeiten, Erfahrung, Projekten, Zertifikaten, Sprachen, Lebenslauf</strong> oder <strong>Kontakt</strong> fragen – oder Emran direkt über das Kontaktformular schreiben.</p>"
        : "<p>Sorry, I don't have information about that on this website. 🤔</p><p>You can ask me about his <strong>skills, experience, projects, certificates, languages, CV</strong> or <strong>contact details</strong> – or message Emran directly using the contact form.</p>";
    },
  };

  /* ---------- Understanding the question ---------- */

  const INTENTS = {
    greet: ["hi", "hello", "hey", "hallo", "moin", "servus", "guten tag", "good morning", "salam"],
    thanks: ["thanks", "thank you", "thx", "danke", "dankeschön", "vielen dank"],
    cv: ["cv", "resume", "résumé", "lebenslauf"],
    contact: ["contact", "email", "e-mail", "mail", "reach", "linkedin", "github", "phone", "kontakt", "erreichen", "schreiben", "kontaktieren"],
    availability: ["available", "availability", "werkstudent", "part-time", "part time", "internship", "hire", "hiring", "open to", "verfügbar", "teilzeit", "praktikum", "einstellen", "student job", "studentenjob"],
    location: ["where", "location", "live", "lives", "city", "berlin", "wo", "wohnt", "stadt", "lebt"],
    certificates: ["certificate", "certificates", "certification", "certifications", "certified", "diploma", "education", "school", "degree", "zertifikat", "zertifikate", "ausbildung", "abschluss", "schule", "bildung"],
    languages: ["language", "languages", "speak", "speaks", "english", "german", "dari", "sprache", "sprachen", "spricht", "deutsch", "englisch"],
    experience: ["experience", "work", "worked", "working", "jobs", "job", "employment", "career", "erfahrung", "arbeit", "arbeitet", "gearbeitet", "beruf", "berufserfahrung", "tätig"],
    projects: ["project", "projects", "portfolio", "built", "build", "made", "created", "apps", "projekt", "projekte", "gebaut", "erstellt", "entwickelt"],
    skills: ["skill", "skills", "know", "knows", "can he", "technologies", "technology", "tech", "stack", "programming", "coding", "code", "tools", "fähigkeit", "fähigkeiten", "kenntnisse", "kann", "programmieren", "technologien"],
    about: ["who", "about", "yourself", "himself", "introduce", "tell me", "study", "studies", "studying", "university", "uni", "gisma", "background", "wer", "über", "studium", "studiert", "universität", "hochschule", "erzähl"],
  };

  const STOP = [
    "assistant", "assistent", "worker", "mitarbeiter", "and", "und", "the", "der", "die", "das",
    "project", "projects", "projekt", "university", "universität", "collaboration",
    "projektzusammenarbeit", "certificate", "zertifikat", "research", "website", "management",
    "academy", "course", "kurs", "school", "with", "from", "work", "team",
    "technology", "technologies", "portfolio", "computer", "skills",
  ];

  function keyWords(title) {
    return norm(title)
      .split(/[\s()–—\-/,&]+/)
      .filter((w) => w.length >= 4 && STOP.indexOf(w) === -1);
  }

  function findEntity(site, q) {
    // Projects by name
    for (const g of site.projectGroups) {
      for (const p of g.projects) {
        if (hasWord(q, p.name) || keyWords(p.name).some((w) => hasWord(q, w))) {
          return { type: "project", item: p };
        }
      }
    }

    // Experience entries (e.g. "DHL", "restaurant", "lab")
    for (const e of site.experience) {
      if (
        keyWords(e.title).some((w) => hasWord(q, w)) ||
        (/DHL/.test(e.title) && hasWord(q, "dhl")) ||
        (/lab|labor/i.test(e.title) && (hasWord(q, "lab") || hasWord(q, "labor")))
      ) {
        return { type: "job", item: e };
      }
    }

    // Certificates (e.g. "ReDi", "CompTIA", "diploma")
    // A skill name (e.g. "JavaScript", "CompTIA") only points to a certificate
    // when the visitor actually asks about certificates.
    const askingCert = INTENTS.certificates.some((w) => hasWord(q, w));
    const skillWords = [];
    site.skillGroups.forEach((g) =>
      g.items.forEach((s) => norm(s.name).split(/[\s&]+/).forEach((w) => skillWords.push(w))),
    );
    for (const c of site.certificates) {
      const words = keyWords(c.title)
        .flatMap((w) => w.split("-"))
        .concat(/ReDi/i.test(c.title) ? ["redi"] : [])
        .filter((w) => w.length >= 3 && STOP.indexOf(w) === -1 && w !== "zertifikat");
      const hit = words.some((w) => hasWord(q, w) && (askingCert || skillWords.indexOf(w) === -1));
      if (hit) return { type: "certificate", item: c };
    }

    // Single skills (e.g. "python", "javascript", "linux")
    for (const g of site.skillGroups) {
      for (const s of g.items) {
        const name = norm(s.name);
        const parts = name.split(/[\s&]+/).filter((w) => w.length >= 3 && STOP.indexOf(w) === -1 && ["von"].indexOf(w) === -1);
        if (hasWord(q, name) || parts.some((w) => hasWord(q, w))) {
          return { type: "skill", item: s };
        }
      }
    }

    return null;
  }

  function answer(site, question) {
    const q = norm(question);
    if (!q) return A.fallback(site);

    // Chip shortcuts / clear topic words win first
    const scores = {};
    Object.keys(INTENTS).forEach(function (intent) {
      scores[intent] = INTENTS[intent].filter((w) => hasWord(q, w)).length;
    });

    const entity = findEntity(site, q);

    // "Which certificates..." should list all, "what is the ReDi certificate" should show one
    if (entity) {
      if (entity.type === "project") return A.project(site, entity.item);
      if (entity.type === "job") return A.job(site, entity.item);
      if (entity.type === "certificate") return A.certificate(site, entity.item);
      if (entity.type === "skill" && !scores.languages && !scores.contact && !scores.cv) {
        return A.skill(site, entity.item);
      }
    }

    const order = ["cv", "contact", "availability", "certificates", "languages", "experience", "projects", "skills", "location", "about", "thanks", "greet"];
    let best = null;
    let bestScore = 0;
    order.forEach(function (intent) {
      if (scores[intent] > bestScore) {
        best = intent;
        bestScore = scores[intent];
      }
    });

    if (best && A[best]) return A[best](site);
    return A.fallback(site);
  }

  /* ---------- Build the chat window ---------- */

  function build() {
    let site = null;

    const launcher = document.createElement("button");
    launcher.type = "button";
    launcher.className = "chat-launcher";
    launcher.setAttribute("aria-label", UI.title);
    launcher.innerHTML = '<i class="fa-solid fa-robot"></i><span class="chat-launcher-label">' + esc(UI.launcher) + "</span>";

    const panel = document.createElement("div");
    panel.className = "chat-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", UI.title);
    panel.innerHTML =
      '<div class="chat-header">' +
      '  <div class="chat-avatar"><i class="fa-solid fa-robot"></i></div>' +
      '  <div class="chat-title"><strong>' + esc(UI.title) + "</strong><span>" + esc(UI.subtitle) + "</span></div>" +
      '  <button type="button" class="chat-close" aria-label="' + esc(UI.close) + '"><i class="fa-solid fa-xmark"></i></button>' +
      "</div>" +
      '<div class="chat-messages" aria-live="polite"></div>' +
      '<div class="chat-chips"></div>' +
      '<form class="chat-form">' +
      '  <input class="chat-input" type="text" autocomplete="off" maxlength="300" placeholder="' + esc(UI.placeholder) + '" aria-label="' + esc(UI.placeholder) + '" />' +
      '  <button class="chat-send" type="submit" aria-label="' + esc(UI.send) + '"><i class="fa-solid fa-paper-plane"></i></button>' +
      "</form>" +
      '<div class="chat-note">' + esc(UI.note) + "</div>";

    document.body.appendChild(panel);
    document.body.appendChild(launcher);

    const messages = panel.querySelector(".chat-messages");
    const chips = panel.querySelector(".chat-chips");
    const form = panel.querySelector(".chat-form");
    const input = panel.querySelector(".chat-input");
    let greeted = false;
    let busy = false;

    UI.chips.forEach(function (label) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chat-chip";
      chip.textContent = label;
      chip.addEventListener("click", function () {
        ask(label);
      });
      chips.appendChild(chip);
    });

    function addMessage(html, who) {
      const msg = document.createElement("div");
      msg.className = "chat-msg " + who;
      if (who === "user") msg.textContent = html;
      else msg.innerHTML = html;
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
      return msg;
    }

    function ask(question) {
      if (busy || !question.trim()) return;
      busy = true;
      if (!site) site = readSite();
      addMessage(question, "user");

      const typing = document.createElement("div");
      typing.className = "chat-msg bot chat-typing";
      typing.innerHTML = "<span></span><span></span><span></span>";
      messages.appendChild(typing);
      messages.scrollTop = messages.scrollHeight;

      const reply = answer(site, question);
      setTimeout(function () {
        typing.remove();
        addMessage(reply, "bot");
        busy = false;
      }, 550 + Math.random() * 450);
    }

    function open() {
      panel.classList.add("open");
      launcher.classList.add("open");
      launcher.innerHTML = '<i class="fa-solid fa-xmark"></i>';
      if (!greeted) {
        greeted = true;
        site = readSite();
        addMessage(A.greet(site), "bot");
      }
      setTimeout(function () {
        input.focus();
      }, 300);
    }

    function close() {
      panel.classList.remove("open");
      launcher.classList.remove("open");
      launcher.innerHTML = '<i class="fa-solid fa-robot"></i><span class="chat-launcher-label">' + esc(UI.launcher) + "</span>";
    }

    launcher.addEventListener("click", function () {
      if (panel.classList.contains("open")) close();
      else open();
    });

    panel.querySelector(".chat-close").addEventListener("click", close);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel.classList.contains("open")) close();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const value = input.value;
      input.value = "";
      ask(value);
    });

    // Scrolling inside the chat must not trigger the page's project panel.
    ["wheel", "touchmove"].forEach(function (type) {
      panel.addEventListener(
        type,
        function (event) {
          event.stopPropagation();
        },
        { passive: true },
      );
    });
  }

  document.addEventListener("DOMContentLoaded", build);
})();
