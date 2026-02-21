# 1. Project Title
UCB ReWear AI (Circular Fashion Platform)

# 2. Short Project Description
UCB ReWear AI is an emotion-aware, circular fashion Web Application designed to combat fast fashion waste. It utilizes Generative AI to analyze user-uploaded garments, conceptualize sustainable redesigns, and provide an interactive 3D studio for outfit personalization.

# 3. Abstract
The fashion industry is a major contributor to global environmental degradation, driven largely by brief garment lifecycles and a 'throwaway' culture. UCB ReWear AI addresses this ecological challenge by providing a platform that encourages upcycling and circular economy principles. By merging advanced Generative AI with real-time 3D web rendering, the system analyzes existing clothing, assesses its fabric and condition, and dynamically curates sustainable redesign concepts tailored to user-specified moods. The architecture leverages progressive web app (PWA) methodology for cross-platform accessibility, empowering consumers to transform their wardrobes rather than discard them.

# 4. Introduction
As the volume of textile waste continues to rise, traditional recycling methods have proven insufficient. UCB ReWear AI introduces a digital-first approach to sustainable fashion. It operates as an intelligent interface between the consumer and the upcycling process. Users can digitize their existing wardrobe, receive AI-driven styling advice based on their psychological state (mood), and engage in an interactive redesign process. The goal is to extend the lifespan of garments, thereby reducing carbon footprint and water usage associated with fashion consumption.

# 5. Problem Statement
Fast fashion encourages rapid consumption and disposal of clothing, leading to immense textile waste and environmental harm. Consumers often discard garments due to changing trends or minor damages because they lack the creative vision or accessible tools to upcycle them. There is a need for a technological solution that bridges the gap between garment disposal and sustainable fashion by providing automated, intelligent, and visually engaging upcycling recommendations.

# 6. Objectives
- To develop an intelligent platform that promotes circular fashion through digital engagement.
- To utilize Generative AI to analyze clothing fabric, condition, and style from user-uploaded images.
- To map user emotional states (moods) to actionable styling and redesign suggestions.
- To provide a real-time, 3D interactive environment for users to visualize and customize garment transformations.
- To implement Progressive Web App (PWA) standards ensuring seamless, app-like experiences across mobile and desktop devices.
- To track and visualize the ecological impact (e.g., water and CO2 saved) of the user's sustainable choices.

# 7. System Architecture

The system utilizes a modern, decentralized architecture separating the client-side interaction from cloud-based AI processing. The frontend is a Progressive Web App (PWA) built with React and Vite, delivering high-performance UI components and real-time 3D rendering via WebGL. The cognitive layer is driven by the Gemini Cloud API (referred to internally as UCB AI), which processes multimodal inputs (images and text) to return structured JSON data representing design concepts and mood palettes.

```mermaid
graph TD
    A[Client User Interface - React/PWA] -->|User Input & Garment Images| B(Application Logic Layer)
    B -->|API Calls & Context| C{UCB AI Processing Layer}
    C -->|Multimodal Analysis| D[Gemini Vision Model - ReInvent]
    C -->|Semantic Analysis| E[Gemini Text Model - Mood]
    D -->|JSON Concepts & Colors| B
    E -->|JSON Palettes & Styles| B
    B -->|Texture Map Data| F[3D WebGL Engine - Three.js]
    F -->|Real-time Visualization| A
    B -.->|Caching & Offline capabilities| G[Service Worker / Workbox]
```

# 8. Data Flow Diagram (DFD)

### Level 0 (Context Diagram)
```
[User] ==== (Upload Image / Select Mood) ====> (( UCB ReWear System ))
[User] <==== (Redesign Concepts / 3D Model) ==== (( UCB ReWear System ))
(( UCB ReWear System )) ==== (Image Payload / Text Prompt) ====> [ Externally Hosted AI API ]
(( UCB ReWear System )) <==== (Analyzed Attributes / JSON) ==== [ Externally Hosted AI API ]
```

### Level 1 (Detailed Flow)
```
[User] -> (1.0 Interface Input)
(1.0 Interface Input) -[Image/Tokens]-> (2.0 AI Abstraction Layer)
(2.0 AI Abstraction Layer) -[Multimodal Req]-> [Gemini Output Engine]
[Gemini Output Engine] -[Parsed JSON]-> (3.0 Feature Processing)
(3.0 Feature Processing) -[Extracted Hex Codes]-> (4.0 Mood Analysis Module)
(3.0 Feature Processing) -[Garment Dimensions]-> (5.0 3D Texture Mapping)
(4.0 Mood Analysis Module) -> [UI Display View]
(5.0 3D Texture Mapping) -> [WebGL rendering Context]
[WebGL rendering Context] -> [User]
```

# 9. Technology Stack

| Domain | Technology / Tool | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 / Vite | Core component rendering and rapid development environment |
| **Styling** | Tailwind CSS v4 | Utility-first CSS framework for responsive, modern UI design |
| **3D Rendering** | Three.js / React Three Fiber / Drei | Procedural geometry generation and dynamic 3D WebGL material mapping |
| **AI Integration** | `@google/genai` (Gemini API) | Multimodal visual analysis, concept generation, and psychological mood mapping |
| **PWA Infrastructure** | `vite-plugin-pwa` / Workbox | Offline caching, Service Worker generation, installability across OS |
| **Animations** | Framer Motion | Fluid interface transitions and micro-interactions |
| **Routing** | React Router v6 | Client-side navigation and route management |
| **Typography/Icons** | Google Fonts / Material Icons | Visual design system standardization |

# 10. Data / Input Description
The system handles two primary types of input streams:
1. **Multimodal Visual Inputs:** High-resolution Base64 encoded images of user garments captured via camera or selected from device storage. These are appended to complex zero-shot text prompts.
2. **Qualitative User Data:** Emotional state selections (e.g., 'Bold', 'Cozy', 'Pro') passed as contextual variables into semantic AI workflows.

# 11. Model / Core Logic Explanation
The core logic resides in a state-managed React context that ferries data between the UI and the AI boundary layer. The application uses structured prompting to force the underlying LLMs to return strict JSON boundaries representing garment properties.

For 3D visualization, the system eschews heavy external `.gltf` model parsing in favor of procedural meshes instantiated via Three.js. Real-time HTML5 Canvas elements act as dynamic UV textures. When a user changes a color or adds text, the 2D canvas repaints and explicitly updates the `map` property on the `MeshStandardMaterial`, achieving instantaneous 3D visual updates without server roundtrips.

# 12. Training / Execution Flow
*(Pre-Trained Foundation Model Usage)*
This project uses in-context learning applied to a foundation model rather than training a proprietary model.
1. The user provides an input (e.g., selects "Party" mood).
2. The Request Layer injects system instructions dictating a strict JSON output schema, forcing the foundation model to act as a deterministic color palette engine.
3. The response payload is sanitized, parsed, and injected directly into the CSS DOM via React state holding, instantly mutating the application's visual theme.

# 13. Web App / UI Flow
1. **Onboarding / Dashboard:** User views their sustainability metrics.
2. **Input Capture:** User selects the 'ReInvent' flow and takes a photo of an old garment.
3. **Analysis Node:** A loader triggers while the Image is processed for garment type, material, color, and structural integrity.
4. **Concept Selection:** User selects one of three AI-generated structural transformations (e.g., turning jeans into a tote bag).
5. **3D Customizer:** The user enters the full-screen interactive studio. Using radial menus, they manipulate the texture maps (colors, gradients, slogans) on a 3D garment.
6. **Checkout / Delivery:** The virtual blueprint is handed off to a local upcycling facility interface for physical realization.

# 14. Limitations
- **Generative Latency:** Calls to the external AI API are bound by network latency, which can result in 3–6 second waiting bounds during the analysis phase.
- **Procedural Mesh Constrictions:** The 3D customizer utilizes generalized procedural shapes rather than topologically accurate scans of the user's uploaded clothing.
- **Offline AI:** Due to hardware constraints on mobile clients, the core generative processes require an active network connection, even though the application shell operates offline as a PWA.

# 15. Future Enhancements
- Implementation of WebXR for Augmented Reality (AR) Try-On directly within the browser ecosystem.
- Integration of a topological mesh mapping system that morphs the 3D geometry to match the contours of the user's specific uploaded 2D image.
- Expansion of the sustainability dashboard to include peer-to-peer wardrobe swapping and verified carbon credit ledgers.

# 16. How to Run the Project
Ensure you have Node.js 20+ installed.

1. **Clone the repository and install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Configure Environment variables:**
   Create a `.env.local` file in the root directory and add your API key:
   ```env
   VITE_GEMINI_API_KEY="your_api_key_here"
   ```
3. **Run the local development server:**
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:5173`.

4. **Production Build:**
   ```bash
   npm run build
   ```
   To test the PWA features including the Service Worker, serve the production build:
   ```bash
   npm run preview
   ```

# 17. Author / Credits
Developed as an academic software engineering project exploring the intersection of Artificial Intelligence, Computer Graphics, and Sustainability inside edge environments. Core AI APIs provided by Google Cloud.
