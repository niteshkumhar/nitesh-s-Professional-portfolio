# Nitesh Kumhar — Interactive 3D & Particle Portfolio

An interactive, motion-driven portfolio built for **Nitesh Kumhar** — MCA (Data Science) student at **Alliance University, Bengaluru**, focused on **Computer Vision**, **Machine Learning**, **Autonomous AI Workflows**, and **Full-Stack Engineering**.

---

## Key Features

- **3D Particle Portrait Bust & Orbital Typography**
  - Samples a real cutout portrait into thousands of true-color 3D micro-particles on HTML5 Canvas with a vortex-to-bust opening morph, cursor scatter wave, swirl/disperse modes, and curved 3D orbital typography (`NITESH KUMHAR` ⇄ `MCA DATA SCIENCE`).
- **Scroll-Reactive WebGL 3D Sculpture Stage**
  - Custom Three.js kinetic ribbon, prism core, wireframe lattice, and orbital architectural slabs that gradually reveal on scroll and unlock full `OrbitControls` exploration in **Orbit 3D Sculpture** focus mode.
- **Day & Night Editorial Theme (`T` Shortcut)**
  - Seamless switching between warm gallery **Day** mode and obsidian **Night** mode with synchronized WebGL scene lighting, particle rendering, and `localStorage` persistence.
- **Interactive Proof Lab**
  - **PCB-Sentry Optical Inspector:** Inspect YOLOv8 bounding detections (`Short`, `Open`, `Spur`, `Mousebite`, `Pin-hole`), toggle pipeline stages (`Raw Scan` → `OpenCV Aligned` → `YOLOv8 Annotated`), and tune a live confidence threshold slider.
  - **n8n + Gemini Agent Gate:** Step through a simulated opportunity ingestion, Gemini synthesis, and human-in-the-loop Telegram approval workflow.
- **Selected Work Index & Case Study Modals**
  - Filterable engineering builds with deep-dive problem/architecture breakdowns and built-in **Resume PDF** viewer (`Nitesh Kumhar`).
- **Netlify Forms Ready Contact System**
  - Client-side validation, spam honeypot protection, local session backup, and preconfigured `portfolio-contact` form handling for zero-backend live submissions on Netlify.

---

## Featured Projects

| # | Project | Category | Highlight | Stack |
|---|---------|----------|-----------|-------|
| 01 | **PCB-Sentry AOI** | Computer Vision | 98% accuracy across 1,500+ DeepPCB pairs | Python, YOLOv8, OpenCV, NumPy, Flask, SQLite |
| 02 | **LinkedIn Autonomous AI Agent** | AI Automation | Dual n8n + Gemini workflows with Telegram gate | n8n, Docker, Gemini API, Telegram Bot, Gmail API |
| 03 | **ColivSync Platform** | Full-Stack | Co-living bookings & automated expense splits | Node.js, Express.js, SQLite, JavaScript, Tailwind CSS |
| 04 | **Plant Disease Detection** | Computer Vision | Multi-class CNN crop leaf classifier | Python, TensorFlow, Keras, CNN |
| 05 | **AI Virtual Assistant** | AI Automation | Voice-controlled NLP command & API runner | Python, NLP, Speech Recognition, REST APIs |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **3D & Graphics:** Three.js (`OrbitControls`, `RoomEnvironment`, `RectAreaLightUniformsLib`), Custom 2D/3D Canvas Particle Engine
- **Testing & Quality:** Node built-in test runner (`tsx --test`), TypeScript strict typecheck (`tsc --noEmit`)
- **Hosting & Forms:** Netlify (`netlify.toml` + Netlify Forms)

---

## Local Development

### Prerequisites

- Node.js 20+ and npm

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:3000)
npm run dev
```

### Build, Typecheck & Unit Tests

```bash
# Run decoupled unit tests (18 tests covering logic, portrait engine & form encoding)
npx --yes tsx --test src/utils/portfolioLogic.test.ts

# Typecheck
npm run lint

# Production build (outputs to dist/)
npm run build
```

---

## Deploying to Netlify (with Live Contact Form)

This repository includes `netlify.toml` and static form detection in `index.html` out of the box:

1. Push this project to a GitHub repository.
2. In **Netlify**, select **Add new site → Import an existing project → GitHub** and choose your repository.
3. Keep the detected build settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. After the first deploy, open **Forms → Enable form detection** in your Netlify dashboard (and trigger one redeploy if prompted) so `portfolio-contact` becomes active.
5. Under **Site configuration → Notifications → Form submission notifications**, add an email notification to receive inquiries directly in your inbox.

---

## Project Structure

```text
├── index.html                        # HTML shell, SEO tags & Netlify Forms blueprint
├── netlify.toml                      # Build command, publish directory & SPA redirects
├── public/assets/aistudio/           # Cutout portrait image & downloadable resume PDF
└── src/
    ├── App.tsx                       # Main portfolio layout, sections & contact form
    ├── components/
    │   ├── InteractivePortrait.tsx   # Canvas 3D particle portrait & curved orbital text
    │   ├── SpatialStage.tsx          # Scroll-reactive Three.js background stage
    │   ├── InteractiveLab.tsx        # YOLOv8 PCB & n8n/Gemini interactive demos
    │   ├── KineticProjectIndex.tsx   # Filterable project showcase with 3D tilt cards
    │   ├── StageControlDock.tsx      # 3D formation & focus-mode controls
    │   ├── CaseStudyModal.tsx        # Detailed project architecture modal
    │   ├── ResumeModal.tsx           # Embedded Resume PDF preview & download modal
    │   └── Navbar.tsx                # Top navigation & Day/Night theme toggle
    ├── three/
    │   └── buildKineticSculpture.ts  # Three.js sculpture geometry & material setup
    ├── data/
    │   └── portfolioData.ts          # Profile, projects, skills, education & metrics
    └── utils/
        ├── particlePortraitEngine.ts # Cutout sampling, 3D projection & orbit state math
        ├── portfolioLogic.ts         # Filters, validation, scroll visibility & form encoder
        └── portfolioLogic.test.ts    # Unit test suite
```

---

## Contact

- **Name:** Nitesh Kumhar
- **Location:** Bengaluru, Karnataka, India
- **Email:** [niteshkumhar898@gmail.com](mailto:niteshkumhar898@gmail.com)
- **LinkedIn:** [linkedin.com/in/niteshkumhar14](https://linkedin.com/in/niteshkumhar14)
