package com.kwgt.player.parser

import com.google.gson.GsonBuilder

class JsonParser {
    fun parseKwgtPreset(jsonString: String): KwgtPreset {
        val gson = GsonBuilder().create()
        return gson.fromJson(jsonString, KwgtPreset::class.java)
    }
}
