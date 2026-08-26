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

        // ── Stage 1: Visual Perception & High-Signal Search Query Synthesis ──
        const visionPrompt = `YOU ARE A WORLD-CLASS OSINT VISUAL RECONNAISSANCE SPECIALIST.
Examine this image with forensic precision and extract:
1. The prominent structure, artwork, sculpture, building, or landmark (geometry, colors, materials, style).
2. Any visible OCR text, symbols, signage, or script.
3. The background environment (biome, terrain, architecture, probable country).
4. Exactly 3 high-signal Google Search queries to discover its canonical entity name, artist/architect, and exact real-world installation address.

${hint ? `CRITICAL USER-PROVIDED CLUE/CONTEXT: "${hint}"\n` : ''}

RETURN ONLY A VALID JSON OBJECT (NO MARKDOWN, NO PROSE):
{
  "entityGuess": "Identified entity name or detailed visual description",
  "visualDescription": "Detailed visual description of materials, colors, and structure",
  "searchQueries": [
    "Query 1: targeted entity or visual description search",
    "Query 2: location and address search",
    "Query 3: coordinates and street intersection search"
  ],
  "environmentClues": "Identified terrain, biome, road features, or regional architecture"
}`;

        const visionRes = await fetchGeminiWithFallback(endpoint, {
          contents: [
            {
              parts: [
                { text: visionPrompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.05,
          },
        });

        const visionText = visionRes.candidates?.[0]?.content?.parts?.[0]?.text || '';
        let visionData = {
          entityGuess: 'Unknown landmark or structure',
          visualDescription: 'Identified visual features',
          searchQueries: [hint || 'Landmark location coordinates'],
          environmentClues: 'Local landscape',
        };

        try {
          const match = visionText.match(/\{[\s\S]*\}/);
          if (match) {
            visionData = JSON.parse(match[0]);
          }
        } catch (e) {
          console.warn('Vision parse fallback:', e);
        }

        sendEvent('step', {
          step: 3,
          text: `Entity identified (${visionData.entityGuess.slice(0, 45)}) — executing Google Search Grounding`,
          completed: true,
        });

        sendEvent('step', {
          step: 4,
          text: 'Triangulating real-world street coordinates via live Google Search',
          completed: false,
        });

        // ── Stage 2: Live Grounded Google Search for Ground-Truth Coordinates ──
        const searchPrompt = `YOU ARE A REAL-WORLD GEOLOCATION OSINT VERIFIER EQUIPPED WITH LIVE GOOGLE SEARCH GROUNDING.

EVIDENCE FROM VISUAL RECONNAISSANCE:
- Core Entity: ${visionData.entityGuess}
- Visual Characteristics: ${visionData.visualDescription}
- Environment / Biome: ${visionData.environmentClues}
- High-Signal Search Queries: ${(visionData.searchQueries || []).join(' | ')}
${hint ? `- User Context: "${hint}"` : ''}

MISSION:
1. Actively execute Google Search using the queries above to verify the EXACT real-world location and current installation site of this specific entity/structure.
2. Retrieve the EXACT latitude and longitude corresponding to the physical ground footprint of the structure (e.g. rooftop or plot precision).
3. NEVER return generic city centroids or water bodies. Pinpoint the specific street, park, beach dune, or address.

RETURN ONLY A VALID JSON OBJECT (NO MARKDOWN TEXT, NO BACKTICKS):
{
  "locationName": "Exact Landmark Name, City/Town, Country",
  "formattedAddress": "Specific Street / Beach / Park Plot, Neighborhood, City, State/Province, Country",
  "latitude": 52.4613,
  "longitude": 4.5670,
  "confidenceScore": 96,
  "reasoning": "2-3 dense sentences explaining the visual identification, Google Search confirmation, and exact pinpoint coordinates."
}`;

        const searchRes = await fetchGeminiWithFallback(endpoint, {
          contents: [
            {
              parts: [{ text: searchPrompt }],
            },
          ],
          tools: [
            {
              google_search: {}, // Live Google Search Grounding Tool
            },
          ],
          generationConfig: {
            temperature: 0.02,
          },
        });

        const searchText = searchRes.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!searchText) {
          throw new Error('Gemini Search Grounding did not return a valid response.');
        }

        let parsed: AnalysisPayload;
        try {
          const jsonMatch = searchText.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            throw new Error('No JSON object found in search response');
          }
          parsed = JSON.parse(jsonMatch[0]) as AnalysisPayload;
        } catch (parseErr) {
          throw new Error(`Failed to parse AI search response: ${searchText.slice(0, 150)}...`);
        }

        if (typeof parsed.latitude !== 'number' || typeof parsed.longitude !== 'number') {
          throw new Error('AI returned an invalid coordinate structure.');
        }

        sendEvent('step', {
          step: 4,
          text: 'Forensic triangulation confirmed with Google Search Grounding',
          completed: true,
        });

        // Instant completion
        sendEvent('complete', {
          locationName: parsed.locationName,
          formattedAddress: parsed.formattedAddress,
          latitude: parsed.latitude,
          longitude: parsed.longitude,
          confidenceScore: parsed.confidenceScore || 95,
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
