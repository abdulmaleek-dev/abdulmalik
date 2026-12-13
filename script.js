const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = themeToggle?.querySelector("i");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const themeStorageKey = "maleek-theme";
let savedTheme;

try {
  savedTheme = window.localStorage.getItem(themeStorageKey);
} catch (error) {
  console.warn("The saved color theme could not be read.", error);
}

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle?.setAttribute("aria-pressed", String(isDark));
  themeToggle?.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} mode`,
  );
  themeToggle?.setAttribute(
    "title",
    `Switch to ${isDark ? "light" : "dark"} mode`,
  );
  themeIcon?.classList.toggle("fa-moon", !isDark);
  themeIcon?.classList.toggle("fa-sun", isDark);
  themeColorMeta?.setAttribute("content", isDark ? "#171719" : "#ffffff");
};

applyTheme(savedTheme === "dark" ? "dark" : "light");

themeToggle?.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);

  try {
    window.localStorage.setItem(themeStorageKey, nextTheme);
  } catch (error) {
    console.warn("The color theme preference could not be saved.", error);
  }
});

const contactForm = document.querySelector("#contact-message-form");

const footerYear = document.querySelector("#footer-year");
if (footerYear) {
  footerYear.textContent = String(new Date().getFullYear());
}

const statCounters = Array.from(
  document.querySelectorAll(".portfolio-stat strong"),
)
  .map((element) => {
    const match = element.textContent.trim().match(/^(\d+)(.*)$/);
    return match
      ? { element, target: Number(match[1]), suffix: match[2] }
      : null;
  })
  .filter(Boolean);

if (
  statCounters.length > 0 &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const duration = 3000;
  const statsBand = document.querySelector(".portfolio-stats-band");
  let hasStarted = false;

  const startStatCounters = () => {
    if (hasStarted) return;
    hasStarted = true;
    const startTime = performance.now();

    const updateStatCounters = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);

      statCounters.forEach(({ element, target, suffix }, index) => {
        const rollingNumber =
          Math.floor((currentTime - startTime) / 120) + index;
        const displayedNumber =
          progress === 1 ? target : (rollingNumber % 9) + 1;
        element.textContent = `${displayedNumber}${suffix}`;
      });

      if (progress < 1) {
        window.requestAnimationFrame(updateStatCounters);
      }
    };

    window.requestAnimationFrame(updateStatCounters);
  };

  if ("IntersectionObserver" in window && statsBand) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startStatCounters();
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    statsObserver.observe(statsBand);
  } else {
    startStatCounters();
  }
}

// Prepare a message in the visitor's email app; the visitor sends it there.
if (contactForm) {
  const messageField = contactForm.querySelector('[name="message"]');
  const messageCharacterCount = contactForm.querySelector(
    ".message-character-count",
  );
  const formStatus = document.querySelector("#contact-form-status");
  const submitButton = contactForm.querySelector(".form-button");
  let successResetTimer;

  const updateMessageCharacterCount = () => {
    messageCharacterCount.textContent = `${messageField.value.length}/${messageField.maxLength}`;
  };

  updateMessageCharacterCount();

  const clearStatus = () => {
    formStatus.replaceChildren();
    formStatus.className = "contact-form-status";
    contactForm.classList.remove("is-error", "is-success");
    window.clearTimeout(successResetTimer);
    submitButton?.classList.remove("is-success");
    if (submitButton) submitButton.textContent = "Send message";
  };

  contactForm.addEventListener(
    "invalid",
    (event) => {
      showError("Please complete every field before continuing.", event.target);
    },
    true,
  );

  const showError = (message, field) => {
    formStatus.className = "contact-form-status is-error";
    formStatus.textContent = message;
    contactForm.classList.remove("is-error");
    void contactForm.offsetWidth;
    contactForm.classList.add("is-error");
    field?.focus();
  };

  const celebrate = () => {
    contactForm.classList.remove("is-success");
    void contactForm.offsetWidth;
    contactForm.classList.add("is-success");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#800000", "#d4a72c", "#25d366", "#ffffff"];
    for (let index = 0; index < 18; index += 1) {
      const piece = document.createElement("span");
      piece.className = "contact-confetti";
      piece.style.setProperty("--confetti-x", `${(Math.random() - 0.5) * 180}px`);
      piece.style.setProperty("--confetti-y", `${55 + Math.random() * 85}px`);
      piece.style.setProperty("--confetti-delay", `${Math.random() * 0.12}s`);
      piece.style.setProperty("--confetti-color", colors[index % colors.length]);
      piece.style.setProperty("--confetti-rotate", `${Math.round(Math.random() * 360)}deg`);
      contactForm.append(piece);
      piece.addEventListener("animationend", () => piece.remove(), { once: true });
    }
  };

  contactForm.addEventListener("input", (event) => {
    if (event.target === messageField) updateMessageCharacterCount();
    if (event.target.matches("input, textarea")) {
      clearStatus();
    }
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = contactForm.elements.name.value.trim();
    const email = contactForm.elements.email.value.trim();
    const topic = contactForm.elements.topic.value.trim();
    const message = messageField.value.trim();

    const emptyField = [
      [contactForm.elements.name, name],
      [contactForm.elements.email, email],
      [messageField, message],
    ].find(([, value]) => !value)?.[0];

    if (emptyField) {
      showError("Please complete every field before continuing.", emptyField);
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      showError("Please enter a valid email address.", contactForm.elements.email);
      return;
    }

    formStatus.replaceChildren();
    formStatus.className = "contact-form-status";
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const responseText = await response.text();
      let result;
      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          "The contact service is unavailable. Please try again later.",
        );
      }

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Unable to send your message.");
      }

      contactForm.reset();
      if (submitButton) {
        window.clearTimeout(successResetTimer);
        submitButton.disabled = false;
        submitButton.classList.add("is-success");
        submitButton.innerHTML =
          '<span aria-hidden="true"><i class="fa-solid fa-check"></i></span><span>Message sent</span>';
        successResetTimer = window.setTimeout(() => {
          submitButton.classList.remove("is-success");
          submitButton.textContent = "Send message";
        }, 2600);
      }
      celebrate();
    } catch (error) {
      const errorMessage =
        error instanceof TypeError
          ? "The contact service could not be reached. Please try again later."
          : error.message || "Unable to send your message.";
      showError(errorMessage);
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send message";
      }
    }
  });
}

// Keep the mobile menu easy to dismiss with a link, outside click, or Escape.
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  const closeMenu = ({ restoreFocus = false } = {}) => {
    menuButton.classList.remove("is-open");
    navLinks.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    if (restoreFocus) menuButton.focus();
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
      return;
    }

    menuButton.classList.add("is-open");
    navLinks.classList.add("is-open");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close navigation");
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      menuButton.getAttribute("aria-expanded") === "true" &&
      !event.target.closest("header")
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuButton.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu({ restoreFocus: true });
    }
  });
}

// Highlight the current section and reveal content as it enters the viewport.
const pageSections = document.querySelectorAll(".page-section[id]");
const sectionLinks = new Map(
  [...pageSections]
    .map((section) => [
      section.id,
      navLinks?.querySelector(`a[href="#${section.id}"]`),
    ])
    .filter(([, link]) => link),
);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort(
          (a, b) =>
            Math.abs(a.boundingClientRect.top - window.innerHeight * 0.35) -
            Math.abs(b.boundingClientRect.top - window.innerHeight * 0.35),
        )[0];

      if (!visibleSection) return;

      sectionLinks.forEach((link) => link.removeAttribute("aria-current"));
      sectionLinks
        .get(visibleSection.target.id)
        ?.setAttribute("aria-current", "page");
    },
    { rootMargin: "-25% 0px -60% 0px" },
  );

  pageSections.forEach((section) => sectionObserver.observe(section));

  const revealTargets = document.querySelectorAll(
    ".about-section, .project-card-preview, .certificate-slot, .contact-form, .social-section",
  );
  const revealIndexes = new Map();
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );

  revealTargets.forEach((target) => {
    const parent = target.parentElement;
    const revealIndex = revealIndexes.get(parent) ?? 0;
    revealIndexes.set(parent, revealIndex + 1);
    target.style.setProperty(
      "--reveal-delay",
      `${Math.min(revealIndex * 30, 120)}ms`,
    );
    target.classList.add("js-reveal");
    revealObserver.observe(target);
  });
}
