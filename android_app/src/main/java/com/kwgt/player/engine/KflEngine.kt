package com.kwgt.player.engine

import com.kwgt.player.parser.GlobalVar
import com.kwgt.player.parser.PresetInfo
import com.kwgt.player.parser.LayerModule
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class KflEngine(
    private val globalsList: Map<String, GlobalVar>?,
    private val presetInfo: PresetInfo?
) {
    fun getGlobal(key: String): String {
        if (globalsList == null) return ""
        val matchKey = globalsList.keys.find { it.equals(key, ignoreCase = true) }
        val g = globalsList[matchKey ?: return ""] ?: return ""
        
        if (g.global_formula != null) return evaluate(g.global_formula)
        return g.value?.toString() ?: ""
    }

    fun evaluate(expression: String): String {
        if (!expression.startsWith("$") || !expression.endsWith("$")) {
            return expression
        }
        
        var inner = expression.substring(1, expression.length - 1)
        
        inner = inner.replace(Regex("df\\(([^)]+)\\)", RegexOption.IGNORE_CASE)) { matchResult ->
            val format = matchResult.groupValues[1].trim()
            try {
                // simple date formatter (note: KWGT's df() has specific formats, we map some basic ones)
                var javaFormat = format
                if (format.equals("hh", ignoreCase = true)) javaFormat = "hh"
                if (format.equals("mm", ignoreCase = true)) javaFormat = "mm"
                
                val sdf = SimpleDateFormat(javaFormat, Locale.getDefault())
                sdf.format(Date())
            } catch (e: Exception) {
                format
            }
        }
        
        // Dark mode = 1, Light mode = 0
        inner = inner.replace(Regex("si\\((darkmode)\\)", RegexOption.IGNORE_CASE)) {
            "1" 
        }
        
        inner = inner.replace(Regex("si\\((rwidth|rheight)\\)", RegexOption.IGNORE_CASE)) { matchResult ->
            val prop = matchResult.groupValues[1].lowercase()
            if (prop == "rwidth") (presetInfo?.width ?: 415).toString()
            else (presetInfo?.height ?: 542).toString()
        }
        
        inner = inner.replace(Regex("gv\\(([^)]+)\\)", RegexOption.IGNORE_CASE)) { matchResult ->
            val key = matchResult.groupValues[1]
            getGlobal(key)
        }
        
        // Very basic Math Evaluator for formulas like `415/3`
        try {
            if (inner.matches(Regex("^[0-9.]+\\s*/\\s*[0-9.]+$"))) {
                val parts = inner.split("/")
                val a = parts[0].trim().toFloat()
                val b = parts[1].trim().toFloat()
                return (a/b).toString()
            }
        } catch(e: Exception) {}
        
        return inner
    }
}
