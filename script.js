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

