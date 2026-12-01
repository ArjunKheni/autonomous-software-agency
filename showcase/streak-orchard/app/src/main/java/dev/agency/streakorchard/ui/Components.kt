package dev.agency.streakorchard.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp

/** A 52dp round check-in button with a springy pop. Min touch target is 48dp. */
@Composable
fun CheckButton(checked: Boolean, habitName: String, onToggle: () -> Unit, modifier: Modifier = Modifier) {
    val scale by animateFloatAsState(if (checked) 1.0f else 0.94f, spring(Spring.DampingRatioMediumBouncy, Spring.StiffnessMedium), label = "pop")
    val bg by animateColorAsState(if (checked) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant, label = "bg")
    val ring = if (checked) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline
    val mark = MaterialTheme.colorScheme.onPrimary
    Box(
        modifier
            .size(52.dp)
            .scale(scale)
            .clip(CircleShape)
            .background(bg)
            .clickable(onClick = onToggle)
            .semantics {
                role = Role.Checkbox
                contentDescription = "Check in $habitName for today"
                stateDescription = if (checked) "Done today" else "Not done yet"
            },
        contentAlignment = Alignment.Center,
    ) {
        Canvas(Modifier.size(52.dp)) {
            drawCircle(ring, radius = size.minDimension / 2f - 1.5.dp.toPx(), style = Stroke(width = 3.dp.toPx()))
            if (checked) {
                val p = Path().apply {
                    moveTo(size.width * 0.30f, size.height * 0.52f)
                    lineTo(size.width * 0.45f, size.height * 0.66f)
                    lineTo(size.width * 0.72f, size.height * 0.36f)
                }
                drawPath(p, mark, style = Stroke(width = 4.5.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
            }
        }
    }
}

/** Seven little dots for the last seven days. */
@Composable
fun WeekDots(done: List<Boolean>, modifier: Modifier = Modifier) {
    val on = MaterialTheme.colorScheme.primary
    val off = MaterialTheme.colorScheme.outline
    Row(modifier.semantics { contentDescription = "${done.count { it }} of the last ${done.size} days done" }) {
        done.forEachIndexed { i, d ->
            Box(Modifier.size(10.dp).clip(CircleShape).background(if (d) on else off))
            if (i < done.lastIndex) Box(Modifier.size(6.dp))
        }
    }
}

/** Little round species swatch used in pickers and lists. */
@Composable
fun SpeciesDot(species: Int, size: androidx.compose.ui.unit.Dp = 28.dp, selected: Boolean = false) {
    Canvas(Modifier.size(size)) {
        drawCircle(TreePalette.canopy[species], radius = this.size.minDimension / 2f)
        drawCircle(Color(0x33FFFFFF), radius = this.size.minDimension / 5f, center = Offset(this.size.width * 0.38f, this.size.height * 0.36f))
        if (selected) drawCircle(Color(0xFF3C3C3C), radius = this.size.minDimension / 2f + 2.dp.toPx(), style = Stroke(width = 2.dp.toPx()))
    }
}
