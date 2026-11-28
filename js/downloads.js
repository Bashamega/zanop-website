const releasePage =
  "https://github.com/Zanop-Technologies/zanop-desktop-os/releases";
const releaseApi =
  "https://api.github.com/repos/Zanop-Technologies/zanop-desktop-os/releases?per_page=100";

const fallbackReleases = [
  {
    version: "v0.3 Chicago",
    description: "The third Public Developer Release of Zanop Desktop OS.",
    url: `${releasePage}/tag/v0.3-alpha`,
  },
  {
    version: "v0.2 Chicago",
    description: "The second Public Developer Release of Zanop Desktop OS.",
    url: `${releasePage}/tag/v0.2-alpha`,
  },
  {
    version: "v0.1 Chicago",
    description: "The first Public Developer Release of Zanop Desktop OS.",
    url: `${releasePage}/tag/v0.1-alpha`,
  },
];

const releaseList = document.querySelector("#release-list");
const releaseButton = document.querySelector("#download-btn");

function normalizeReleases(data) {
  if (!Array.isArray(data)) return [];

  return data
    .filter(
      (release) =>
        release &&
        release.draft === false &&
        typeof release.tag_name === "string" &&
        release.tag_name.length > 0 &&
        Number.isFinite(Date.parse(release.published_at)),
    )
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
    .map((release) => {
      const url = `${releasePage}/tag/${encodeURIComponent(release.tag_name)}`;
      const fallback = fallbackReleases.find((item) => item.url === url);
      return {
        version: fallback?.version || release.name || release.tag_name,
        description:
          fallback?.description ||
          (release.prerelease
            ? "Public Developer Release of Zanop Desktop OS."
            : "Public release of Zanop Desktop OS."),
        url,
      };
    });
}

function renderReleases(releases) {
  if (releaseList) {
    const cards = releases.map((release, index) => {
      const card = document.createElement("article");
      card.classList.add("release-card", "glass");
      if (index === 0) card.classList.add("latest");

      const status = document.createElement("p");
      status.className = "release-status";
      status.textContent = index === 0 ? "Latest release" : "Previous release";

      const title = document.createElement("h2");
      title.className = "release-title";
      title.textContent = release.version;

      const description = document.createElement("p");
      description.className = "release-description";
      description.textContent = release.description;

      const link = document.createElement("a");
      link.className = "release-link";
      link.href = release.url;
      link.textContent = "View release on GitHub";

      card.append(status, title, description, link);
      return card;
    });
    releaseList.replaceChildren(...cards);
  }

  if (releaseButton) releaseButton.href = releases[0]?.url || releasePage;
}

async function loadReleases() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(releaseApi, { signal: controller.signal });
    if (!response.ok) return;

    const releases = normalizeReleases(await response.json());
    if (releases.length > 0) renderReleases(releases);
  } catch {
    // Keep the bundled release list when GitHub is unavailable.
  } finally {
    clearTimeout(timeout);
  }
}

if (releaseList || releaseButton) {
  renderReleases(fallbackReleases);
  loadReleases();
}
