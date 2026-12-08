const portfolioAlbums = [
  { id: "album-the-creative", title: "The Creative", images: [] },
  { id: "album-in-focus", title: "In Focus", images: [] },
  { id: "album-the-art-of-sport", title: "The Art of Sport", images: [] },
  { id: "album-the-athlete", title: "The Athlete", images: [] },
  { id: "album-unscripted", title: "Unscripted", images: [] },
];

const portfolioCards = document.querySelector("[data-portfolio-cards]");
if (portfolioCards) {
  portfolioAlbums.forEach((album) => {
    const link = document.createElement("a");
    link.className = "category-card";
    link.href = `gallery.html#${album.id}`;

    const placeholder = document.createElement("span");
    placeholder.className = "category-card-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.textContent = album.title.split(" ").map((word) => word[0].toUpperCase()).join("");

    const copy = document.createElement("span");
    copy.className = "category-card-copy";
    const title = document.createElement("strong");
    title.textContent = album.title;
    const action = document.createElement("span");
    action.textContent = "Photos coming soon.";
    action.dataset.fr = "Photos à venir.";

    copy.append(title, action);
    link.append(placeholder, copy);
    portfolioCards.append(link);
  });
}

const portfolioNav = document.querySelector("[data-portfolio-nav]");
const portfolioGallery = document.querySelector("[data-portfolio-gallery]");
if (portfolioNav && portfolioGallery) {
  portfolioAlbums.forEach((album) => {
    const navLink = document.createElement("a");
    navLink.href = `#${album.id}`;
    navLink.textContent = album.title;
    portfolioNav.append(navLink);

    const section = document.createElement("section");
    section.className = "gallery-group";
    section.id = album.id;

    const heading = document.createElement("div");
    heading.className = "gallery-group-heading";
    const title = document.createElement("h2");
    title.id = `gallery-${album.id}`;
    title.textContent = album.title;
    section.setAttribute("aria-labelledby", title.id);
    heading.append(title);

    section.append(heading);
    if (album.images.length > 0) {
      const grid = document.createElement("div");
      grid.className = "gallery-grid";
      album.images.forEach((src, index) => {
        const item = document.createElement("div");
        item.className = "gallery-item";
        const button = document.createElement("button");
        button.className = "image-button";
        button.type = "button";
        button.dataset.full = src;
        button.setAttribute("aria-label", `View ${album.title} photo ${index + 1}`);
        button.dataset.frAriaLabel = `Voir la photo ${index + 1} : ${album.title}`;

        const image = document.createElement("img");
        image.src = src;
        image.alt = `${album.title} photo ${index + 1}`;
        image.dataset.frAlt = `Photo ${index + 1} : ${album.title}`;
        image.width = 1200;
        image.height = 1200;
        image.loading = "lazy";
        image.decoding = "async";

        button.append(image);
        item.append(button);
        grid.append(item);
      });
      section.append(grid);
    } else {
      const note = document.createElement("p");
      note.className = "gallery-note";
      note.textContent = "Photos coming soon.";
      note.dataset.fr = "Photos à venir.";
      section.append(note);
    }

    portfolioGallery.append(section);
  });
}

const languageSwitch = document.querySelector(".language-switch");
const languageButtons = document.querySelectorAll("[data-language]");
const translations = [...document.querySelectorAll("[data-fr]")].map((element) => ({
  element,
  english: element.textContent,
  french: element.dataset.fr,
}));
const translatedAttributes = ["aria-label", "alt", "content", "title"].flatMap((attribute) =>
  [...document.querySelectorAll(`[data-fr-${attribute}]`)].map((element) => ({
    element,
    attribute,
    english: element.getAttribute(attribute),
    french: element.getAttribute(`data-fr-${attribute}`),
  }))
);

function setLanguage(language) {
  document.documentElement.lang = language;
  const currentUrl = new URL(window.location.href);
  if (language === "fr") currentUrl.searchParams.set("lang", "fr");
  else currentUrl.searchParams.delete("lang");
  window.history.replaceState(window.history.state, "", currentUrl);
  translations.forEach(({ element, english, french }) => {
    element.textContent = language === "fr" ? french : english;
  });
  translatedAttributes.forEach(({ element, attribute, english, french }) => {
    element.setAttribute(attribute, language === "fr" ? french : english);
  });
  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });
  document.querySelectorAll('a[href^="index.html"], a[href^="gallery.html"]').forEach((link) => {
    const url = new URL(link.getAttribute("href"), window.location.href);
    if (language === "fr") url.searchParams.set("lang", "fr");
    else url.searchParams.delete("lang");
    link.setAttribute("href", `${url.pathname.split("/").pop()}${url.search}${url.hash}`);
  });
}

languageSwitch.hidden = false;
languageButtons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
});
setLanguage(new URLSearchParams(window.location.search).get("lang") === "fr" ? "fr" : "en");

const lightbox = document.querySelector("#lightbox");
if (lightbox) {
  const lightboxImage = lightbox.querySelector("img");
  document.querySelectorAll(".image-button").forEach((button) => {
    button.addEventListener("click", () => {
      lightboxImage.src = button.dataset.full;
      lightboxImage.alt = button.querySelector("img").alt;
      lightbox.showModal();
    });
  });
  document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

