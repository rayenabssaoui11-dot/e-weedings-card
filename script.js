// =========================================================
// CONFIGURATION — à personnaliser
// =========================================================
// Format : "AAAA-MM-JJTHH:MM:SS" (heure locale)
const WEDDING_DATE = new Date("2027-06-15T16:00:00");

// =========================================================
// ENVELOPPE D'OUVERTURE
// =========================================================
const envelope = document.getElementById("envelope");
const envelopeOverlay = document.getElementById("envelope-overlay");

function openEnvelope() {
  if (envelope.classList.contains("is-open")) return;
  envelope.classList.add("is-open");

  // Laisse le temps à l'animation (flap + lettre) de se jouer
  setTimeout(() => {
    envelopeOverlay.classList.add("is-hidden");
    document.body.classList.remove("envelope-active");
  }, 1300);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", function (e) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelope();
  }
});
envelope.setAttribute("tabindex", "0");
envelope.setAttribute("role", "button");
envelope.setAttribute("aria-label", "Ouvrir l'enveloppe d'invitation");

// =========================================================
// COMPTE À REBOURS
// =========================================================
function updateCountdown() {
  const now = new Date();
  const diff = WEDDING_DATE - now;

  const countdownEl = document.getElementById("countdown");
  const endedEl = document.getElementById("countdown-ended");

  if (diff <= 0) {
    countdownEl.hidden = true;
    endedEl.hidden = false;
    clearInterval(countdownInterval);
    return;
  }

  const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours   = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("cd-days").textContent    = String(days).padStart(2, "0");
  document.getElementById("cd-hours").textContent   = String(hours).padStart(2, "0");
  document.getElementById("cd-minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("cd-seconds").textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
const countdownInterval = setInterval(updateCountdown, 1000);

// =========================================================
// FORMULAIRE RSVP — envoi automatique et silencieux (Formspree)
// =========================================================
// Ton adresse e-mail ne sera JAMAIS visible dans le code de la page.
// Configuration (2 min, gratuit, sans carte bancaire) :
// 1. Va sur https://formspree.io et crée un compte
// 2. Clique "New Form", donne-lui un nom (ex : "RSVP Mariage")
// 3. Renseigne TON adresse e-mail — c'est là que les réponses arriveront
// 4. Copie l'URL du formulaire (ex : https://formspree.io/f/abcd1234)
// 5. Colle-la ci-dessous
const FORM_ENDPOINT = "https://formspree.io/f/xdarpplr";

const rsvpForm = document.getElementById("rsvp-form");
const rsvpConfirmation = document.getElementById("rsvp-confirmation");
const confirmName = document.getElementById("confirm-name");
const rsvpSubmitBtn = rsvpForm.querySelector(".rsvp-submit");

rsvpForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("rsvp-name").value.trim();
  const email = document.getElementById("rsvp-email").value.trim();
  const attending = document.getElementById("rsvp-attending").value;
  const guests = document.getElementById("rsvp-guests").value;
  const message = document.getElementById("rsvp-message").value.trim();

  if (!name || !email || !attending) return;

  const attendingLabel = attending === "oui" ? "Oui, avec joie !" : "Non, ne pourra pas venir";

  rsvpSubmitBtn.disabled = true;
  rsvpSubmitBtn.textContent = "Envoi...";

  fetch(FORM_ENDPOINT, {
    method: "POST",
    headers: { "Accept": "application/json" },
    body: new URLSearchParams({
      name: name,
      email: email,
      attending: attendingLabel,
      guests: guests,
      message: message || "(aucun message)"
    })
  })
    .then(function (response) {
      if (!response.ok) throw new Error("Envoi échoué");
      confirmName.textContent = name;
      rsvpForm.hidden = true;
      rsvpConfirmation.hidden = false;
    })
    .catch(function (error) {
      console.error("Erreur d'envoi :", error);
      rsvpSubmitBtn.disabled = false;
      rsvpSubmitBtn.textContent = "Envoyer ma réponse";
      alert("Oups, l'envoi a échoué. Réessaie dans un instant.");
    });
});