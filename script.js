const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const languageSwitch = document.querySelector(".language-switch");
const languageButtons = document.querySelectorAll("[data-language]");
const translations = [...document.querySelectorAll("[data-fr]")].map((element) => ({
  element,
  english: element.textContent,
  french: element.dataset.fr,
}));
const translatedAttributes = ["aria-label", "alt", "content"].flatMap((attribute) =>
  [...document.querySelectorAll(`[data-fr-${attribute}]`)].map((element) => ({
    element,
    attribute,
    english: element.getAttribute(attribute),
    french: element.getAttribute(`data-fr-${attribute}`),
  }))
);

function updateMenuLabel() {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  const french = document.documentElement.lang === "fr";
  menuToggle.setAttribute("aria-label", french
    ? (open ? "Fermer le menu" : "Ouvrir le menu")
    : (open ? "Close menu" : "Open menu"));
}

languageSwitch.hidden = false;
languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const language = button.dataset.language;
    document.documentElement.lang = language;
    translations.forEach(({ element, english, french }) => {
      element.textContent = language === "fr" ? french : english;
    });
    translatedAttributes.forEach(({ element, attribute, english, french }) => {
      element.setAttribute(attribute, language === "fr" ? french : english);
    });
    languageButtons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    updateMenuLabel();
  });
});

menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  mainNav.classList.toggle("open", !open);
  updateMenuLabel();
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("open");
    updateMenuLabel();
  });
});

const categoryCards = document.querySelector(".category-cards");
const categoryButtons = [...categoryCards.querySelectorAll(".category-card")];
const gallery = document.querySelector(".gallery");
const galleryGroups = document.querySelectorAll(".gallery-group");

function showAlbum(button) {
  const opening = button.getAttribute("aria-expanded") !== "true";
  const albumId = button.getAttribute("aria-controls");
  categoryButtons.forEach((item) => {
    item.setAttribute("aria-expanded", String(opening && item === button));
  });
  galleryGroups.forEach((group) => {
    group.hidden = !opening || group.id !== albumId;
  });
  gallery.hidden = !opening;
  if (opening) document.getElementById(albumId).querySelector("h3").focus();
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => showAlbum(button));
});
galleryGroups.forEach((group) => {
  const close = group.querySelector(".gallery-close");
  close.addEventListener("click", () => {
    const button = categoryButtons.find((item) => item.getAttribute("aria-controls") === group.id);
    showAlbum(button);
    button.focus();
  });
  close.hidden = false;
  group.hidden = true;
});
gallery.hidden = true;
categoryCards.hidden = false;

const lightbox = document.querySelector("#lightbox");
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

const inquiryForm = document.querySelector("#inquiry-form");
inquiryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(inquiryForm);
  const french = document.documentElement.lang === "fr";
  const session = inquiryForm.querySelector('[name="session_type"]');
  const lines = [
    `${french ? "Nom" : "Name"}: ${data.get("name")}`,
    `${french ? "Courriel" : "Email"}: ${data.get("email")}`,
    `${french ? "Type de séance" : "Session type"}: ${session.value ? session.selectedOptions[0].textContent : (french ? "Non précisé" : "Not specified")}`,
    "",
    `${french ? "Demande" : "Inquiry"}:`,
    data.get("message"),
  ];
  const subject = french ? "Demande de séance photo" : "Photography session inquiry";
  window.location.href = `mailto:jjphoto.ca@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
});
inquiryForm.querySelector("fieldset").disabled = false;

