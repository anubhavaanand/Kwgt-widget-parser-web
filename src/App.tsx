import { Upload, FileArchive } from 'lucide-react';
import React, { useState } from 'react';
import { parseKwgtFile } from './lib/parser';
import { Renderer } from './components/Renderer';
import { KwgtPreset } from './types/kwgt';

import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [preset, setPreset] = useState<KwgtPreset | null>(null);
  const [assets, setAssets] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Collect unique layer types to help debugging if it's mostly unsupported layers
  const extractTypes = (module: any, types = new Set<string>()): string[] => {
    if (!module) return Array.from(types);
    if (module.internal_type) types.add(module.internal_type);
    if (module.viewgroup_items) {
      module.viewgroup_items.forEach((child: any) => extractTypes(child, types));
    }
    return Array.from(types);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    
    try {
      const { preset, assets } = await parseKwgtFile(file);
      
      // Load custom fonts
      for (const [path, url] of assets.entries()) {
        if (path.startsWith('fonts/') && !path.endsWith('.json')) {
          const fileName = path.split('/').pop() || '';
          const fontName = fileName.split('.')[0];
          if (fontName) {
            try {
              const font = new FontFace(fontName, `url(${url})`);
              await font.load();
              document.fonts.add(font);
            } catch (fontErr) {
              console.warn('Failed to load font:', fontName, fontErr);
            }
          }
        }
      }

      setPreset(preset);
      setAssets(assets);
    } catch (err: any) {
      setError(err.message || 'Failed to parse file');
    } finally {
      setLoading(false);
      // Reset input value to allow selecting same file again
      event.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 font-sans flex flex-col">
      <header className="px-6 py-4 border-b border-neutral-800 bg-neutral-950 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <FileArchive size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">KWGT Web Player</h1>
            <p className="text-xs text-neutral-400">Render Kustom widgets in your browser</p>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center p-8 overflow-hidden relative">
        {/* Background checkerboard for transparency preview */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none" 
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #444 25%, transparent 25%, transparent 75%, #444 75%, #444), repeating-linear-gradient(45deg, #444 25%, transparent 25%, transparent 75%, #444 75%, #444)',
            backgroundPosition: '0 0, 10px 10px',
            backgroundSize: '20px 20px'
          }}
        />

        {!preset && !loading && (
          <div className="flex-1 w-full max-w-2xl flex flex-col items-center justify-center p-12 border-2 border-dashed border-neutral-700 rounded-2xl bg-neutral-900/50 backdrop-blur-sm z-10 mt-12">
            <div className="w-20 h-20 bg-neutral-800 rounded-full flex items-center justify-center mb-6">
              <Upload size={32} className="text-neutral-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Upload a .kwgt file</h2>
            <p className="text-neutral-400 text-center mb-8 max-w-sm">
              Select a Kustom widget preset archive to extract and preview in the browser.
            </p>
            <label className="bg-white text-black px-6 py-3 rounded-full font-semibold cursor-pointer hover:bg-neutral-200 transition-colors">
              Select File
              <input
                type="file"
                accept=".kwgt,.zip,application/zip,application/x-zip-compressed"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
            {error && (
              <p className="mt-6 text-red-400 text-sm">{error}</p>
            )}
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center z-10">
            <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full mb-4"></div>
            <p className="text-neutral-400 animate-pulse">Parsing preset...</p>
          </div>
        )}

        {preset && !loading && (
          <div className="flex-1 w-full flex flex-col items-center justify-center z-10">
            <div className="mb-4 text-center">
              <h2 className="text-xl font-bold">{preset.preset_info?.title || 'Untitled Widget'}</h2>
              <p className="text-neutral-400 text-sm">
                by {preset.preset_info?.author || 'Unknown'} • {preset.preset_info?.width}x{preset.preset_info?.height}
              </p>
              <div className="flex gap-2 justify-center mt-2 flex-wrap max-w-lg">
                {extractTypes(preset.preset_root).map((t) => (
                  <span key={t} className="text-[10px] uppercase font-mono px-2 py-0.5 bg-neutral-800 rounded-full text-neutral-400 border border-neutral-700">
                    {t.replace('Module', '')}
                  </span>
                ))}
              </div>
            </div>
            
            {/* Widget preview container */}
            <div 
              className="rounded-3xl p-4 shadow-2xl border border-neutral-700 w-full overflow-hidden"
              style={{
                 backgroundImage: 'repeating-linear-gradient(45deg, #e5e5e5 25%, transparent 25%, transparent 75%, #e5e5e5 75%, #e5e5e5), repeating-linear-gradient(45deg, #e5e5e5 25%, transparent 25%, transparent 75%, #e5e5e5 75%, #e5e5e5)',
                 backgroundPosition: '0 0, 10px 10px',
                 backgroundSize: '20px 20px',
                 backgroundColor: '#f5f5f5' // Light base for dark rendering
               }}
            >
               <ErrorBoundary>
                  <Renderer preset={preset} assets={assets} />
               </ErrorBoundary>
            </div>

            <button 
              className="mt-8 px-4 py-2 bg-neutral-800 text-neutral-300 rounded-full text-sm hover:bg-neutral-700 transition-colors"
              onClick={() => {
                setPreset(null);
                setAssets(new Map());
              }}
            >
              Load another widget
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
