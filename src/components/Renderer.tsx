import React, { useMemo, useRef, useEffect, useState } from 'react';
import { KwgtPreset } from '../types/kwgt';
import { KflEngine } from '../lib/kflEngine';
import { LayerRenderer } from './LayerRenderer';

interface RendererProps {
  preset: KwgtPreset;
  assets: Map<string, string>;
}

export function Renderer({ preset, assets }: RendererProps) {
  const engine = useMemo(() => new KflEngine(preset.preset_root.globals_list, preset.preset_info), [preset]);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const width = preset.preset_info?.width || 400;
  const height = preset.preset_info?.height || 400;

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;
        // Keep a small padding off the edges
        const targetWidth = containerWidth - 32; 
        if (targetWidth > 0 && width > 0) {
            setScale(targetWidth / width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={containerRef} className="w-full relative flex items-center justify-center p-4" style={{ height: height * scale + 32 }}>
      <div 
        className="relative transform-gpu"
        style={{ 
          width: width, 
          height: height,
          transform: `scale(${scale})`,
          transformOrigin: 'center center'
        }}
      >
        <LayerRenderer module={preset.preset_root} engine={engine} assets={assets} />
      </div>
    </div>
  );
}
