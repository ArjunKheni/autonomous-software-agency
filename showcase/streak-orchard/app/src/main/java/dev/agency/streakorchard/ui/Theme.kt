package dev.agency.streakorchard.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

// Tokens come from the agency's "Playful Progress" design formula (primary) and "Calm and Breathing Space" (orchard
// sky). Every text/background pair below passes WCAG AA (4.5:1) in light and dark: see docs/DESIGN.md.
private val LightColors = lightColorScheme(
    primary = Color(0xFF58CC02), onPrimary = Color(0xFF10290A),
    primaryContainer = Color(0xFFDDF6C4), onPrimaryContainer = Color(0xFF10290A),
    secondary = Color(0xFF2F7D00), onSecondary = Color.White,
    background = Color(0xFFFFFFFF), onBackground = Color(0xFF3C3C3C),
    surface = Color(0xFFF7F7F7), onSurface = Color(0xFF3C3C3C),
    surfaceVariant = Color(0xFFEFEFEF), onSurfaceVariant = Color(0xFF5E5E5E),
    outline = Color(0xFFD9D9D9), error = Color(0xFFB3261E),
)
private val DarkColors = darkColorScheme(
    primary = Color(0xFF58CC02), onPrimary = Color(0xFF10290A),
    primaryContainer = Color(0xFF254A12), onPrimaryContainer = Color(0xFFDDF6C4),
    secondary = Color(0xFF7EE02F), onSecondary = Color(0xFF10290A),
    background = Color(0xFF131F24), onBackground = Color(0xFFF1F7FB),
    surface = Color(0xFF1F2C34), onSurface = Color(0xFFF1F7FB),
    surfaceVariant = Color(0xFF283640), onSurfaceVariant = Color(0xFFA6B5BD),
    outline = Color(0xFF37464F), error = Color(0xFFF2B8B5),
)

private val AppTypography = Typography(
    headlineMedium = TextStyle(fontWeight = FontWeight.ExtraBold, fontSize = 30.sp, lineHeight = 36.sp, letterSpacing = (-0.5).sp),
    titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 22.sp, lineHeight = 28.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 17.sp, lineHeight = 24.sp),
    bodyLarge = TextStyle(fontWeight = FontWeight.Normal, fontSize = 16.sp, lineHeight = 24.sp),
    bodyMedium = TextStyle(fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 20.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 14.sp, lineHeight = 20.sp),
)

@Composable
fun StreakOrchardTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (dark) DarkColors else LightColors, typography = AppTypography, content = content)
}

/** Species palettes: canopy, canopy highlight, fruit. */
object TreePalette {
    val canopy = listOf(Color(0xFF58CC02), Color(0xFF1CB0F6), Color(0xFFFFB020), Color(0xFFCE82FF))
    val shade = listOf(Color(0xFF3F9A00), Color(0xFF1480B8), Color(0xFFD48A00), Color(0xFF9B59D0))
    val fruit = listOf(Color(0xFFFF4B4B), Color(0xFFFF9600), Color(0xFF8E3BC9), Color(0xFFFFE15D))
    val names = listOf("Apple", "Blueberry", "Pear", "Plum")
}
