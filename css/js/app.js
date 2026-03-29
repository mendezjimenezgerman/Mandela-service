// ============================================================
//  MANDELA SERVICE — app.js
//  Conexión con Anthropic Claude API para análisis de casos
// ============================================================

// ---- CONFIGURACIÓN ----
// La API key se guarda en localStorage (solo para uso personal/demo).
// Para producción, mueve la llamada a una función serverless (Netlify/Vercel).
const ANTHROPIC_MODEL = "claude-sonnet-4-20250514";
const API_ENDPOINT = "https://api.anthropic.com/v1/messages";

// ---- SCROLL ANIMATIONS ----
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".animate-in").forEach((el) => observer.observe(el));

// ---- NAV SCROLL ----
const nav = document.getElementById("nav");
window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 60);
});

// ---- MOBILE MENU ----
const burger = document.getElementById("burger");
const navLinks = document.querySelector(".nav__links");
burger.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});
navLinks.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => navLinks.classList.remove("open"));
});

// ============================================================
//  CLAUDE API — ANÁLISIS DE CASOS
// ============================================================

function getApiKey() {
  return localStorage.getItem("mandela_api_key");
}

function saveApiKey() {
  const key = document.getElementById("apiKeyInput").value.trim();
  if (!key.startsWith("sk-ant-")) {
    alert("Introduce una API key válida de Anthropic (empieza por sk-ant-)");
    return;
  }
  localStorage.setItem("mandela_api_key", key);
  closeModal();
  // Retry analysis if there was a pending request
  analyzeCase();
}

function closeModal() {
  document.getElementById("configModal").style.display = "none";
}

async function analyzeCase() {
  const type = document.getElementById("caseType").value;
  const desc = document.getElementById("caseDesc").value.trim();
  const amount = document.getElementById("caseAmount").value.trim();

  // Validations
  if (!type) {
    alert("Por favor, selecciona el tipo de conflicto.");
    return;
  }
  if (desc.length < 40) {
    alert("Por favor, describe el caso con un poco más de detalle (mínimo 40 caracteres).");
    return;
  }

  // Check API key
  const apiKey = getApiKey();
  if (!apiKey) {
    document.getElementById("configModal").style.display = "flex";
    return;
  }

  // Show loader
  const btn = document.getElementById("analyzeBtn");
  const btnText = document.getElementById("btnText");
  const btnLoader = document.getElementById("btnLoader");
  btn.disabled = true;
  btnText.style.display = "none";
  btnLoader.style.display = "inline-block";

  // Build prompt
  const typeLabels = {
    socios: "Conflicto entre socios",
    proveedor: "Disputa con proveedor/cliente",
    contrato: "Renegociación de contrato",
    franquicia: "Conflicto franquiciador-franquiciado",
    deuda: "Impago / deuda comercial",
    internacional: "Conflicto de comercio internacional",
    otro: "Otro tipo de conflicto",
  };

  const userMessage = `
Soy un especialista en mediación comercial. Un potencial cliente me ha enviado la siguiente consulta:

TIPO DE CONFLICTO: ${typeLabels[type] || type}
DESCRIPCIÓN: ${desc}
${amount ? `IMPORTE EN JUEGO: ${amount}` : ""}

Por favor, elabora un análisis preliminar profesional que incluya:

1. **Diagnóstico del conflicto**: Qué tipo de disputa es y cuáles son los elementos clave.
2. **Viabilidad de la mediación**: Por qué la mediación comercial es (o no es) la mejor vía.
3. **Puntos críticos a tratar**: Los 3-4 aspectos más importantes que deberán abordarse en la mediación.
4. **Beneficios concretos**: Qué puede ganar el cliente eligiendo mediación frente al litigio judicial en este caso específico.
5. **Siguiente paso recomendado**: Qué debería hacer el cliente a continuación.

Responde en español, con tono profesional pero cercano. Usa el formato con los números y negrita tal como te lo pido. Máximo 350 palabras.
`.trim();

  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: 800,
        messages: [{ role: "user", content: userMessage }],
        system:
          "Eres un experto mediador comercial con 15 años de experiencia en resolución de conflictos empresariales en España. Das análisis concisos, prácticos y orientados a la acción.",
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      if (response.status === 401) {
        localStorage.removeItem("mandela_api_key");
        throw new Error("API key inválida. Por favor, revisa tu clave de Anthropic.");
      }
      throw new Error(err.error?.message || `Error ${response.status}`);
    }

    const data = await response.json();
    const analysis = data.content?.[0]?.text || "No se pudo obtener un análisis.";

    // Display result
    const formattedText = formatAnalysis(analysis);
    document.getElementById("aiContent").innerHTML = formattedText;
    document.getElementById("caseForm").style.display = "none";
    const resultEl = document.getElementById("aiResult");
    resultEl.style.display = "block";
    resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    alert("Error al analizar el caso: " + error.message);
  } finally {
    btn.disabled = false;
    btnText.style.display = "inline";
    btnLoader.style.display = "none";
  }
}

function formatAnalysis(text) {
  // Convert markdown-ish formatting to HTML
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br/>")
    .replace(/^/, "<p>")
    .replace(/$/, "</p>");
}

function resetForm() {
  document.getElementById("caseForm").style.display = "block";
  document.getElementById("aiResult").style.display = "none";
  document.getElementById("caseType").value = "";
  document.getElementById("caseDesc").value = "";
  document.getElementById("caseAmount").value = "";
}

// ============================================================
//  FORMULARIO DE CONTACTO
// ============================================================

function submitContact(e) {
  e.preventDefault();
  // In production: replace with your backend endpoint or Formspree/EmailJS
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");

  // Simulate submission
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Enviando...";

  setTimeout(() => {
    form.reset();
    btn.disabled = false;
    btn.textContent = "Enviar solicitud";
    success.style.display = "block";
    setTimeout(() => (success.style.display = "none"), 5000);
  }, 1200);
}
