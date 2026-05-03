package com.kwgt.player.renderer

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.sp
import com.kwgt.player.engine.KflEngine
import com.kwgt.player.parser.LayerModule

@Composable
fun KwgtCanvasRenderer(
    modifier: Modifier = Modifier,
    module: LayerModule,
    engine: KflEngine
) {
    val textMeasurer = rememberTextMeasurer()

    Canvas(modifier = modifier) {
        drawLayer(module, engine, textMeasurer, Offset(size.width/2, size.height/2), size.width, size.height)
    }
}

fun DrawScope.drawLayer(
    module: LayerModule,
    engine: KflEngine,
    textMeasurer: TextMeasurer,
    parentOffset: Offset,
    parentWidth: Float,
    parentHeight: Float
) {
    val type = module.internal_type

    fun evaluateProp(propName: String, rawValue: Any?): String {
        return module.internal_formulas?.get(propName)?.let { engine.evaluate(it) }
            ?: module.internal_globals?.get(propName)?.let { engine.getGlobal(it) }
            ?: rawValue?.toString() ?: ""
    }

    val paintColorRaw = evaluateProp("paint_color", module.paint_color)
    val paintColor = parseColor(paintColorRaw.ifEmpty { "#FFFFFFFF" })
    val fillStyle = evaluateProp("paint_style", module.paint_style).ifEmpty { "FILL" }
    val strokeWidth = evaluateProp("paint_stroke", module.paint_stroke).toFloatOrNull() ?: 0f

    val rawW = evaluateProp("shape_width", module.shape_width).toFloatOrNull() ?: 100f
    val rawH = evaluateProp("shape_height", module.shape_height).toFloatOrNull() ?: 100f
    val cornersRaw = evaluateProp("shape_corners", module.shape_corners).toFloatOrNull() ?: 0f
    
    val ox = evaluateProp("position_offset_x", module.position_offset_x).toFloatOrNull() ?: 0f
    val oy = evaluateProp("position_offset_y", module.position_offset_y).toFloatOrNull() ?: 0f

    val currentOffset = Offset(parentOffset.x + ox, parentOffset.y + oy)

    if (type == "RootLayerModule" || type == "OverlapLayerModule") {
        module.viewgroup_items?.forEach { child ->
             val childAnchor = evaluateProp("position_anchor", child.position_anchor).ifEmpty { "CENTER" }.uppercase()
             
             // Calculate local anchor offset relative to Center (since parentOffset is center)
             var anchorX = 0f
             var anchorY = 0f
             
             if (childAnchor.contains("LEFT")) anchorX = -parentWidth / 2f
             if (childAnchor.contains("RIGHT")) anchorX = parentWidth / 2f
             if (childAnchor.contains("TOP")) anchorY = -parentHeight / 2f
             if (childAnchor.contains("BOTTOM")) anchorY = parentHeight / 2f
             
             val anchorOffset = Offset(anchorX, anchorY)
             drawLayer(child, engine, textMeasurer, parentOffset + anchorOffset, rawW, rawH)
        }
    } else if (type == "StackLayerModule") {
        // basic stack drawing implementation
    } else if (type == "ShapeModule") {
        val sType = evaluateProp("shape_type", module.shape_type).ifEmpty { "RECT" }
        val drawStyle = if (fillStyle == "STROKE") Stroke(width = strokeWidth) else Fill

        if (sType == "CIRCLE") {
            drawCircle(
                color = paintColor,
                radius = rawW / 2f,
                center = currentOffset,
                style = drawStyle
            )
        } else {
            drawRoundRect(
                color = paintColor,
                topLeft = Offset(currentOffset.x - rawW / 2f, currentOffset.y - rawH / 2f),
                size = Size(rawW, rawH),
                cornerRadius = CornerRadius(cornersRaw, cornersRaw),
                style = drawStyle
            )
        }
    } else if (type == "TextModule") {
        val textRaw = evaluateProp("text_expression", module.text_expression)
        val textSize = evaluateProp("text_size", module.text_size).toFloatOrNull() ?: 20f
        
        val textLayoutResult = textMeasurer.measure(
            text = textRaw,
            style = TextStyle(color = paintColor, fontSize = textSize.sp)
        )
        
        drawText(
            textLayoutResult = textLayoutResult,
            topLeft = Offset(currentOffset.x - textLayoutResult.size.width / 2f, currentOffset.y - textLayoutResult.size.height / 2f)
        )
    }
}
