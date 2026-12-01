package dev.agency.streakorchard.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.clickable
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import dev.agency.streakorchard.data.Habit
import dev.agency.streakorchard.logic.Streaks
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle as DateTextStyle
import java.util.Locale

@Composable
fun HomeScreen(habits: List<Habit>, today: LocalDate, onToggle: (String) -> Unit, onDelete: (String) -> Unit, onAdd: () -> Unit, modifier: Modifier = Modifier) {
    val trees = habits.map { OrchardTree(it.tree, Streaks.stageFor(Streaks.currentStreak(it.days, today))) }
    val doneToday = habits.count { today in it.days }
    LazyColumn(modifier, contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 120.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Column(Modifier.padding(top = 8.dp)) {
                Text(today.dayOfWeek.getDisplayName(DateTextStyle.FULL, Locale.getDefault()) + ", " + today.format(DateTimeFormatter.ofPattern("d MMMM")), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Your orchard", style = MaterialTheme.typography.headlineMedium)
                Text(
                    if (habits.isEmpty()) "Plant a habit and watch it grow." else "$doneToday of ${habits.size} watered today",
                    style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        item {
            Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                OrchardCanvas(trees, Modifier.clip(RoundedCornerShape(28.dp)), height = 200.dp)
            }
        }
        if (habits.isEmpty()) {
            item {
                Column(Modifier.fillMaxWidth().padding(vertical = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Nothing planted yet", style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center)
                    Spacer(Modifier.height(6.dp))
                    Text("Habits you keep up grow from a seed into a fruit tree. Everything stays on your phone.", textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Spacer(Modifier.height(16.dp))
                    Button(onClick = onAdd) { Text("Plant your first habit") }
                }
            }
        }
        items(habits, key = { it.id }) { habit -> HabitCard(habit, today, onToggle = { onToggle(habit.id) }, onDelete = { onDelete(habit.id) }) }
    }
}

@Composable
private fun HabitCard(habit: Habit, today: LocalDate, onToggle: () -> Unit, onDelete: () -> Unit) {
    val streak = Streaks.currentStreak(habit.days, today)
    val stage = Streaks.stageFor(streak)
    var menu by remember { mutableStateOf(false) }
    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp),
    ) {
        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            SpeciesDot(habit.tree, 40.dp)
            Column(Modifier.weight(1f).padding(horizontal = 14.dp)) {
                Text(habit.name, style = MaterialTheme.typography.titleMedium)
                Text(
                    if (streak == 0) "Start today" else "$streak-day streak  ·  ${stage.label}",
                    style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(Modifier.height(8.dp))
                WeekDots(Streaks.lastDays(habit.days, today))
            }
            Box {
                Text(
                    "⋯", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(end = 10.dp).clickable { menu = true }.semantics { contentDescription = "More options for ${habit.name}" },
                )
                DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                    DropdownMenuItem(text = { Text("Remove habit") }, onClick = { menu = false; onDelete() })
                }
            }
            CheckButton(checked = today in habit.days, habitName = habit.name, onToggle = onToggle)
        }
    }
}
