package dev.agency.streakorchard.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import dev.agency.streakorchard.data.Habit
import dev.agency.streakorchard.logic.Streaks
import java.time.LocalDate

@Composable
fun OrchardScreen(habits: List<Habit>, today: LocalDate, modifier: Modifier = Modifier) {
    val trees = habits.map { OrchardTree(it.tree, Streaks.stageFor(Streaks.currentStreak(it.days, today))) }
    LazyColumn(modifier, contentPadding = PaddingValues(20.dp, 12.dp, 20.dp, 40.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Text("The orchard", style = MaterialTheme.typography.headlineMedium, modifier = Modifier.padding(top = 8.dp))
            Text("Every tree is a habit. Keep the streak alive and it grows.", style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        item {
            Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                OrchardCanvas(trees, Modifier.clip(RoundedCornerShape(28.dp)), height = 300.dp)
            }
        }
        items(habits, key = { it.id }) { h ->
            val streak = Streaks.currentStreak(h.days, today)
            val stage = Streaks.stageFor(streak)
            val next = Streaks.daysToNextStage(streak)
            Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    SpeciesDot(h.tree, 36.dp)
                    Column(Modifier.padding(start = 14.dp)) {
                        Text(h.name, style = MaterialTheme.typography.titleMedium)
                        Text("${TreePalette.names[h.tree]} · ${stage.label}", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(
                            if (next == null) "Fully grown. Keep it fruiting." else "$next more ${if (next == 1) "day" else "days"} to grow",
                            style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.secondary,
                        )
                    }
                }
            }
        }
    }
}
