# WinkyGeo — Multi-Agent OSINT Geolocation Intelligence Platform

A fullstack agentic geolocation intelligence application powered by **WinkyGeo**. An uploaded photo or video frame is parsed through a parallel multi-agent pipeline to pinpoint coordinates, confidence scores, and a step-by-step verifiable reasoning chain.

---

## ⚡ Agentic Architecture & Pipeline

```mermaid
graph TD
    Upload[Image / Frame Ingestion] --> EXIF[Agent 1: EXIF Metadata exifr]
    
    subgraph Parallel Fast Multimodal Agents
        EXIF --> Visual[Agent 2: Visual Scene Gemini Flash Lite]
        EXIF --> OCR[Agent 3: Multilingual OCR Gemini Flash Lite]
        EXIF --> Sun[Agent 4: Solar & Shadow Modeling SunCalc]
    end

    Visual --> GeoSearch[Agent 5: OSINT GeoSearch Nominatim & Overpass]
    OCR --> GeoSearch
    Sun --> GeoSearch

    GeoSearch --> Satellite[Agent 6: Satellite Matcher ESRI World Imagery]
    Satellite --> Reasoner[Agent 7: AI Lead Reasoner & Ranker]
    Reasoner --> Output[Final Map Pin + Verifiable Evidence Dossier]
```

---

## 🚀 Quickstart

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Create `.env.local` to use your live Google Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
*(If no API key is provided, the application runs with intelligent built-in OSINT heuristics and OpenStreetMap live APIs).*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Stack & Pre-existing Libraries Used

- **Framework**: Next.js 14 (App Router, TypeScript)
- **AI Vision & Reasoning**: Google Gemini 3.1 Flash Lite (`gemini-2.0-flash-lite` / `@google/genai`)
- **Metadata Extraction**: `exifr` (High-speed binary EXIF/IPTC/XMP parser)
- **Solar & Shadow Modeling**: `suncalc` (Azimuth, altitude, and hemisphere validation)
- **Interactive Mapping**: `maplibre-gl` (Vector Dark OSM & ESRI World Imagery satellite tiles)
- **Spatial Synthesis**: OpenStreetMap Nominatim & Overpass Turbo
- **Real-Time Streaming**: Server-Sent Events (SSE) streaming
- **Styling**: Tailwind CSS & Lucide Icons
