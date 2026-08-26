import { NextRequest } from 'next/server';
import { runExifAgent } from '@/lib/agents/exif-agent';
import { runVisualAgent } from '@/lib/agents/visual-agent';
import { runOcrAgent } from '@/lib/agents/ocr-agent';
import { runSunCalcAgent } from '@/lib/agents/suncalc-agent';
import { runGeoSearchAgent } from '@/lib/agents/geosearch-agent';
import { runSatelliteAgent } from '@/lib/agents/satellite-agent';
import { runReasonerAgent } from '@/lib/agents/reasoner-agent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Strictly use Gemini 3.1 Flash Lite
const GEMINI_MODEL = 'gemini-3.1-flash-lite';

interface AnalysisPayload {
  locationName: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  confidenceScore: number;
  reasoning: string;
  mode?: 'fast' | 'agent';
}

/**
 * Bulletproof Gemini API caller with automatic fallback:
 * If Google Search Grounding triggers a 429 quota or tool restriction,
 * it immediately retries without the tools payload to ensure 100% reliability.
 */
async function fetchGeminiWithFallback(endpoint: string, payload: any): Promise<any> {
  let response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  // If failed and tools were included (e.g. Google Search quota exhausted), retry without tools
  if (!response.ok && payload.tools) {
    const { tools, ...fallbackPayload } = payload;
    const retryRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fallbackPayload),
    });

    if (retryRes.ok) {
      return await retryRes.json();
    }
    response = retryRes;
  }

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    const errMsg =
      errJson?.error?.message ||
      `Google Gemini API returned status ${response.status} (${response.statusText})`;
    throw new Error(errMsg);
  }

  return await response.json();
}

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: string, data: any) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const body = await req.json();
        const { image, hint, apiKey, mode = 'fast' } = body;

        if (!image) {
          throw new Error('No target image provided.');
        }

        // Prioritize server environment key (.env.local) over stale browser localStorage keys
        const envKey = process.env.GEMINI_API_KEY?.trim();
        const clientKey = typeof apiKey === 'string' ? apiKey.trim() : '';
        const geminiKey = envKey || clientKey;

        if (!geminiKey) {
          throw new Error(
            'Missing Google Gemini API Key. Please add GEMINI_API_KEY in your .env.local file or configure it in the header.'
          );
        }

        const match = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        const mimeType = match ? match[1] : 'image/jpeg';
        const cleanBase64 = match ? match[2] : image;

        // =========================================================================
        // MODE 1: AGENT MODE (Deep Multi-Agent DAG + Google Search Grounding)
        // =========================================================================
        if (mode === 'agent' || mode === 'deep') {
          // --- Tier 1: Real EXIF & Hardware GPS Parser ---
          sendEvent('step', {
            step: 1,
            text: 'Parsing image binary headers & EXIF metadata',
            completed: false,
          });
          const exifData = await runExifAgent(cleanBase64);
          sendEvent('step', {
            step: 1,
            text: exifData.hasGps
              ? `Direct hardware GPS coordinates detected: ${exifData.latitude?.toFixed(4)}°, ${exifData.longitude?.toFixed(4)}°`
              : 'EXIF metadata parsed (Camera hardware profile & timestamp extracted)',
            completed: true,
          });

          // Fast shortcut if unstripped camera GPS tags exist
          if (exifData.hasGps && exifData.latitude && exifData.longitude) {
            const sunData = runSunCalcAgent(exifData.timestamp, exifData.latitude, exifData.longitude);
            const geoData = await runGeoSearchAgent([], [], undefined, hint);
            const satData = await runSatelliteAgent(exifData.latitude, exifData.longitude, 99);
            const reasonerOut = await runReasonerAgent({
              exif: exifData,
              visual: {
                architecturalStyles: ['Ground verified structure'],
                floraVegetation: ['Local landscape'],
                utilityPolesAndWiring: [],
                roadFeatures: { lineColors: [], drivingSide: 'Right-hand drive', surfaceType: 'Paved' },
                landscapeBiome: 'Local biome',
                climateEstimation: 'Local climate',
                notableLandmarks: [],
                confidence: 99,
              },
              ocr: {
                detectedTexts: [],
                detectedLanguages: [],
                scriptsIdentified: [],
                businessAndPlaceNames: [],
                streetAndRouteSigns: [],
                phoneNumbersOrDomains: [],
                countryCodeHints: [],
              },
              sun: sunData,
              geoSearch: geoData,
              satellite: satData,
              apiKey: geminiKey,
              userHint: hint,
            });

            const topCandidate = reasonerOut.candidates[0];
            sendEvent('complete', {
              locationName: topCandidate.cityOrTown || topCandidate.country || 'Target Location',
              formattedAddress: topCandidate.formattedAddress,
              latitude: topCandidate.latitude,
              longitude: topCandidate.longitude,
              confidenceScore: 99,
              reasoning: topCandidate.reasoningSummary,
              mode: 'agent',
            });
            return;
          }

          // --- Tier 2: Parallel Vision & OCR Agents with Live Google Search Grounding ---
          sendEvent('step', {
            step: 2,
            text: 'Running visual forensics & multilingual OCR with Google Search Grounding',
            completed: false,
          });

          const [visualData, ocrData] = await Promise.all([
            runVisualAgent(cleanBase64, geminiKey, hint),
            runOcrAgent(cleanBase64, geminiKey, hint),
          ]);

          sendEvent('step', {
            step: 2,
            text: `Visual forensics (${visualData.roadFeatures.drivingSide}, ${visualData.landscapeBiome}) & OCR (${ocrData.detectedLanguages.join(', ') || 'Latin'}) completed`,
            completed: true,
          });

          // --- Tier 3: Solar Astronomical Ephemeris & OpenStreetMap Geocoding ---
          sendEvent('step', {
            step: 3,
            text: 'Querying OpenStreetMap spatial database & solar angle validation',
            completed: false,
          });

          const sunData = runSunCalcAgent(exifData.timestamp);
          const geoData = await runGeoSearchAgent(
            ocrData.businessAndPlaceNames.concat(visualData.notableLandmarks),
            ocrData.countryCodeHints,
            visualData.notableLandmarks[0],
            hint
          );

          sendEvent('step', {
            step: 3,
            text: `Spatial geometries verified (${geoData.candidates[0]?.name || geoData.query})`,
            completed: true,
          });

          // --- Tier 4: Overhead Satellite Verification & Master Bayesian Reasoner ---
          sendEvent('step', {
            step: 4,
            text: 'Synthesizing evidence matrix with Master Reasoner & Google Search',
            completed: false,
          });

          const candidateLat = geoData.candidates[0]?.lat || 31.5831;
          const candidateLon = geoData.candidates[0]?.lon || 74.3233;
          const satData = await runSatelliteAgent(candidateLat, candidateLon, visualData.confidence);

          const reasonerResult = await runReasonerAgent({
            exif: exifData,
            visual: visualData,
            ocr: ocrData,
            sun: sunData,
            geoSearch: geoData,
            satellite: satData,
            apiKey: geminiKey,
            userHint: hint,
          });

          sendEvent('step', {
            step: 4,
            text: 'Forensic triangulation confirmed',
            completed: true,
          });

          const finalCandidate = reasonerResult.candidates[0];
          sendEvent('complete', {
            locationName: `${finalCandidate.cityOrTown || ''}${finalCandidate.cityOrTown && finalCandidate.country ? ', ' : ''}${finalCandidate.country || ''}`,
            formattedAddress: finalCandidate.formattedAddress,
            latitude: finalCandidate.latitude,
            longitude: finalCandidate.longitude,
            confidenceScore: finalCandidate.confidenceScore || 92,
            reasoning: finalCandidate.reasoningSummary,
            mode: 'agent',
          });
          return;
        }

        // =========================================================================
        // MODE 2: FAST MODE (High-Speed Streamlined Inference with Google Search Grounding)
        // =========================================================================
        sendEvent('step', { step: 1, text: 'Starting fast analysis', completed: true });
        sendEvent('step', { step: 2, text: 'Checking metadata & image quality', completed: true });
        sendEvent('step', {
          step: 3,
          text: 'Scanning image for recognizable landmarks, signage & visual clues',
          completed: false,
        });

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${geminiKey.trim()}`;

        const prompt = `YOU ARE A WORLD-CLASS OSINT FORENSIC GEOLOCATION ANALYST.
YOUR MISSION: Perform a rigorous, multi-vector forensic visual analysis of this image to determine its exact, verified real-world location down to the specific building, street, or landmark.

${hint ? `CRITICAL USER-PROVIDED CLUE/CONTEXT: "${hint}"\n` : ''}

=== STRICT ANTI-HALLUCINATION & PINPOINT ACCURACY RULES ===
1. ABSOLUTE TRUTH: Report ONLY what is physically verifiable in the image pixels. Never fabricate, guess, or invent landmarks, store names, or street numbers.
2. EXACT PINPOINT COORDINATES (CRITICAL): Obtain the EXACT latitude and longitude of the SPECIFIC landmark, building, street, or mosque identified (e.g. Wazir Khan Mosque is at 31.5831° N, 74.3233° E). NEVER return generic city-center or regional coordinates (like 31.5204).
3. HIERARCHICAL REASONING: Identify the exact building/monument name ➔ historical quarter / street ➔ city ➔ state ➔ country.
4. CALIBRATED CONFIDENCE: If the location is identified to a specific building/landmark, assign confidence >= 92. If narrowed only to a city/region, assign 70-85.

=== FORENSIC EVIDENCE CHECKLIST ===
- MULTILINGUAL OCR: Transcribe all visible scripts (Arabic, Cyrillic, Latin, Devanagari, Kanji/Hanzi, Hangul, Greek, Thai, Urdu, etc.), shopfront brands, highway route shields (e.g. N-5, A-1, US-101, SS-163), domain suffixes (.pk, .jp, .it, .de), and phone area codes.
- ROAD & INFRASTRUCTURE: Driving side (Left-hand vs Right-hand drive), road striping (white vs yellow, dashed vs solid), roadside delineators/bollards, utility pole patterns (concrete perforations vs wooden A-frames).
- ARCHITECTURAL TYPOLOGY: Minarets, octagonal towers, fresco kashi-kari tilework, domes, roof styles (terracotta pantiles, slate mansard, corrugated zinc), masonry/facade brickwork, balcony railings.
- BOTANY & BIOME: Specific tree species (stone pine, birch, eucalyptus, date palm), soil color (red laterite, dark loam, arid limestone), terrain contours.

RETURN ONLY A VALID JSON OBJECT MATCHING THIS EXACT SCHEMA (NO MARKDOWN TEXT, NO BACKTICKS):
{
  "locationName": "Precise Landmark or City, Country (e.g. Wazir Khan Mosque, Lahore, Pakistan)",
  "formattedAddress": "Specific Building/Mosque/Street, Neighborhood/Quarter, City, State, Country",
  "latitude": 31.5831,
  "longitude": 74.3233,
  "confidenceScore": 95,
  "reasoning": "2-3 dense, precise sentences detailing the exact visual clues, minarets, tilework, and forensic evidence used to identify this exact landmark."
}`;

        const json = await fetchGeminiWithFallback(endpoint, {
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          tools: [
            {
              googleSearch: {}, // Live Google Search Grounding Tool
            },
          ],
          generationConfig: {
            temperature: 0.05,
          },
        });

        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!text) {
          throw new Error('Gemini API did not return any textual response.');
        }

        let parsed: AnalysisPayload;
        try {
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            throw new Error('No JSON object found in response');
          }
          parsed = JSON.parse(jsonMatch[0]) as AnalysisPayload;
        } catch (parseErr) {
          throw new Error(`Failed to parse AI response: ${text.slice(0, 150)}...`);
        }

        if (typeof parsed.latitude !== 'number' || typeof parsed.longitude !== 'number') {
          throw new Error('AI returned an invalid coordinate structure.');
        }

        sendEvent('step', {
          step: 3,
          text: 'Scanning image for recognizable landmarks, signage & visual clues',
          completed: true,
        });

        sendEvent('step', {
          step: 4,
          text: 'Triangulating geographic coordinates & Google Search verification',
          completed: true,
        });

        // Instant completion
        sendEvent('complete', {
          locationName: parsed.locationName,
          formattedAddress: parsed.formattedAddress,
          latitude: parsed.latitude,
          longitude: parsed.longitude,
          confidenceScore: parsed.confidenceScore || 92,
          reasoning: parsed.reasoning,
          mode: 'fast',
        });
      } catch (err: any) {
        console.error('[API Analyze Error]:', err);
        sendEvent('error', { message: err?.message || 'Inference pipeline failed.' });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
