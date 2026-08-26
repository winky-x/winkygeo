'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Globe2 } from 'lucide-react';

interface GeolocationMapProps {
  latitude?: number;
  longitude?: number;
  locationName?: string;
  formattedAddress?: string;
  userImage?: string | null;
  isProcessing: boolean;
  viewMode?: 'map' | 'satellite';
}

export const GeolocationMap: React.FC<GeolocationMapProps> = ({
  latitude,
  longitude,
  locationName,
  formattedAddress,
  userImage,
  isProcessing,
  viewMode = 'satellite',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const spinFrameRef = useRef<number | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSpinningRef = useRef(false);
  const hasFlownRef = useRef(false);

  const hasLocation = latitude !== undefined && longitude !== undefined;

  // -----------------------------------------------------------
  // 1. Create MapLibre 3D Globe (Free, Lightweight, 60fps)
  // -----------------------------------------------------------
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const style: maplibregl.StyleSpecification = {
      version: 8,
      sources: {
        'esri-satellite': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 19,
        },
        'osm-tiles': {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
        },
        'carto-labels': {
          type: 'raster',
          tiles: [
            'https://cartodb-basemaps-a.global.ssl.fastly.net/rastertiles/voyager_only_labels/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          maxzoom: 19,
        },
        'esri-boundaries': {
          type: 'raster',
          tiles: [
            'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 19,
        },
      },
      layers: [
        {
          id: 'satellite-layer',
          type: 'raster',
          source: 'esri-satellite',
          layout: { visibility: 'visible' },
        },
        {
          id: 'osm-layer',
          type: 'raster',
          source: 'osm-tiles',
          layout: { visibility: 'none' },
        },
        {
          id: 'boundaries-layer',
          type: 'raster',
          source: 'esri-boundaries',
          layout: { visibility: 'visible' },
        },
        {
          id: 'labels-layer',
          type: 'raster',
          source: 'carto-labels',
          layout: { visibility: 'visible' },
        },
      ],
      // Dark space sky for globe view
      sky: {
        'sky-color': '#030610',
        'horizon-color': '#0d2847',
        'fog-color': '#030610',
      } as any,
    };

    const map = new maplibregl.Map({
      container: containerRef.current,
      style,
      center: [30, 20],
      zoom: 1.8,
      maxPitch: 85,
      antialias: true,
    });

    // Activate 3D Globe Projection on load (MapLibre v4+)
    map.on('load', () => {
      try {
        // @ts-ignore — setProjection exists at runtime in MapLibre v4+
        map.setProjection({ type: 'globe' });
      } catch (e) {
        console.warn('Globe projection not available, using mercator');
      }

      map.resize();

      // Start auto-spin if no location
      if (!hasLocation) {
        startSpin(map);
      }
    });

    // Navigation controls
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-left');

    // Pause spin on user interaction, resume after 5s idle
    const canvas = map.getCanvas();
    const pauseAndReset = () => {
      stopSpin();
      resetIdleTimer(map);
    };
    canvas.addEventListener('mousedown', pauseAndReset, { passive: true });
    canvas.addEventListener('touchstart', pauseAndReset, { passive: true });
    canvas.addEventListener('wheel', pauseAndReset, { passive: true });

    // ResizeObserver for persistent layout sync
    const ro = new ResizeObserver(() => {
      if (mapRef.current) mapRef.current.resize();
    });
    ro.observe(containerRef.current);

    mapRef.current = map;

    return () => {
      ro.disconnect();
      stopSpin();
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // -----------------------------------------------------------
  // 2. Gentle Orbital Auto-Spin
  // -----------------------------------------------------------
  const startSpin = (map: maplibregl.Map) => {
    if (isSpinningRef.current || hasFlownRef.current) return;
    isSpinningRef.current = true;

    const spin = () => {
      if (!isSpinningRef.current || !mapRef.current) return;
      const center = map.getCenter();
      map.easeTo({
        center: [(center.lng + 0.1) % 360, center.lat],
        duration: 80,
        easing: (t) => t,
      });
      spinFrameRef.current = requestAnimationFrame(spin);
    };
    spin();
  };

  const stopSpin = () => {
    isSpinningRef.current = false;
    if (spinFrameRef.current) {
      cancelAnimationFrame(spinFrameRef.current);
      spinFrameRef.current = null;
    }
  };

  const resetIdleTimer = (map: maplibregl.Map) => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      if (mapRef.current && !hasFlownRef.current) {
        startSpin(map);
      }
    }, 5000);
  };

  // -----------------------------------------------------------
  // 3. Cinematic FlyTo + Marker on Location Found
  // -----------------------------------------------------------
  useEffect(() => {
    if (!mapRef.current || !hasLocation) return;
    const map = mapRef.current;

    // Stop spinning permanently
    stopSpin();
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    // Create or update circular image marker with address label
    if (!markerRef.current) {
      const el = document.createElement('div');
      el.className = 'flex flex-col items-center cursor-pointer group';

      const addressText = formattedAddress || locationName || '';

      el.innerHTML = `
        <div class="mb-1.5 px-2.5 py-1 rounded-md text-center max-w-[220px] pointer-events-none" style="background: rgba(3,6,16,0.85); backdrop-filter: blur(8px); border: 1px solid rgba(0,240,255,0.2); box-shadow: 0 4px 12px rgba(0,0,0,0.5);">
          <div class="text-[10px] font-semibold text-cyan-300 tracking-wide truncate">${locationName || ''}</div>
          ${addressText !== locationName ? `<div class="text-[9px] text-slate-400 truncate mt-0.5">${addressText}</div>` : ''}
        </div>
        <div class="w-14 h-14 rounded-full border-2 border-cyan-400 p-0.5 bg-slate-950 shadow-[0_0_25px_#00f0ff] flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-110">
          <img src="${userImage || ''}" class="w-full h-full object-cover rounded-full" alt="Target" />
        </div>
        <div class="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-cyan-400 -mt-0.5"></div>
      `;

      // Click marker to zoom to exact location
      el.addEventListener('click', () => {
        if (!mapRef.current) return;
        mapRef.current.flyTo({
          center: [longitude!, latitude!],
          zoom: 17,
          pitch: 45,
          bearing: -15,
          duration: 2500,
          essential: true,
        });
      });

      markerRef.current = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([longitude!, latitude!])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([longitude!, latitude!]);
    }

    // Cinematic 2-step zoom: Globe → Region → City (not too close)
    if (!isProcessing && !hasFlownRef.current) {
      hasFlownRef.current = true;
      map.resize();

      // Step 1: Smooth approach to region level (zoom 5)
      map.flyTo({
        center: [longitude!, latitude!],
        zoom: 5,
        pitch: 10,
        bearing: 0,
        duration: 2800,
        essential: true,
      });

      // Step 2: After step 1 completes, ease into city level (zoom 10)
      map.once('moveend', () => {
        map.flyTo({
          center: [longitude!, latitude!],
          zoom: 10,
          pitch: 20,
          bearing: 0,
          duration: 2200,
          essential: true,
        });
      });
    }
  }, [isProcessing, latitude, longitude, userImage]);

  // -----------------------------------------------------------
  // 4. Toggle Satellite vs Street Map
  // -----------------------------------------------------------
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    try {
      map.setLayoutProperty('satellite-layer', 'visibility', viewMode === 'satellite' ? 'visible' : 'none');
      map.setLayoutProperty('osm-layer', 'visibility', viewMode === 'map' ? 'visible' : 'none');
    } catch (e) {}
  }, [viewMode]);

  return (
    <div className="relative w-full h-full bg-[#030610] overflow-hidden">
      {/* Floating Center Brand Pill */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <Link
          href="/"
          className="rounded-full px-4 py-1.5 flex items-center space-x-2.5 text-slate-100 font-sans transition-all duration-200 hover:scale-105 group select-none"
          style={{
            background: 'linear-gradient(180deg, rgba(42, 50, 70, 0.85) 0%, rgba(16, 21, 35, 0.95) 100%)',
            boxShadow:
              'inset 0 1px 0.5px rgba(255, 255, 255, 0.24), inset 0 -1px 0.5px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 8px 25px rgba(0, 0, 0, 0.6), 0 1px 3px rgba(0, 0, 0, 0.25)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-400 via-sky-400 to-blue-600 flex items-center justify-center text-slate-950 shadow-[0_0_12px_rgba(0,240,255,0.6)]">
            <Globe2 className="w-3 h-3 text-slate-950" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-wide text-slate-100 group-hover:text-cyan-300 transition-colors">
            GeoSeer
          </span>
        </Link>
      </div>

      {/* MapLibre 3D Globe — Free, Lightweight, Always Mounted */}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default GeolocationMap;
