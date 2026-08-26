export type AgentStepKey =
  | 'exif'
  | 'visual'
  | 'ocr'
  | 'sun'
  | 'geosearch'
  | 'satellite'
  | 'reasoner'
  | 'complete';

export type AgentStatus = 'idle' | 'running' | 'completed' | 'skipped' | 'failed';

export interface AgentProgressUpdate {
  step: AgentStepKey;
  agentName: string;
  status: AgentStatus;
  message?: string;
  durationMs?: number;
  data?: any;
}

export interface ExifData {
  hasGps: boolean;
  latitude?: number;
  longitude?: number;
  altitudeMeters?: number;
  timestamp?: string;
  cameraMake?: string;
  cameraModel?: string;
  focalLength?: string;
  iso?: number;
  exposureTime?: string;
  software?: string;
  originalFileName?: string;
}

export interface VisualAnalysisData {
  architecturalStyles: string[];
  floraVegetation: string[];
  utilityPolesAndWiring: string[];
  roadFeatures: {
    lineColors: string[];
    drivingSide: 'Left-hand drive' | 'Right-hand drive' | 'Uncertain';
    surfaceType: string;
    guardrailStyle?: string;
    bollardType?: string;
  };
  licensePlateStyle?: {
    aspectRatio: string;
    colorScheme: string;
    regionFormat: string;
  };
  landscapeBiome: string;
  climateEstimation: string;
  notableLandmarks: string[];
  confidence: number;
}

export interface OcrAnalysisData {
  detectedTexts: string[];
  detectedLanguages: string[];
  scriptsIdentified: string[]; // e.g. 'Latin', 'Kanji', 'Cyrillic', 'Arabic', 'Devanagari', 'Hangul', 'Greek'
  businessAndPlaceNames: string[];
  streetAndRouteSigns: string[];
  phoneNumbersOrDomains: string[];
  countryCodeHints: string[];
}

export interface SunShadowData {
  solarAzimuthDeg?: number;
  solarAltitudeDeg?: number;
  estimatedTimeOfDay?: string;
  estimatedHemisphere?: 'Northern Hemisphere' | 'Southern Hemisphere' | 'Equatorial' | 'Uncertain';
  shadowDirection?: string;
  consistentWithLatitude?: boolean;
  notes: string;
}

export interface GeoSearchResult {
  query: string;
  matchesFound: number;
  candidates: {
    name: string;
    displayName: string;
    lat: number;
    lon: number;
    type: string;
    osmId?: string;
    importance: number;
  }[];
}

export interface SatelliteVerificationData {
  candidateLat: number;
  candidateLon: number;
  tileUrl: string;
  rooftopGeometryMatchScore: number; // 0 - 100
  coastlineRoadAlignment: string;
  verified: boolean;
}

export interface GeolocationCandidate {
  rank: number;
  country: string;
  stateOrRegion?: string;
  cityOrTown?: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  confidenceScore: number; // 0 - 100
  uncertaintyRadiusMeters: number;
  satelliteTileUrl?: string;
  evidence: {
    visualClues: string[];
    ocrMatches: string[];
    sunAngleMatch: string;
    geographicalFeatures: string[];
    contradictionsResolved: string[];
  };
  reasoningSummary: string;
}

export interface OsintAnalysisResult {
  exif: ExifData;
  visual: VisualAnalysisData;
  ocr: OcrAnalysisData;
  sun: SunShadowData;
  geoSearch: GeoSearchResult;
  satellite: SatelliteVerificationData;
  candidates: GeolocationCandidate[];
  topCandidate: GeolocationCandidate;
  totalDurationMs: number;
  reasoningChain: string[];
}
