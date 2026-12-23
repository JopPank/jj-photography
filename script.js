const portfolioAlbums = [
  { id: "album-in-focus", category: "in-focus", title: "In Focus" },
  { id: "album-the-art-of-sport", category: "art-of-sport", title: "The Art of Sport" },
  { id: "album-the-athlete", category: "athlete", title: "The Athlete" },
  { id: "album-unscripted", category: "unscripted", title: "Unscripted" },
];

const clientGalleryUrl = "https://jjphotography5597.pixieset.com/";

function enableClientGalleries(url) {
  if (!url) return;

  let destination;
  try {
    destination = new URL(url);
  } catch (error) {
    console.error("Invalid client gallery URL.", error);
    return;
  }
  if (destination.protocol !== "https:") {
    console.error("Client gallery URL must use HTTPS.");
    return;
  }

  document.querySelectorAll("[data-client-gallery-link]").forEach((placeholder) => {
    const link = document.createElement("a");
    link.className = placeholder.className;
    link.href = destination.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = placeholder.textContent;
    link.dataset.fr = placeholder.dataset.fr;
    link.setAttribute("aria-label", "Client galleries (opens in a new tab)");
    link.dataset.frAriaLabel = "Galeries clients (ouvre un nouvel onglet)";
    placeholder.replaceWith(link);
  });
}

enableClientGalleries(clientGalleryUrl);

const originalText = new WeakMap();
const originalAttributes = new WeakMap();

function renderPortfolio(photos) {
  if (!Array.isArray(photos)) throw new TypeError("Gallery manifest must be an array.");

  const photosByCategory = new Map(
    portfolioAlbums.map((album) => [album.category, []])
  );
  photos.forEach((photo) => {
    if (
      !photo ||
      typeof photo.category !== "string" ||
      typeof photo.src !== "string" ||
      typeof photo.alt !== "string"
    ) {
      throw new TypeError("Gallery manifest contains an invalid photo entry.");
    }

    const categoryPhotos = photosByCategory.get(photo.category);
    if (!categoryPhotos) {
      throw new Error(`Unknown gallery category in manifest: ${photo.category}`);
    }
    categoryPhotos.push(photo);
  });

  const portfolioCards = document.querySelector("[data-portfolio-cards]");
  if (portfolioCards) {
    portfolioAlbums.forEach((album) => {
      const albumPhotos = photosByCategory.get(album.category);
      const link = document.createElement("a");
      link.className = "category-card";
      link.href = `gallery.html#${album.id}`;

      if (albumPhotos.length > 0) {
        const image = document.createElement("img");
        image.src = albumPhotos[0].src;
        image.alt = "";
        image.width = 1600;
        image.height = 1200;
        image.loading = "lazy";
        image.decoding = "async";
        link.append(image);
      } else {
        const placeholder = document.createElement("span");
        placeholder.className = "category-card-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        placeholder.textContent = album.title
          .split(" ")
          .map((word) => word[0].toUpperCase())
          .join("");
        link.append(placeholder);
      }

      const copy = document.createElement("span");
      copy.className = "category-card-copy";
      const title = document.createElement("strong");
      title.textContent = album.title;
      const action = document.createElement("span");
      action.textContent = albumPhotos.length > 0 ? "View photos" : "Photos coming soon.";
      action.dataset.fr = albumPhotos.length > 0 ? "Voir les photos" : "Photos à venir.";
      copy.append(title, action);
      link.append(copy);
      portfolioCards.append(link);
    });
  }

  const portfolioNav = document.querySelector("[data-portfolio-nav]");
  const portfolioGallery = document.querySelector("[data-portfolio-gallery]");
  if (!portfolioNav || !portfolioGallery) return;

  portfolioAlbums.forEach((album) => {
    const albumPhotos = photosByCategory.get(album.category);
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

    if (albumPhotos.length === 0) {
      const note = document.createElement("p");
      note.className = "gallery-note";
      note.textContent = "Photos coming soon.";
      note.dataset.fr = "Photos à venir.";
      section.append(note);
    } else {
      const grid = document.createElement("div");
      grid.className = "gallery-grid";
      albumPhotos.forEach((photo, index) => {
        const item = document.createElement("div");
        item.className = "gallery-item";
        const button = document.createElement("button");
        button.className = "image-button";
        button.type = "button";
        button.dataset.full = photo.src;
        button.setAttribute("aria-label", `View ${album.title} photo ${index + 1}`);
        button.dataset.frAriaLabel = `Voir la photo ${index + 1} : ${album.title}`;

        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = photo.alt;
        image.dataset.frAlt = `Photo ${index + 1} : ${album.title}`;
        image.width = 1600;
        image.height = 1200;
        image.loading = "lazy";
        image.decoding = "async";

        button.append(image);
        item.append(button);
        grid.append(item);
      });
      section.append(grid);
    }

    portfolioGallery.append(section);
  });
}

const languageSwitch = document.querySelector(".language-switch");
const languageButtons = document.querySelectorAll("[data-language]");
const inquiryForm = document.querySelector("#inquiry-form");
const formStatus = document.querySelector("#form-status");
let inquiryStatus = null;

function showInquiryStatus(english, french, state) {
  inquiryStatus = { en: english, fr: french };
  formStatus.dataset.state = state;
  formStatus.textContent = inquiryStatus[document.documentElement.lang === "fr" ? "fr" : "en"];
}

function setLanguage(language) {
  document.documentElement.lang = language;
  const currentUrl = new URL(window.location.href);
  if (language === "fr") currentUrl.searchParams.set("lang", "fr");
  else currentUrl.searchParams.delete("lang");
  window.history.replaceState(window.history.state, "", currentUrl);

  document.querySelectorAll("[data-fr]").forEach((element) => {
    if (!originalText.has(element)) originalText.set(element, element.textContent);
    element.textContent =
      language === "fr" ? element.dataset.fr : originalText.get(element);
  });
  ["aria-label", "alt", "content", "title", "placeholder"].forEach((attribute) => {
    document.querySelectorAll(`[data-fr-${attribute}]`).forEach((element) => {
      let values = originalAttributes.get(element);
      if (!values) {
        values = new Map();
        originalAttributes.set(element, values);
      }
      if (!values.has(attribute)) values.set(attribute, element.getAttribute(attribute));

      const value =
        language === "fr"
          ? element.getAttribute(`data-fr-${attribute}`)
          : values.get(attribute);
      if (value === null) element.removeAttribute(attribute);
      else element.setAttribute(attribute, value);
    });
  });
  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });
  if (inquiryStatus && formStatus) formStatus.textContent = inquiryStatus[language];
  document.querySelectorAll('a[href="/"], a[href^="/?"], a[href^="/#"], a[href^="gallery.html"]').forEach((link) => {
    const href = link.getAttribute("href");
    const url = new URL(href, window.location.href);
    if (language === "fr") url.searchParams.set("lang", "fr");
    else url.searchParams.delete("lang");
    const path = href.startsWith("/") ? url.pathname : url.pathname.split("/").pop();
    link.setAttribute("href", `${path}${url.search}${url.hash}`);
  });
}

languageSwitch.hidden = false;
languageButtons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
});
setLanguage(new URLSearchParams(window.location.search).get("lang") === "fr" ? "fr" : "en");

if (inquiryForm && formStatus) {
  inquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = inquiryForm.querySelector('button[type="submit"]');
    if (submitButton.disabled) return;

    showInquiryStatus("Sending...", "Envoi en cours...", "sending");
    submitButton.disabled = true;

    try {
      const formData = new FormData(inquiryForm);
      formData.set("social_permission", inquiryForm.elements.social_permission.checked ? "Yes" : "No");
      const response = await fetch(inquiryForm.action, { method: "POST", body: formData });
      const result = await response.json();

      if (!response.ok || result.success !== true) {
        console.error("Web3Forms rejected the inquiry.", response.status);
        showInquiryStatus(
          "Something went wrong. Please try again or email info@jjphoto.ca directly.",
          "Une erreur s'est produite. Veuillez réessayer ou écrire directement à info@jjphoto.ca.",
          "error"
        );
        return;
      }

      inquiryForm.reset();
      showInquiryStatus(
        "Inquiry sent! Jo will be in touch to discuss your session.",
        "Demande envoyée! Jo communiquera avec vous pour discuter de votre séance.",
        "success"
      );
      formStatus.focus();
    } catch (error) {
      console.error("Could not submit the inquiry.", error);
      showInquiryStatus(
        "Could not send your inquiry. Please try again or email info@jjphoto.ca directly.",
        "Impossible d'envoyer votre demande. Veuillez réessayer ou écrire directement à info@jjphoto.ca.",
        "error"
      );
    } finally {
      submitButton.disabled = false;
    }
  });
}

const portfolioGallery = document.querySelector("[data-portfolio-gallery]");
const lightbox = document.querySelector("#lightbox");
if (lightbox && portfolioGallery) {
  const lightboxImage = lightbox.querySelector("img");
  portfolioGallery.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".image-button");
    if (!button) return;
    lightboxImage.src = button.dataset.full;
    lightboxImage.alt = button.querySelector("img").alt;
    lightbox.showModal();
  });
  document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

async function loadPortfolio() {
  const response = await fetch("assets/gallery/manifest.json?v=20261219-1");
  if (!response.ok) {
    throw new Error(`Could not load gallery manifest (${response.status}).`);
  }

  renderPortfolio(await response.json());
  setLanguage(document.documentElement.lang);
}

loadPortfolio().catch((error) => {
  console.error("Portfolio photos could not be loaded.", error);
  const container =
    document.querySelector("[data-portfolio-gallery]") ||
    document.querySelector("[data-portfolio-cards]");
  if (!container) return;

  const message = document.createElement("p");
  message.className = "gallery-note";
  message.setAttribute("role", "alert");
  message.textContent = "Portfolio photos could not be loaded.";
  message.dataset.fr = "Impossible de charger les photos du portfolio.";
  container.before(message);
  setLanguage(document.documentElement.lang);
});
