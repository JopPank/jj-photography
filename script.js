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

const filters = document.querySelectorAll(".filter");
const galleryGroups = document.querySelectorAll(".gallery-group");
const carousels = [...document.querySelectorAll(".carousel-track")].map((track) => {
  const group = track.closest(".gallery-group");
  const controls = group.querySelector(".carousel-controls");
  const previous = controls.querySelector(".carousel-previous");
  const next = controls.querySelector(".carousel-next");

  function updateControls() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
  }

  function move(direction) {
    const gap = parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({ left: direction * (track.firstElementChild.getBoundingClientRect().width + gap) });
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);
  controls.hidden = false;
  updateControls();
  return updateControls;
});

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    filters.forEach((item) => {
      const active = item === filter;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    const category = filter.dataset.filter;
    galleryGroups.forEach((group) => {
      group.classList.toggle("hidden", category !== "all" && !group.dataset.category.split(" ").includes(category));
    });
    carousels.forEach((updateControls) => updateControls());
  });
});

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

