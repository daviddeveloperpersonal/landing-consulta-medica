const form = document.querySelector("#booking-form");
const successMessage = document.querySelector("#success-message");
const errorMessage = document.querySelector("#error-message");
const recaptchaMessage = document.querySelector("#recaptcha-message");
const dateInput = document.querySelector("#fecha");
const reserveLink = document.querySelector('a[href="#reservar"]');
const submitButton = form?.querySelector('button[type="submit"]');
const heroImage = document.querySelector(".hero__image img");
const heroImageWrap = document.querySelector(".hero__image");

const now = new Date();
const timezoneOffset = now.getTimezoneOffset() * 60000;
const localDate = new Date(now.getTime() - timezoneOffset).toISOString().slice(0, 10);

if (dateInput) {
  dateInput.min = localDate;
}

if (heroImage && heroImageWrap) {
  heroImage.addEventListener("error", () => {
    heroImageWrap.classList.add("is-missing");
  });

  if (heroImage.complete && heroImage.naturalWidth === 0) {
    heroImageWrap.classList.add("is-missing");
  }
}

if (reserveLink) {
  reserveLink.addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelector("#reservar")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const delay = entry.target.style.getPropertyValue("--step-delay") || "0ms";
        entry.target.style.transitionDelay = delay;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      root: null,
      threshold: 0.16,
      rootMargin: "0px 0px -60px 0px",
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

if (form && successMessage && errorMessage && submitButton) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    errorMessage.style.display = "none";
    recaptchaMessage.style.display = "none";

    const captchaToken = typeof grecaptcha !== "undefined" ? grecaptcha.getResponse() : "";
    if (!captchaToken) {
      recaptchaMessage.style.display = "block";
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";

    try {
      const data = new FormData(form);
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Formspree request failed");
      }

      form.style.display = "none";
      successMessage.style.display = "grid";
    } catch (error) {
      errorMessage.style.display = "block";
      submitButton.disabled = false;
      submitButton.textContent = "Confirmar reserva";
      if (typeof grecaptcha !== "undefined") {
        grecaptcha.reset();
      }
    }
  });
}
