const contactForm = document.querySelector("#contact-message-form");

const footerYear = document.querySelector("#footer-year");
if (footerYear) {
  footerYear.textContent = String(new Date().getFullYear());
}

// Prepare a message in the visitor's email app; the visitor sends it there.
if (contactForm) {
  const messageField = contactForm.querySelector('[name="message"]');
  const formStatus = document.querySelector("#contact-form-status");

  const clearStatus = () => {
    formStatus.replaceChildren();
  };

  contactForm.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea")) {
      clearStatus();
    }
  });

  contactForm.addEventListener("submit", (event) => {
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
      formStatus.textContent = "Please complete every field before continuing.";
      emptyField.focus();
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      contactForm.elements.email.focus();
      return;
    }

    const emailAddress = "suleimanabdulmalik784@gmail.com";
    const subject = encodeURIComponent(
      topic ? `Portfolio enquiry: ${topic}` : "Portfolio enquiry",
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nTopic: ${topic}\n\nMessage:\n${message}`,
    );
    const mailtoLink = `mailto:${emailAddress}?subject=${subject}&body=${body}`;

    const retryLink = document.createElement("a");
    retryLink.href = mailtoLink;
    retryLink.target = "_blank";
    retryLink.rel = "noopener noreferrer";
    retryLink.textContent = "Open your email app";
    formStatus.replaceChildren(
      "Your message is prepared, but hasn't been sent. Review it and press Send in your email app. If it didn't open, ",
      retryLink,
      ".",
    );
    retryLink.click();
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
    const desktopDelay = window.matchMedia("(min-width: 761px)").matches;
    target.style.setProperty(
      "--reveal-delay",
      desktopDelay
        ? `${Math.min(revealIndex * 30, 120)}ms`
        : `${Math.min(revealIndex * 90, 360)}ms`,
    );
    target.classList.add("js-reveal");
    revealObserver.observe(target);
  });
}
