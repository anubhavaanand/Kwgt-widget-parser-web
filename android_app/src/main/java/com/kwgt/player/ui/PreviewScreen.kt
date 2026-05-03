package com.kwgt.player.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.kwgt.player.engine.KflEngine
import com.kwgt.player.parser.JsonParser
import com.kwgt.player.parser.KwgtPreset
import com.kwgt.player.parser.ZipParser
import com.kwgt.player.renderer.KwgtCanvasRenderer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun PreviewScreen() {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    var preset by remember { mutableStateOf<KwgtPreset?>(null) }
    var engine by remember { mutableStateOf<KflEngine?>(null) }
    var isLoading by remember { mutableStateOf(false) }

    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        if (uri != null) {
            isLoading = true
            coroutineScope.launch {
                withContext(Dispatchers.IO) {
                    val zipParser = ZipParser(context)
                    val jsonStr = zipParser.extractPresetJson(uri)
                    if (jsonStr != null) {
                        val parsed = JsonParser().parseKwgtPreset(jsonStr)
                        val eng = KflEngine(parsed.preset_root.globals_list, parsed.preset_info)
                        withContext(Dispatchers.Main) {
                            preset = parsed
                            engine = eng
                            isLoading = false
                        }
                    } else {
                        withContext(Dispatchers.Main) {
                            isLoading = false
                        }
                    }
                }
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFE5E5E5)),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Button(
            onClick = { launcher.launch("*/*") },
            modifier = Modifier.padding(16.dp)
        ) {
            Text("Select .kwgt File")
        }

        if (isLoading) {
            CircularProgressIndicator(modifier = Modifier.padding(16.dp))
        }

        preset?.let { p ->
            engine?.let { e ->
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    KwgtCanvasRenderer(
                        modifier = Modifier
                            .width(p.preset_info.width.dp)
                            .height(p.preset_info.height.dp)
                            .background(Color.DarkGray), // So we can see the canvas bounds
                        module = p.preset_root,
                        engine = e
                    )
                }
            }
        }
    }
}
