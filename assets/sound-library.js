(() => {
  const MANIFEST_URL = "/assets/audio/samples.json";
  const VALID_CONFIRMATION = {
    confirmed_by_qualified_technician: "Confirmed by qualified technician",
    reported_but_not_independently_confirmed: "Reported, not independently confirmed",
    cause_unknown: "Cause unknown"
  };

  let manifestPromise = null;
  let activeAudio = null;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isValidUrl(url) {
    if (typeof url !== "string" || !url.trim()) return false;
    return url.startsWith("/") || url.startsWith("https://");
  }

  function isValidSample(sample) {
    if (!sample || typeof sample !== "object") return false;
    if (sample.publicationPermission !== "approved") return false;
    if (!sample.id || !sample.title || !sample.shortDescription) return false;
    if (!isValidUrl(sample.audioUrl)) return false;
    if (sample.applianceCategory !== "washing_machine" && sample.applianceCategory !== "air_conditioner") return false;
    if (!sample.soundCategory) return false;
    if (!Object.prototype.hasOwnProperty.call(VALID_CONFIRMATION, sample.confirmationStatus)) return false;
    if (!isValidUrl(sample.guideUrl) || !isValidUrl(sample.toolUrl)) return false;
    return true;
  }

  function getApplianceLabel(category) {
    return category === "air_conditioner" ? "Air conditioner" : "Washing machine";
  }

  function getStatusClass(status) {
    if (status === "confirmed_by_qualified_technician") return "sl-badge-confirmed";
    if (status === "reported_but_not_independently_confirmed") return "sl-badge-reported";
    return "sl-badge-unknown";
  }

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetch(MANIFEST_URL, { headers: { Accept: "application/json" } })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          const samples = Array.isArray(data.samples) ? data.samples.filter(isValidSample) : [];
          return { ...data, samples };
        })
        .catch(() => ({ samples: [], soundCategories: {} }));
    }
    return manifestPromise;
  }

  function formatDuration(sample) {
    if (sample.durationDisplay) return sample.durationDisplay;
    const sec = Number(sample.durationSeconds);
    if (!Number.isFinite(sec) || sec <= 0) return "";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function bindAudioElement(audio, statusEl) {
    audio.addEventListener("loadstart", () => {
      if (statusEl) statusEl.textContent = "Loading recording…";
    });
    audio.addEventListener("canplay", () => {
      if (statusEl) statusEl.textContent = "";
    });
    audio.addEventListener("play", () => {
      if (activeAudio && activeAudio !== audio) {
        activeAudio.pause();
      }
      activeAudio = audio;
      if (statusEl) statusEl.textContent = "";
    });
    audio.addEventListener("error", () => {
      if (statusEl) {
        statusEl.textContent = "This recording could not be loaded right now. Try again later or use the written guide below.";
        statusEl.classList.add("sl-player-error");
      }
    });
  }

  function renderSampleCard(sample) {
    const card = document.createElement("article");
    card.className = "sl-card";
    card.dataset.sampleId = sample.id;

    const applianceLabel = getApplianceLabel(sample.applianceCategory);
    const duration = formatDuration(sample);
    const statusLabel = VALID_CONFIRMATION[sample.confirmationStatus] || "Cause unknown";
    const statusClass = getStatusClass(sample.confirmationStatus);
    const mimeType = sample.audioMimeType || "audio/mpeg";
    const metaParts = [applianceLabel, sample.applianceType, sample.operatingStage, sample.unitLocation].filter(Boolean);

    const reviewerBlock =
      sample.reviewer && sample.reviewer.name
        ? `<p class="sl-meta-line"><strong>Technical review:</strong> ${escapeHtml(sample.reviewer.name)}${sample.reviewer.role ? ` (${escapeHtml(sample.reviewer.role)})` : ""}${sample.reviewer.reviewDate ? ` · ${escapeHtml(sample.reviewer.reviewDate)}` : ""}</p>`
        : `<p class="sl-meta-line"><strong>Technical review:</strong> Not independently reviewed</p>`;

    const confirmedBlock =
      sample.confirmationStatus === "confirmed_by_qualified_technician" && sample.confirmedCause
        ? `<p class="sl-meta-line"><strong>Confirmed cause:</strong> ${escapeHtml(sample.confirmedCause)}${sample.supportingEvidence ? ` — ${escapeHtml(sample.supportingEvidence)}` : ""}</p>`
        : "";

    const explanations =
      Array.isArray(sample.possibleExplanations) && sample.possibleExplanations.length
        ? `<p class="sl-meta-line"><strong>Possible explanations:</strong> ${sample.possibleExplanations.map(escapeHtml).join(", ")}</p>`
        : "";

    card.innerHTML = `
      <div class="sl-card-head">
        <div class="sl-card-tags">
          <span class="sl-tag">${escapeHtml(applianceLabel)}</span>
          ${duration ? `<span class="sl-duration" aria-label="Duration ${escapeHtml(duration)}">${escapeHtml(duration)}</span>` : ""}
        </div>
        <span class="sl-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
      </div>
      <h3>${escapeHtml(sample.title)}</h3>
      <p class="sl-short">${escapeHtml(sample.shortDescription)}</p>
      <div class="sl-player-wrap">
        <audio class="sl-audio" controls preload="none" aria-label="Play ${escapeHtml(sample.title)}">
          <source src="${escapeHtml(sample.audioUrl)}" type="${escapeHtml(mimeType)}">
          Your browser does not support embedded audio playback.
        </audio>
        <p class="sl-player-status" role="status" aria-live="polite"></p>
      </div>
      <div class="sl-details">
        ${metaParts.length ? `<p class="sl-meta-line"><strong>Context:</strong> ${metaParts.map(escapeHtml).join(" · ")}</p>` : ""}
        ${sample.recordingCircumstances ? `<p class="sl-meta-line"><strong>Recording:</strong> ${escapeHtml(sample.recordingCircumstances)}</p>` : ""}
        ${sample.whatToNotice ? `<p class="sl-meta-line"><strong>What to listen for:</strong> ${escapeHtml(sample.whatToNotice)}</p>` : ""}
        ${explanations}
        ${confirmedBlock}
        ${reviewerBlock}
      </div>
      <div class="sl-card-actions">
        <a class="sl-link-primary" href="${escapeHtml(sample.toolUrl)}">Check your own sound →</a>
        <a class="sl-link-secondary" href="${escapeHtml(sample.guideUrl)}">Read guide</a>
      </div>
    `;

    const audio = card.querySelector("audio");
    const statusEl = card.querySelector(".sl-player-status");
    if (audio) bindAudioElement(audio, statusEl);
    return card;
  }

  function injectAudioJsonLd(samples) {
    if (!samples.length || document.getElementById("noizora-audio-jsonld")) return;
    const graph = samples.map((s) => {
      const obj = {
        "@type": "AudioObject",
        name: s.title,
        description: s.shortDescription,
        contentUrl: new URL(s.audioUrl, location.origin).href,
        encodingFormat: s.audioMimeType || "audio/mpeg"
      };
      if (Number.isFinite(Number(s.durationSeconds)) && Number(s.durationSeconds) > 0) {
        obj.duration = `PT${Math.round(Number(s.durationSeconds))}S`;
      }
      return obj;
    });
    const script = document.createElement("script");
    script.id = "noizora-audio-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
    document.head.appendChild(script);
  }

  function renderEmbeddedSections(samples) {
    const sections = [...document.querySelectorAll("[data-sound-library-section]")];
    const rendered = [];

    sections.forEach((section) => {
      const appliance = section.dataset.applianceFilter || "";
      const sound = section.dataset.soundFilter || "";
      const limit = Number(section.dataset.limit) || 0;
      const list = section.querySelector("[data-sound-list]");
      if (!list) return;

      let matched = samples.slice();
      if (appliance) matched = matched.filter((s) => s.applianceCategory === appliance);
      if (sound) matched = matched.filter((s) => s.soundCategory === sound);
      if (limit > 0) matched = matched.slice(0, limit);

      if (!matched.length) {
        section.hidden = true;
        return;
      }

      list.innerHTML = "";
      matched.forEach((sample) => {
        list.appendChild(renderSampleCard(sample));
        rendered.push(sample);
      });
      section.hidden = false;
    });

    if (rendered.length) injectAudioJsonLd(rendered);
  }

  function renderFullLibrary(samples) {
    const root = document.querySelector("[data-sound-library='full']");
    if (!root) return;

    const listEl = root.querySelector("[data-sl-results]");
    const emptyEl = root.querySelector("[data-sl-empty]");
    const countEl = root.querySelector("[data-sl-count]");
    const controlsEl = root.querySelector("[data-sl-controls]");
    const applianceSelect = root.querySelector("[data-sl-filter='appliance']");
    const categorySelect = root.querySelector("[data-sl-filter='category']");
    const stageSelect = root.querySelector("[data-sl-filter='stage']");
    const locationSelect = root.querySelector("[data-sl-filter='location']");
    const searchInput = root.querySelector("[data-sl-search]");
    const resetBtn = root.querySelector("[data-sl-reset]");

    if (!samples.length) {
      if (controlsEl) controlsEl.hidden = true;
      if (listEl) listEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      if (countEl) countEl.textContent = "0 published recordings";
      return;
    }

    if (controlsEl) controlsEl.hidden = false;
    if (emptyEl) emptyEl.hidden = true;
    injectAudioJsonLd(samples);

    function populateSelect(select, values, defaultLabel) {
      if (!select) return;
      const unique = [...new Set(values.filter(Boolean))].sort();
      select.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
      unique.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        select.appendChild(opt);
      });
    }

    populateSelect(categorySelect, samples.map((s) => s.soundCategory), "All sound types");
    populateSelect(stageSelect, samples.map((s) => s.operatingStage), "All stages");
    populateSelect(locationSelect, samples.map((s) => s.unitLocation), "All AC locations");

    function applyFilters() {
      const app = applianceSelect ? applianceSelect.value : "";
      const cat = categorySelect ? categorySelect.value : "";
      const stg = stageSelect ? stageSelect.value : "";
      const loc = locationSelect ? locationSelect.value : "";
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();

      const filtered = samples.filter((s) => {
        if (app && s.applianceCategory !== app) return false;
        if (cat && s.soundCategory !== cat) return false;
        if (stg && s.operatingStage !== stg) return false;
        if (loc && s.unitLocation !== loc) return false;
        if (q) {
          const hay = [
            s.title,
            s.shortDescription,
            s.soundCategory,
            getApplianceLabel(s.applianceCategory),
            s.whatToNotice,
            ...(Array.isArray(s.alternativeDescriptions) ? s.alternativeDescriptions : [])
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      listEl.innerHTML = "";
      filtered.forEach((sample) => listEl.appendChild(renderSampleCard(sample)));
      if (countEl) {
        countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "recording" : "recordings"}`;
      }
      if (emptyEl) emptyEl.hidden = filtered.length > 0;
    }

    [applianceSelect, categorySelect, stageSelect, locationSelect].forEach((el) => {
      if (el) el.addEventListener("change", applyFilters);
    });
    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (applianceSelect) applianceSelect.value = "";
        if (categorySelect) categorySelect.value = "";
        if (stageSelect) stageSelect.value = "";
        if (locationSelect) locationSelect.value = "";
        if (searchInput) searchInput.value = "";
        applyFilters();
      });
    }

    applyFilters();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const hasEmbedded = document.querySelector("[data-sound-library-section]");
    const hasFull = document.querySelector("[data-sound-library='full']");
    if (!hasEmbedded && !hasFull) return;

    loadManifest().then(({ samples }) => {
      if (hasEmbedded) renderEmbeddedSections(samples);
      if (hasFull) renderFullLibrary(samples);
    });
  });
})();
