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
      <div 
        className="pointer-events-none" 
        style={{ 
          display: 'grid', 
          width: type === 'RootLayerModule' ? '100%' : 'auto', 
          height: type === 'RootLayerModule' ? '100%' : 'auto',
          placeItems: 'center'
        }}
      >
        {module.viewgroup_items?.map((child, idx) => {
          const anchor = engine.resolveProperty(child, 'position_anchor', 'CENTER') as string;
          const rawOx = engine.resolveProperty(child, 'position_offset_x', 0);
          const rawOy = engine.resolveProperty(child, 'position_offset_y', 0);
          const ox = parseFloat(String(rawOx)) || 0;
          const oy = parseFloat(String(rawOy)) || 0;

          let justify = 'center';
          let align = 'center';
          if (anchor && typeof anchor === 'string') {
            if (anchor.includes('LEFT')) justify = 'start';
            if (anchor.includes('RIGHT')) justify = 'end';
            if (anchor.includes('TOP')) align = 'start';
            if (anchor.includes('BOTTOM')) align = 'end';
          }

          return (
            <div 
              key={idx} 
              style={{ 
                gridArea: '1 / 1', 
                placeSelf: `${align} ${justify}`,
                transform: `translate(${ox}px, ${oy}px)`
              }} 
              className="pointer-events-none flex"
            >
              <LayerRenderer module={child} engine={engine} assets={assets} />
            </div>
          );
        })}
      </div>
    );
  }

  if (type === 'StackLayerModule') {
    const gap = engine.resolveProperty(module, 'config_margin', 0);
    return (
      <div className="flex flex-col items-center justify-center pointer-events-none" style={{ gap }}>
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
    const tAlign = engine.resolveProperty(module, 'text_align', 'CENTER');
    let textAlign: React.CSSProperties['textAlign'] = 'center';
    if (tAlign === 'LEFT') textAlign = 'left';
    if (tAlign === 'RIGHT') textAlign = 'right';

    return (
      <span style={{ fontSize: textSize, color: paintColor, textAlign, whiteSpace: 'pre-wrap' }}>
        {textExprRaw}
      </span>
    );
  }

  return null;
}
