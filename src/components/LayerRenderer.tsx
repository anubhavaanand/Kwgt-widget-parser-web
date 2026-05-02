import React from 'react';
import { LayerModule } from '../types/kwgt';
import { KflEngine } from '../lib/kflEngine';
import { parseAARRGGBB } from '../lib/utils';

interface LayerRendererProps {
  key?: React.Key;
  module: LayerModule;
  engine: KflEngine;
  assets: Map<string, string>;
}

export function LayerRenderer({ module, engine, assets }: LayerRendererProps) {
  if (!module) return null;
  const type = module.internal_type;

  const paintColorHex = engine.resolveProperty(module, 'paint_color', '#FFFFFFFF');
  const paintColor = parseAARRGGBB(paintColorHex);
  
  const width = engine.resolveProperty(module, 'shape_width', 100);
  const height = engine.resolveProperty(module, 'shape_height', 100);
  const corners = engine.resolveProperty(module, 'shape_corners', 0);
  
  const textExprRaw = engine.resolveProperty(module, 'text_expression', '');
  const textSize = engine.resolveProperty(module, 'text_size', 20);

  const renderChildren = () => {
    return module.viewgroup_items?.map((child, idx) => (
      <LayerRenderer key={idx} module={child} engine={engine} assets={assets} />
    ));
  };

  if (type === 'RootLayerModule' || type === 'OverlapLayerModule') {
    return (
      <div className="relative w-full h-full pointer-events-none">
        {module.viewgroup_items?.map((child, idx) => {
          const anchor = engine.resolveProperty(child, 'position_anchor', 'CENTER') as string;
          const ox = engine.resolveProperty(child, 'position_offset_x', 0);
          const oy = engine.resolveProperty(child, 'position_offset_y', 0);

          let justify = 'center';
          let items = 'center';
          if (anchor && typeof anchor === 'string') {
            if (anchor.includes('LEFT')) justify = 'flex-start';
            if (anchor.includes('RIGHT')) justify = 'flex-end';
            if (anchor.includes('TOP')) items = 'flex-start';
            if (anchor.includes('BOTTOM')) items = 'flex-end';
          }

          return (
            <div key={idx} className="absolute inset-0 flex pointer-events-none" style={{ justifyContent: justify, alignItems: items }}>
              <div style={{ transform: `translate(${ox}px, ${oy}px)` }} className="pointer-events-none">
                <LayerRenderer module={child} engine={engine} assets={assets} />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === 'StackLayerModule') {
    return (
      <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
        {renderChildren()}
      </div>
    );
  }

  if (type === 'ShapeModule') {
    const sType = engine.resolveProperty(module, 'shape_type', 'RECT');
    let borderRadius: string | number = corners;
    if (sType === 'CIRCLE' || sType === 'OVAL') borderRadius = '50%';

    const fillStyle = engine.resolveProperty(module, 'paint_style', 'FILL');
    const strokeWidth = engine.resolveProperty(module, 'paint_stroke', 0);

    return (
      <div 
        style={{
          width: width,
          height: sType === 'CIRCLE' ? width : height,
          borderRadius: borderRadius,
          backgroundColor: fillStyle === 'FILL' || fillStyle === 'FILL_AND_STROKE' ? paintColor : 'transparent',
          borderWidth: fillStyle === 'STROKE' || fillStyle === 'FILL_AND_STROKE' ? strokeWidth : 0,
          borderColor: paintColor,
        }}
      />
    );
  }

  if (type === 'TextModule') {
    return (
      <span style={{ fontSize: textSize, color: paintColor, textAlign: 'center', whiteSpace: 'pre-wrap' }}>
        {textExprRaw}
      </span>
    );
  }

  return null;
}
