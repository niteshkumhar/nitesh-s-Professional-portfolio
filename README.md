<div align="center">

# Nitesh Kumhar — Interactive 3D & AI Engineering Portfolio

**MCA (Data Science) · Alliance University, Bengaluru · Computer Vision, ML & AI Workflow Automation**

[Live Portfolio](https://niteshkumharportfolio.netlify.app) · [LinkedIn](https://linkedin.com/in/niteshkumhar14) · [Email](mailto:niteshkumhar898@gmail.com)

</div>

---

## Visual Preview

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Day Mode · 3D Particle Portrait &amp; Orbital Name</strong><br /><br />
      <img src="docs/screenshots/hero-day.png" alt="Portfolio Hero in Day Mode featuring 3D particle portrait of Nitesh Kumhar" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Night Mode · Dynamic Role Orbit &amp; Theme Sync</strong><br /><br />
      <img src="docs/screenshots/hero-night.png" alt="Portfolio Hero in Night Mode featuring MCA Data Science curved 3D typography" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Selected Work Index &amp; Gradual 3D Stage</strong><br /><br />
      <img src="docs/screenshots/work-index.png" alt="Selected Work Index featuring PCB-Sentry AOI, LinkedIn AI Agent, and ColivSync" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Interactive Proof Lab · YOLOv8 Defect Inspector</strong><br /><br />
      <img src="docs/screenshots/interactive-lab.png" alt="Interactive Proof Lab demonstrating YOLOv8 PCB defect detection and confidence slider" width="100%" />
    </td>
  </tr>
</table>

---

## Highlights & Interactive Architecture

- **3D Particle Portrait & Orbital Typography:** Samples a real transparent portrait cutout into thousands of true-color 3D micro-particles on HTML5 Canvas with an opening vortex-to-bust morph, cursor scatter physics, `Vortex Swirl` / `Disperse` modes, and curved 3D orbital lettering (`NITESH KUMHAR` ⇄ `MCA DATA SCIENCE`).
- **Scroll-Reactive Three.js Sculpture:** Built with Three.js (`OrbitControls`, `RoomEnvironment`, `RectAreaLightUniformsLib`), gradually fading into view on scroll without visual clutter and unlocking full 3D camera inspection in **Orbit 3D Sculpture** mode.
- **Day & Night Gallery Modes (`T` Shortcut):** Instant theme switching across DOM tokens, canvas particle contrast, and 3D lighting rigs with `localStorage` persistence.
- **Interactive Proof Lab:**
  - **PCB-Sentry Optical Inspector:** Inspect YOLOv8 bounding detections (`Short`, `Open`, `Spur`, `Mousebite`, `Pin-hole`), toggle pipeline stages (`Raw Scan` → `OpenCV Aligned` → `YOLOv8 Annotated`), and adjust the live confidence threshold slider.
  - **n8n + Gemini Agent Gate:** Step through an opportunity ingestion, Gemini synthesis, and Telegram human-approval workflow simulation.
- **Netlify Forms Contact Integration:** Includes a static form blueprint (`index.html`), URL-encoded `POST` submission, honeypot spam protection, and local receipt persistence (`netlify.toml`).

---

## Featured Projects

| # | Project | Category | Key Result | Tech Stack |
|---|---------|----------|------------|------------|
| 01 | **PCB-Sentry AOI** | Computer Vision | 98% accuracy across 1,500+ DeepPCB pairs | Python, YOLOv8, OpenCV, NumPy, Flask, SQLite |
| 02 | **LinkedIn Autonomous AI Agent** | AI Automation | Dual n8n + Gemini pipelines with Telegram approval gate | n8n, Docker, Gemini API, Telegram Bot, Gmail API |
| 03 | **ColivSync Platform** | Full-Stack | Co-living bookings & automated shared expense splits | Node.js, Express.js, SQLite, JavaScript, Tailwind CSS |
| 04 | **Plant Disease Detection** | Computer Vision | Multi-class CNN leaf pathology classifier | Python, TensorFlow, Keras, CNN |
| 05 | **AI Virtual Assistant** | AI Automation | Voice-controlled NLP intent & live API runner | Python, NLP, Speech Recognition, REST APIs |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **3D & Graphics:** Three.js (`OrbitControls`, `RoomEnvironment`, `RectAreaLightUniformsLib`), Custom Canvas 3D Particle Engine
- **Testing & Quality:** Node built-in test runner (`tsx --test`), strict TypeScript (`tsc --noEmit`)
- **Deployment & Forms:** Netlify (`netlify.toml` + Netlify Forms)

---

## Local Setup & Verification

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Run unit tests (18 tests)
npx --yes tsx --test src/utils/portfolioLogic.test.ts

# Typecheck
npm run lint

# Build production bundle (dist/)
npm run build
```

---

## Deploy Live on Netlify

1. Push this repository (including `docs/screenshots/`, `netlify.toml`, and `index.html`) to GitHub.
2. On **app.netlify.com**, click **Add new site → Import an existing project → GitHub** and select this repository.
3. Netlify reads `netlify.toml` (`npm run build` → `dist/`) and deploys automatically.
4. Open **Forms → Enable form detection** in Netlify (and trigger one redeploy if prompted) so `portfolio-contact` activates, then add an email alert to `niteshkumhar898@gmail.com`.

---

## Showcase on Your GitHub Profile (`<username>/<username>`)

GitHub displays a special **Profile README** at the very top of your GitHub profile page when you create a public repository whose name matches your exact GitHub username (for example, `niteshkumhar14/niteshkumhar14`) with a `README.md` file:

1. Create a public repo named `<your-github-username>` and initialize it with a `README.md`.
2. Add your intro, live Netlify link, and embed your portfolio screenshots directly using the raw URLs from this portfolio repo (or copy `docs/screenshots/hero-day.png` into that profile repo).
3. Pin this portfolio repository under **Customize your pins** and set **About → Website** to your live Netlify URL.

---

## Contact

- **Email:** [niteshkumhar898@gmail.com](mailto:niteshkumhar898@gmail.com)
- **LinkedIn:** [linkedin.com/in/niteshkumhar14](https://linkedin.com/in/niteshkumhar14)
- **Location:** Bengaluru, Karnataka, India
