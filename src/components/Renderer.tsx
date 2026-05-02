import React, { useMemo } from 'react';
import { KwgtPreset } from '../types/kwgt';
import { KflEngine } from '../lib/kflEngine';
import { LayerRenderer } from './LayerRenderer';

interface RendererProps {
  preset: KwgtPreset;
  assets: Map<string, string>;
}

export function Renderer({ preset, assets }: RendererProps) {
  const engine = useMemo(() => new KflEngine(preset.preset_root.globals_list), [preset]);

  return (
    <div className="relative flex items-center justify-center w-full h-full overflow-hidden bg-transparent">
      <div 
        className="relative overflow-hidden" 
        style={{ 
          width: preset.preset_info?.width || 400, 
          height: preset.preset_info?.height || 400 
        }}
      >
        <LayerRenderer module={preset.preset_root} engine={engine} assets={assets} />
      </div>
    </div>
  );
}
