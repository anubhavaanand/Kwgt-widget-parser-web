package com.kwgt.player.parser

import android.content.Context
import android.net.Uri
import java.io.InputStream
import java.util.zip.ZipInputStream

class ZipParser(private val context: Context) {
    fun extractPresetJson(uri: Uri): String? {
        val inputStream: InputStream? = context.contentResolver.openInputStream(uri)
        if (inputStream == null) return null
        
        var presetJsonStr: String? = null
        
        ZipInputStream(inputStream).use { zis ->
            var entry = zis.nextEntry
            while (entry != null) {
                if (entry.name == "preset.json") {
                    presetJsonStr = zis.bufferedReader().use { it.readText() }
                    break
                }
                entry = zis.nextEntry
            }
        }
        
        return presetJsonStr
    }
}
