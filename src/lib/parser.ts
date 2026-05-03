import JSZip from 'jszip';
import { KwgtPreset } from '../types/kwgt';

export async function parseKwgtFile(file: File): Promise<{ preset: KwgtPreset, assets: Map<string, string> }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);
    let presetJsonStr = '';
    const assets = new Map<string, string>();

    for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
      if (relativePath === 'preset.json') {
        presetJsonStr = await zipEntry.async('string');
      } else if (relativePath.startsWith('bitmaps/') && !zipEntry.dir) {
        const blob = await zipEntry.async('blob');
        assets.set(relativePath, URL.createObjectURL(blob));
      } else if (relativePath.startsWith('fonts/') && !zipEntry.dir) {
        const blob = await zipEntry.async('blob');
        assets.set(relativePath, URL.createObjectURL(blob));
      }
    }

    if (!presetJsonStr) {
      throw new Error('Invalid .kwgt file: preset.json not found inside archive.');
    }

    const preset = JSON.parse(presetJsonStr) as KwgtPreset;
    return { preset, assets };
  } catch (err: any) {
    console.error('Error parsing .kwgt', err);
    throw new Error(`Failed to parse: ${err.message || 'Invalid .kwgt archive.'}`);
  }
}
