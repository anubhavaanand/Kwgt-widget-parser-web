export interface KwgtPreset {
  preset_info: PresetInfo;
  preset_root: LayerModule;
}

export interface PresetInfo {
  title: string;
  author?: string;
  width: number;
  height: number;
  version: number;
}

export interface LayerModule {
  internal_type: string;
  internal_title?: string;
  internal_toggles?: Record<string, number>;
  internal_formulas?: Record<string, string>;
  internal_globals?: Record<string, string>;
  viewgroup_items?: LayerModule[];
  globals_list?: Record<string, GlobalVar>;

  position_anchor?: string;
  position_offset_x?: string | number;
  position_offset_y?: string | number;
  position_padding_top?: number;
  position_padding_bottom?: number;
  position_padding_left?: number;
  position_padding_right?: number;

  paint_color?: string | number;
  paint_style?: string;
  paint_stroke?: number;
  paint_mode?: string;

  shape_type?: string;
  shape_width?: number;
  shape_height?: number;
  shape_corners?: number;

  text_expression?: string;
  text_family?: string;
  text_size?: number;
  text_align?: string;

  config_margin?: number;
}

export interface GlobalVar {
  index: number;
  type: string;
  title: string;
  value?: any;
  global_formula?: string;
}
