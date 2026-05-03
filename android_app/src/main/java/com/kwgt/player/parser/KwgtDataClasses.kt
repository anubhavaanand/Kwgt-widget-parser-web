package com.kwgt.player.parser

data class KwgtPreset(
    val preset_info: PresetInfo,
    val preset_root: LayerModule
)

data class PresetInfo(
    val title: String,
    val author: String?,
    val width: Int,
    val height: Int,
    val version: Int
)

data class LayerModule(
    val internal_type: String,
    val internal_title: String?,
    val internal_toggles: Map<String, Int>?,
    val internal_formulas: Map<String, String>?,
    val internal_globals: Map<String, String>?,
    val internal_events: List<WidgetEvent>?,
    val viewgroup_items: List<LayerModule>?,
    val globals_list: Map<String, GlobalVar>?,
    
    val position_anchor: String?,
    val position_offset_x: Any?,
    val position_offset_y: Any?,
    val position_padding_top: Any?,
    val position_padding_bottom: Any?,
    val position_padding_left: Any?,
    val position_padding_right: Any?,
    
    val paint_color: Any?,
    val paint_style: String?,
    val paint_stroke: Any?,
    val paint_mode: String?,
    
    val shape_type: String?,
    val shape_width: Any?,
    val shape_height: Any?,
    val shape_corners: Any?,
    val shape_angle: Any?,
    val shape_rotate_mode: String?,
    val shape_rotate_offset: Any?,
    
    val text_expression: String?,
    val text_family: String?,
    val text_size: Any?,
    val text_align: String?,
    
    val fx_gradient: Any?,
    val fx_gradient_color: Any?,
    val fx_gradient_offset: Int?,
    val fx_gradient_offset_x: Int?,
    val fx_gradient_width: Int?,
    val fx_shadow_blur: Int?,
    val fx_shadow_color: String?,
    val fx_shadow_direction: Int?,
    val fx_shadow_distance: Any?,
    val fx_bitmap_blur: Float?,
    val fx_bitmap_dim: Any?,
    
    val config_margin: Any?
)

data class GlobalVar(
    val index: Int,
    val type: String,
    val title: String,
    val value: Any?,
    val global_formula: String?,
    val min: Number?,
    val max: Number?,
    val toggles: Int?
)

data class WidgetEvent(
    val type: String,
    val action: String,
    val intent: String?
)
