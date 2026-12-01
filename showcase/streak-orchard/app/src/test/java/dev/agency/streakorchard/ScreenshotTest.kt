package dev.agency.streakorchard

import android.app.Application
import android.graphics.Bitmap
import android.graphics.Canvas
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import dev.agency.streakorchard.data.Habit
import dev.agency.streakorchard.data.HabitStore
import dev.agency.streakorchard.ui.LocalAmbientMotion
import dev.agency.streakorchard.ui.StreakOrchardTheme
import java.io.File
import java.time.LocalDate
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Renders the REAL app (real Compose UI, real navigation, real data) to PNG files in build/screenshots.
 * No emulator: Robolectric native graphics draws the pixels. The same tests assert the screens show the right content.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-notnight-xxhdpi")
class ScreenshotTest {
    @get:Rule val rule = createAndroidComposeRule<ComponentActivity>()

    private val today = LocalDate.now()
    private fun run(vararg ranges: IntRange): Set<LocalDate> = ranges.flatMap { it.toList() }.map { today.minusDays(it.toLong()) }.toSet()

    private fun seed() {
        val ctx = ApplicationProvider.getApplicationContext<Application>()
        HabitStore(ctx).save(listOf(
            Habit("1", "Morning walk", 0, today.minusDays(60), run(0..23, 26..30, 33..33)),
            Habit("2", "Read 10 pages", 1, today.minusDays(40), run(0..8, 11..14, 17..18, 22..27)),
            Habit("3", "Drink water", 2, today.minusDays(30), run(1..4, 7..9, 12..13, 16..20)),
            Habit("4", "Stretch", 3, today.minusDays(20), run(0..0, 3..5, 8..10)),
        ))
    }

    /** Draws the activity's real view hierarchy (the Compose UI) into a PNG. */
    private fun capture(name: String) {
        rule.mainClock.advanceTimeBy(1500)
        rule.waitForIdle()
        var bmp: Bitmap? = null
        rule.runOnUiThread {
            val decor = rule.activity.window.decorView
            val b = Bitmap.createBitmap(decor.width.coerceAtLeast(1), decor.height.coerceAtLeast(1), Bitmap.Config.ARGB_8888)
            decor.draw(Canvas(b))
            bmp = b
        }
        val dir = File("build/screenshots").apply { mkdirs() }
        File(dir, "$name.png").outputStream().use { bmp!!.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun launch(dark: Boolean) {
        seed()
        val ctx = ApplicationProvider.getApplicationContext<Application>()
        Settings.Global.putFloat(ctx.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        rule.setContent {
            CompositionLocalProvider(LocalAmbientMotion provides false) {
                StreakOrchardTheme(dark = dark) { StreakOrchardApp(autoRefreshDate = false) }
            }
        }
    }

    private fun tour(dark: Boolean) {
        val s = if (dark) "dark" else "light"
        launch(dark)
        rule.mainClock.advanceTimeBy(500)
        rule.onNodeWithText("Your orchard").assertExists()
        rule.onNodeWithText("Morning walk").assertExists()
        capture("home-$s")
        rule.onNodeWithText("Orchard").performClick()
        rule.mainClock.advanceTimeBy(500)
        rule.onNodeWithText("The orchard").assertExists()
        capture("orchard-$s")
        rule.onNodeWithText("Progress").performClick()
        rule.mainClock.advanceTimeBy(500)
        rule.onNodeWithText("Your progress").assertExists()
        capture("progress-$s")
    }

    @Test fun lightTour() = tour(dark = false)

    @Test fun darkTour() = tour(dark = true)

    @Test fun checkingInGrowsTheStreak() {
        launch(dark = false)
        rule.mainClock.advanceTimeBy(500)
        // "Drink water" has a 4-day streak that is alive but not yet checked today
        rule.onNodeWithText("4-day streak  ·  Sapling").assertExists()
        rule.onNodeWithContentDescription("Check in Drink water for today").performClick()
        rule.mainClock.advanceTimeBy(500)
        rule.onNodeWithText("5-day streak  ·  Sapling").assertExists()
        rule.onNodeWithContentDescription("Check in Drink water for today").performClick()
        rule.mainClock.advanceTimeBy(500)
        rule.onNodeWithText("4-day streak  ·  Sapling").assertExists()
    }
}
