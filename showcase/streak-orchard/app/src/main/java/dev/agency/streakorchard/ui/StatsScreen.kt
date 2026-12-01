package dev.agency.streakorchard.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import dev.agency.streakorchard.data.Habit
import dev.agency.streakorchard.logic.Streaks
import java.time.LocalDate

@Composable
fun StatsScreen(habits: List<Habit>, today: LocalDate, modifier: Modifier = Modifier) {
    val total = habits.sumOf { it.days.size }
    val best = habits.maxOfOrNull { Streaks.bestStreak(it.days) } ?: 0
    val week = habits.sumOf { Streaks.lastDays(it.days, today, 7).count { d -> d } }
    LazyColumn(modifier, contentPadding = PaddingValues(20.dp, 12.dp, 20.dp, 40.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Text("Your progress", style = MaterialTheme.typography.headlineMedium, modifier = Modifier.padding(top = 8.dp))
            Text("Quiet numbers. No pressure.", style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                StatCard("Check-ins", total.toString(), Modifier.weight(1f))
                StatCard("Best streak", "$best d", Modifier.weight(1f))
                StatCard("This week", week.toString(), Modifier.weight(1f))
            }
        }
        items(habits, key = { it.id }) { h ->
            Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        SpeciesDot(h.tree, 24.dp)
                        Text(h.name, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(start = 10.dp))
                    }
                    Text("Last 5 weeks", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 6.dp, bottom = 10.dp))
                    HeatGrid(h, today)
                }
            }
        }
    }
}

@Composable
private fun StatCard(label: String, value: String, modifier: Modifier) {
    Card(modifier, shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(Modifier.padding(14.dp)) {
            Text(value, style = MaterialTheme.typography.titleLarge)
            Text(label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

/** 5 weeks x 7 days, oldest top-left, today bottom-right. */
@Composable
private fun HeatGrid(habit: Habit, today: LocalDate) {
    val on = MaterialTheme.colorScheme.primary
    val off = MaterialTheme.colorScheme.surfaceVariant
    val days = Streaks.lastDays(habit.days, today, 35)
    Column(Modifier.semantics { contentDescription = "${days.count { it }} check-ins in the last 35 days" }, verticalArrangement = Arrangement.spacedBy(5.dp)) {
        days.chunked(7).forEach { week ->
            Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                week.forEach { done -> Box(Modifier.size(34.dp).clip(RoundedCornerShape(9.dp)).background(if (done) on else off)) }
            }
        }
    }
}
