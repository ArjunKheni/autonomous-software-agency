package dev.agency.streakorchard

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import dev.agency.streakorchard.ui.AddHabitDialog
import dev.agency.streakorchard.ui.HomeScreen
import dev.agency.streakorchard.ui.OrchardScreen
import dev.agency.streakorchard.ui.StatsScreen
import java.time.LocalDate
import kotlinx.coroutines.delay

@Composable
fun StreakOrchardApp(vm: HabitsViewModel = viewModel(), autoRefreshDate: Boolean = true) {
    val habits by vm.habits.collectAsStateWithLifecycle()
    var tab by rememberSaveable { mutableIntStateOf(0) }
    var adding by rememberSaveable { mutableStateOf(false) }
    // Re-read the date every 30s so a streak rolls over correctly when midnight passes with the app open.
    val today by produceState(initialValue = LocalDate.now(), autoRefreshDate) {
        if (autoRefreshDate) {
            while (true) {
                delay(30_000)
                value = LocalDate.now()
            }
        }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                listOf("Today", "Orchard", "Progress").forEachIndexed { i, label ->
                    NavigationBarItem(selected = tab == i, onClick = { tab = i }, icon = { TabIcon(i, tab == i) }, label = { Text(label) })
                }
            }
        },
        floatingActionButton = {
            if (tab == 0) {
                FloatingActionButton(
                    onClick = { adding = true },
                    containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.semantics { contentDescription = "Plant a new habit" },
                ) { Text("+", style = MaterialTheme.typography.headlineMedium) }
            }
        },
    ) { padding ->
        val m = Modifier.padding(padding)
        when (tab) {
            0 -> HomeScreen(habits, today, onToggle = { id -> vm.toggleToday(id, today) }, onDelete = vm::delete, onAdd = { adding = true }, modifier = m)
            1 -> OrchardScreen(habits, today, modifier = m)
            else -> StatsScreen(habits, today, modifier = m)
        }
    }
    if (adding) AddHabitDialog(onDismiss = { adding = false }, onAdd = { n, s -> vm.add(n, s); adding = false })
}

@Composable
private fun TabIcon(index: Int, selected: Boolean) {
    val color = if (selected) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant
    Canvas(Modifier.size(24.dp)) {
        val s = size.minDimension
        when (index) {
            0 -> { // sun over a line: "today"
                drawCircle(color, radius = s * 0.22f, center = Offset(s / 2, s * 0.44f), style = Stroke(width = s * 0.09f))
                drawLine(color, Offset(s * 0.15f, s * 0.84f), Offset(s * 0.85f, s * 0.84f), strokeWidth = s * 0.09f)
            }
            1 -> { // tree
                drawCircle(color, radius = s * 0.30f, center = Offset(s / 2, s * 0.38f), style = Stroke(width = s * 0.09f))
                drawLine(color, Offset(s / 2, s * 0.68f), Offset(s / 2, s * 0.92f), strokeWidth = s * 0.09f)
            }
            else -> { // bars
                val bw = s * 0.16f
                listOf(0.30f to 0.35f, 0.50f to 0.60f, 0.70f to 0.85f).forEach { (x, hgt) ->
                    drawRect(color, Offset(s * x - bw / 2, s * (0.92f - hgt * 0.7f)), Size(bw, s * hgt * 0.7f))
                }
            }
        }
    }
}
