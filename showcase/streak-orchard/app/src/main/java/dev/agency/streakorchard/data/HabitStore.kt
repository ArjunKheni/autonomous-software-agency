package dev.agency.streakorchard.data

import android.content.Context
import java.time.LocalDate
import org.json.JSONArray
import org.json.JSONObject

/**
 * Local-only storage. Habits live in this app's private SharedPreferences as JSON: no network, no account,
 * no analytics. A corrupt entry is skipped instead of crashing the app.
 */
class HabitStore(context: Context) {
    private val prefs = context.getSharedPreferences(FILE, Context.MODE_PRIVATE)

    fun load(): List<Habit> {
        val raw = prefs.getString(KEY, null) ?: return emptyList()
        val array = runCatching { JSONArray(raw) }.getOrNull() ?: return emptyList()
        return (0 until array.length()).mapNotNull { index ->
            runCatching { parse(array.getJSONObject(index)) }.getOrNull()
        }
    }

    fun save(habits: List<Habit>) {
        val array = JSONArray()
        habits.forEach { array.put(toJson(it)) }
        prefs.edit().putString(KEY, array.toString()).apply()
    }

    private fun parse(o: JSONObject): Habit {
        val days = o.getJSONArray("days")
        return Habit(
            id = o.getString("id"),
            name = o.getString("name").take(MAX_NAME),
            tree = o.optInt("tree", 0).coerceIn(0, 3),
            createdOn = LocalDate.parse(o.getString("createdOn")),
            days = (0 until days.length()).mapNotNull { runCatching { LocalDate.parse(days.getString(it)) }.getOrNull() }.toSet(),
        )
    }

    private fun toJson(h: Habit) = JSONObject()
        .put("id", h.id)
        .put("name", h.name)
        .put("tree", h.tree)
        .put("createdOn", h.createdOn.toString())
        .put("days", JSONArray(h.days.sorted().map { it.toString() }))

    companion object {
        const val FILE = "streak_orchard"
        const val KEY = "habits"
        const val MAX_NAME = 40
    }
}
