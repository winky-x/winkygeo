import exifr from 'exifr';
import { ExifData } from '../types/osint';

/**
 * EXIF Agent: Extracts embedded raw camera metadata, GPS coordinates,
 * timestamps, and hardware profile from image binary data.
 */
export async function runExifAgent(
  imageBufferOrBase64: Buffer | ArrayBuffer | string
): Promise<ExifData> {
  try {
    let input: Buffer | ArrayBuffer | string = imageBufferOrBase64;
    if (typeof imageBufferOrBase64 === 'string') {
      // If base64 data URL, strip prefix
      const base64Data = imageBufferOrBase64.replace(/^data:image\/\w+;base64,/, '');
      input = Buffer.from(base64Data, 'base64');
    }

    const parsed = await exifr.parse(input, {
      gps: true,
      tiff: true,
      xmp: true,
      iptc: true,
    });

    if (!parsed) {
      return { hasGps: false };
    }

    const hasGps = typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number';

    let timestamp: string | undefined = undefined;
    if (parsed.DateTimeOriginal) {
      timestamp = new Date(parsed.DateTimeOriginal).toISOString();
    } else if (parsed.CreateDate) {
      timestamp = new Date(parsed.CreateDate).toISOString();
    }

    return {
      hasGps,
      latitude: hasGps ? parsed.latitude : undefined,
      longitude: hasGps ? parsed.longitude : undefined,
      altitudeMeters: parsed.GPSAltitude ? Math.round(parsed.GPSAltitude) : undefined,
      timestamp,
      cameraMake: parsed.Make ? String(parsed.Make).trim() : undefined,
      cameraModel: parsed.Model ? String(parsed.Model).trim() : undefined,
      focalLength: parsed.FocalLength ? `${parsed.FocalLength}mm` : undefined,
      iso: parsed.ISO ? Number(parsed.ISO) : undefined,
      exposureTime: parsed.ExposureTime ? `1/${Math.round(1 / parsed.ExposureTime)}s` : undefined,
      software: parsed.Software ? String(parsed.Software).trim() : undefined,
    };
  } catch (error) {
    console.warn('EXIF parsing failed or not present:', error);
    return { hasGps: false };
  }
}
