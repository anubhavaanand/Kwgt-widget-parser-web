package com.kwgt.player.renderer

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.runtime.Composable
import androidx.compose.material3.Text
import androidx.compose.ui.unit.sp
import com.kwgt.player.engine.KflEngine
import com.kwgt.player.parser.LayerModule

fun parseColor(colorString: String?): Color {
    if (colorString == null) return Color.Transparent
    var hex = colorString.removePrefix("#")
    if (hex.length == 8) {
        val alpha = hex.substring(0, 2).toLong(16)
        val r = hex.substring(2, 4).toLong(16)
        val g = hex.substring(4, 6).toLong(16)
        val b = hex.substring(6, 8).toLong(16)
        return Color(r = r / 255f, g = g / 255f, b = b / 255f, alpha = alpha / 255f)
    }
    return Color.Transparent
}

@Composable
fun LayerRenderer(module: LayerModule, engine: KflEngine) {
    val type = module.internal_type

    fun evaluateProp(propName: String, rawValue: Any?): String {
        return module.internal_formulas?.get(propName)?.let { engine.evaluate(it) }
            ?: module.internal_globals?.get(propName)?.let { engine.getGlobal(it) }
            ?: rawValue?.toString() ?: ""
    }

    val paintColorRaw = evaluateProp("paint_color", module.paint_color)
    val paintColor = parseColor(paintColorRaw.ifEmpty { "#FFFFFFFF" })
    
    val widthRaw = evaluateProp("shape_width", module.shape_width).toFloatOrNull() ?: 100f
    val heightRaw = evaluateProp("shape_height", module.shape_height).toFloatOrNull() ?: 100f
    val cornersRaw = evaluateProp("shape_corners", module.shape_corners).toFloatOrNull() ?: 0f

    val textRaw = evaluateProp("text_expression", module.text_expression)
    val textSize = evaluateProp("text_size", module.text_size).toFloatOrNull() ?: 20f

    if (type == "RootLayerModule" || type == "OverlapLayerModule") {
        Box(modifier = Modifier.wrapContentSize()) {
            module.viewgroup_items?.forEach { child ->
                val cAnchor = child.position_anchor?.uppercase() ?: "CENTER"
                val cAlign = when {
                    cAnchor.contains("TOP") && cAnchor.contains("LEFT") -> Alignment.TopStart
                    cAnchor.contains("TOP") && cAnchor.contains("RIGHT") -> Alignment.TopEnd
                    cAnchor.contains("TOP") -> Alignment.TopCenter
                    cAnchor.contains("BOTTOM") && cAnchor.contains("LEFT") -> Alignment.BottomStart
                    cAnchor.contains("BOTTOM") && cAnchor.contains("RIGHT") -> Alignment.BottomEnd
                    cAnchor.contains("BOTTOM") -> Alignment.BottomCenter
                    cAnchor.contains("LEFT") -> Alignment.CenterStart
                    cAnchor.contains("RIGHT") -> Alignment.CenterEnd
                    else -> Alignment.Center
                }
                
                Box(modifier = Modifier.align(cAlign).wrapContentSize()) {
                    LayerRenderer(child, engine)
                }
            }
        }
    } else if (type == "StackLayerModule") {
        val margin = evaluateProp("config_margin", module.config_margin).toFloatOrNull() ?: 0f
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(margin.dp)
        ) {
            module.viewgroup_items?.forEach { child ->
                LayerRenderer(child, engine)
            }
        }
    } else if (type == "ShapeModule") {
        val sType = evaluateProp("shape_type", module.shape_type).ifEmpty { "RECT" }
        
        val w = widthRaw.dp
        val h = if (sType == "CIRCLE") widthRaw.dp else heightRaw.dp
        
        Box(
            modifier = Modifier
                .width(w)
                .height(h)
                .background(paintColor, if (sType == "CIRCLE") CircleShape else RoundedCornerShape(cornersRaw.dp))
        )
    } else if (type == "TextModule") {
        Text(
            text = textRaw,
            color = paintColor,
            fontSize = textSize.sp
        )
    }
}
