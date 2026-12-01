package dev.agency.streakorchard

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import dev.agency.streakorchard.data.Habit
import dev.agency.streakorchard.data.HabitStore
import java.time.LocalDate
import java.util.UUID
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class HabitsViewModel(app: Application) : AndroidViewModel(app) {
    private val store = HabitStore(app)
    private val state = MutableStateFlow(store.load())
    val habits: StateFlow<List<Habit>> = state.asStateFlow()

    private fun update(change: (List<Habit>) -> List<Habit>) {
        val next = change(state.value)
        state.value = next
        store.save(next)
    }

    fun add(name: String, tree: Int) {
        val clean = name.trim().take(HabitStore.MAX_NAME)
        if (clean.isEmpty()) return
        update { it + Habit(UUID.randomUUID().toString(), clean, tree.coerceIn(0, 3), LocalDate.now(), emptySet()) }
    }

    fun toggleToday(id: String, today: LocalDate = LocalDate.now()) = update { list ->
        list.map { h ->
            if (h.id != id) h else h.copy(days = if (today in h.days) h.days - today else h.days + today)
        }
    }

    fun delete(id: String) = update { list -> list.filter { it.id != id } }
}
