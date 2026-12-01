package dev.agency.streakorchard.logic

import java.time.LocalDate

/** How far a habit's tree has grown. Driven only by the current streak. */
enum class TreeStage(val label: String, val minStreak: Int) {
    SEED("Seed", 0),
    SPROUT("Sprout", 1),
    SAPLING("Sapling", 3),
    TREE("Tree", 7),
    FRUIT_TREE("Fruit tree", 21),
}

/** Pure streak maths (no Android types) so it is trivial to unit test. */
object Streaks {
    /**
     * Consecutive days ending today. A streak stays alive until the end of the day, so if today is not checked yet
     * but yesterday is, the streak continues from yesterday.
     */
    fun currentStreak(days: Set<LocalDate>, today: LocalDate): Int {
        var cursor = when {
            today in days -> today
            today.minusDays(1) in days -> today.minusDays(1)
            else -> return 0
        }
        var count = 0
        while (cursor in days) {
            count++
            cursor = cursor.minusDays(1)
        }
        return count
    }

    /** Longest run of consecutive days ever. */
    fun bestStreak(days: Set<LocalDate>): Int {
        if (days.isEmpty()) return 0
        val sorted = days.sorted()
        var best = 1
        var run = 1
        for (i in 1 until sorted.size) {
            if (sorted[i - 1].plusDays(1) == sorted[i]) {
                run++
                if (run > best) best = run
            } else {
                run = 1
            }
        }
        return best
    }

    fun stageFor(streak: Int): TreeStage = when {
        streak >= TreeStage.FRUIT_TREE.minStreak -> TreeStage.FRUIT_TREE
        streak >= TreeStage.TREE.minStreak -> TreeStage.TREE
        streak >= TreeStage.SAPLING.minStreak -> TreeStage.SAPLING
        streak >= TreeStage.SPROUT.minStreak -> TreeStage.SPROUT
        else -> TreeStage.SEED
    }

    /** Check-ins for the last [count] days, oldest first, ending today. */
    fun lastDays(days: Set<LocalDate>, today: LocalDate, count: Int = 7): List<Boolean> =
        (count - 1 downTo 0).map { today.minusDays(it.toLong()) in days }

    /** Days left until the next growth stage, or null when fully grown. */
    fun daysToNextStage(streak: Int): Int? {
        val next = TreeStage.values().firstOrNull { it.minStreak > streak } ?: return null
        return next.minStreak - streak
    }
}
