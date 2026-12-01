package dev.agency.streakorchard.ui

import androidx.compose.animation.core.EaseInOut
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.animateFloat
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import android.provider.Settings
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import dev.agency.streakorchard.logic.TreeStage

/** Turn ambient motion (the canopy sway) off, e.g. in tests. The app also honours Android's "Remove animations". */
val LocalAmbientMotion = androidx.compose.runtime.compositionLocalOf { true }

/** One tree to draw. */
data class OrchardTree(val species: Int, val stage: TreeStage)

/** The orchard illustration, drawn entirely in code (no image assets): sky, hills and one tree per habit. */
@Composable
fun OrchardCanvas(trees: List<OrchardTree>, modifier: Modifier = Modifier, height: Dp = 220.dp) {
    val dark = isSystemInDarkTheme()
    // Respect Android's "Remove animations" setting: no ambient motion for people who turn it off.
    val resolver = LocalContext.current.contentResolver
    val allowed = LocalAmbientMotion.current
    val motionOn = remember(allowed) { allowed && Settings.Global.getFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) != 0f }
    val sway by if (motionOn) {
        rememberInfiniteTransition(label = "sway").animateFloat(
            initialValue = -1.6f, targetValue = 1.6f,
            animationSpec = infiniteRepeatable(tween(3400, easing = EaseInOut), RepeatMode.Reverse), label = "sway",
        )
    } else {
        remember { mutableFloatStateOf(0f) }
    }
    val description = if (trees.isEmpty()) "An empty orchard waiting for your first habit"
    else "Your orchard with ${trees.size} ${if (trees.size == 1) "tree" else "trees"}"

    Canvas(modifier.fillMaxWidth().height(height).semantics { contentDescription = description }) {
        val w = size.width
        val h = size.height
        // sky (calm sunrise by day, deep dusk at night)
        val top = if (dark) Color(0xFF1B1A2E) else Color(0xFFFFF1E6)
        val bottom = if (dark) Color(0xFF2E2C52) else Color(0xFFFFFAF5)
        drawRect(Brush.verticalGradient(listOf(top, bottom)))
        // sun / moon glow
        val glow = if (dark) Color(0x33CFC8FF) else Color(0x66FFD27D)
        drawCircle(glow, radius = h * 0.42f, center = Offset(w * 0.82f, h * 0.22f))
        drawCircle(if (dark) Color(0xFFE9E5FF) else Color(0xFFFFC857), radius = h * 0.09f, center = Offset(w * 0.82f, h * 0.22f))
        // far and near hills
        drawHill(Color(if (dark) 0xFF1F3B2D else 0xFFB8E68A), h * 0.58f, h * 0.10f, w, h, 0.9f)
        drawHill(Color(if (dark) 0xFF2A5A3A else 0xFF7ED957), h * 0.72f, h * 0.08f, w, h, 1.7f)
        // trees along the near hill
        if (trees.isNotEmpty()) {
            val slots = trees.size
            val gap = w / (slots + 1)
            trees.forEachIndexed { i, t ->
                val x = gap * (i + 1)
                val y = h * 0.80f + (if (i % 2 == 0) 0f else -h * 0.04f)
                drawTree(t, Offset(x, y), (h * 0.46f).coerceAtMost(gap * 1.15f), sway, dark)
            }
        }
    }
}

private fun DrawScope.drawHill(color: Color, baseY: Float, amp: Float, w: Float, h: Float, phase: Float) {
    val p = Path().apply {
        moveTo(0f, h)
        lineTo(0f, baseY)
        val steps = 24
        for (i in 0..steps) {
            val x = w * i / steps
            val y = baseY - amp * kotlin.math.sin(phase * Math.PI * i / steps + phase).toFloat()
            lineTo(x, y)
        }
        lineTo(w, h)
        close()
    }
    drawPath(p, color)
}

internal fun DrawScope.drawTree(tree: OrchardTree, base: Offset, size: Float, swayDeg: Float, dark: Boolean) {
    val canopy = TreePalette.canopy[tree.species]
    val shade = TreePalette.shade[tree.species]
    val fruit = TreePalette.fruit[tree.species]
    val trunk = if (dark) Color(0xFF8D6446) else Color(0xFF7A4B2A)
    // shadow
    drawOval(Color(0x22000000), topLeft = Offset(base.x - size * 0.30f, base.y - size * 0.03f), size = Size(size * 0.60f, size * 0.09f))
    when (tree.stage) {
        TreeStage.SEED -> {
            drawArc(Color(0xFF8B5E3C), 180f, 180f, true, Offset(base.x - size * 0.14f, base.y - size * 0.10f), Size(size * 0.28f, size * 0.18f))
            drawCircle(canopy, size * 0.035f, Offset(base.x, base.y - size * 0.13f))
        }
        TreeStage.SPROUT -> {
            val stem = size * 0.30f
            drawLine(shade, base, Offset(base.x, base.y - stem), strokeWidth = size * 0.045f)
            rotate(-30f + swayDeg * 2, Offset(base.x, base.y - stem)) {
                drawOval(canopy, Offset(base.x - size * 0.20f, base.y - stem - size * 0.055f), Size(size * 0.20f, size * 0.11f))
            }
            rotate(30f + swayDeg * 2, Offset(base.x, base.y - stem)) {
                drawOval(canopy, Offset(base.x, base.y - stem - size * 0.055f), Size(size * 0.20f, size * 0.11f))
            }
        }
        TreeStage.SAPLING -> {
            val stem = size * 0.36f
            drawRoundRect(trunk, Offset(base.x - size * 0.03f, base.y - stem), Size(size * 0.06f, stem), CornerRadius(size * 0.03f))
            rotate(swayDeg, Offset(base.x, base.y - stem)) {
                drawCircle(shade, size * 0.20f, Offset(base.x + size * 0.015f, base.y - stem - size * 0.10f))
                drawCircle(canopy, size * 0.19f, Offset(base.x, base.y - stem - size * 0.12f))
            }
        }
        TreeStage.TREE, TreeStage.FRUIT_TREE -> {
            val stem = size * 0.44f
            drawRoundRect(trunk, Offset(base.x - size * 0.05f, base.y - stem), Size(size * 0.10f, stem), CornerRadius(size * 0.05f))
            rotate(swayDeg, Offset(base.x, base.y - stem)) {
                val cy = base.y - stem - size * 0.14f
                drawCircle(shade, size * 0.26f, Offset(base.x - size * 0.17f, cy + size * 0.06f))
                drawCircle(shade, size * 0.26f, Offset(base.x + size * 0.17f, cy + size * 0.06f))
                drawCircle(canopy, size * 0.30f, Offset(base.x, cy - size * 0.02f))
                drawCircle(Color(0x33FFFFFF), size * 0.11f, Offset(base.x - size * 0.09f, cy - size * 0.10f))
                if (tree.stage == TreeStage.FRUIT_TREE) {
                    listOf(Offset(-0.16f, 0.02f), Offset(0.12f, -0.08f), Offset(0.20f, 0.12f), Offset(-0.04f, 0.14f), Offset(-0.22f, 0.15f)).forEach {
                        drawCircle(fruit, size * 0.045f, Offset(base.x + size * it.x, cy + size * it.y))
                        drawCircle(Color(0x66FFFFFF), size * 0.015f, Offset(base.x + size * it.x - size * 0.012f, cy + size * it.y - size * 0.014f))
                    }
                }
            }
        }
    }
}
