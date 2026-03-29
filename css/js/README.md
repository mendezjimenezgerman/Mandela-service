# Mandela Service — Landing Page

Web de mediación comercial con análisis de casos potenciado por Claude AI (Anthropic).

## 🗂️ Estructura

```
mandela-service/
├── index.html          # Página principal
├── css/
│   └── styles.css      # Estilos
├── js/
│   └── app.js          # Lógica + integración Claude API
└── README.md
```

## ⚡ Puesta en marcha rápida

### 1. Clonar y abrir

```bash
git clone https://github.com/mendezjimenezgerman/Mandela-service.git
cd Mandela-service
# Abre index.html en tu navegador
```

### 2. Configurar la API Key de Anthropic

Cuando hagas clic en **"Analizar mi caso con IA"** por primera vez, la web te pedirá tu API key de Anthropic.

- Obtén tu key en: https://console.anthropic.com
- La key se guarda solo en el `localStorage` del navegador
- Empieza por `sk-ant-...`

> ⚠️ **Para producción** (sitio público), **no expongas la API key en el frontend**. Ver sección "Producción" más abajo.

## 🚀 Publicar en GitHub Pages

1. Ve a tu repositorio en GitHub
2. **Settings → Pages**
3. Source: `Deploy from a branch`
4. Branch: `main` / `(root)`
5. Guarda. En ~2 minutos tendrás tu web en:
   `https://mendezjimenezgerman.github.io/Mandela-service/`

## 🔒 Producción — API Key segura

Para un sitio público, mueve la llamada a la API a una función serverless:

### Opción A: Netlify Functions

```js
// netlify/functions/analyze.js
exports.handler = async (event) => {
  const { type, desc, amount } = JSON.parse(event.body);
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY, // variable de entorno
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ /* ... */ }),
  });
  const data = await response.json();
  return { statusCode: 200, body: JSON.stringify(data) };
};
```

En `app.js`, cambia la URL del fetch a `/.netlify/functions/analyze`.

### Opción B: Vercel Serverless

Mismo concepto con `api/analyze.js` en la raíz del proyecto.

## ✉️ Formulario de contacto

El formulario de contacto actualmente simula el envío. Para activarlo en producción, conecta con una de estas opciones:

- **[Formspree](https://formspree.io)** — cambia el `action` del form a `https://formspree.io/f/TU_ID`
- **[EmailJS](https://emailjs.com)** — envío directo desde el navegador
- **Backend propio** — endpoint REST en Node/PHP/Python

## 🎨 Personalización

| Elemento | Dónde cambiarlo |
|---|---|
| Nombre / marca | `index.html` — busca "Mandela Service" |
| Colores | `css/styles.css` — variables `:root` |
| Servicios ofrecidos | `index.html` — sección `#servicios` |
| Prompt de análisis IA | `js/app.js` — variable `userMessage` |
| Datos de contacto | `index.html` — footer |
| Año del copyright | `index.html` — footer |

## 📦 Dependencias externas

- [Google Fonts](https://fonts.google.com) — Cormorant Garant + DM Sans
- [Anthropic API](https://docs.anthropic.com) — Claude claude-sonnet-4-20250514

No hay dependencias npm. Todo es HTML/CSS/JS puro.

## 📄 Licencia

Uso privado. Todos los derechos reservados © 2025 Mandela Service.
