package dev.agency.streakorchard

import dev.agency.streakorchard.logic.Streaks
import dev.agency.streakorchard.logic.TreeStage
import java.time.LocalDate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class StreaksTest {
    private val today = LocalDate.of(2026, 3, 15)
    private fun days(vararg offsets: Int) = offsets.map { today.minusDays(it.toLong()) }.toSet()

    @Test fun emptyHistoryHasNoStreak() {
        assertEquals(0, Streaks.currentStreak(emptySet(), today))
        assertEquals(0, Streaks.bestStreak(emptySet()))
    }

    @Test fun streakCountsBackFromToday() {
        assertEquals(3, Streaks.currentStreak(days(0, 1, 2), today))
    }

    @Test fun streakSurvivesUntilEndOfToday() {
        // yesterday and the day before are checked, today is not yet
        assertEquals(2, Streaks.currentStreak(days(1, 2), today))
    }

    @Test fun missingYesterdayBreaksTheStreak() {
        assertEquals(1, Streaks.currentStreak(days(0, 2, 3), today))
        assertEquals(0, Streaks.currentStreak(days(2, 3), today))
    }

    @Test fun bestStreakFindsTheLongestRun() {
        assertEquals(4, Streaks.bestStreak(days(0, 1, 5, 6, 7, 8, 12)))
    }

    @Test fun monthBoundaryIsHandled() {
        val firstOfMonth = LocalDate.of(2026, 3, 1)
        val set = setOf(firstOfMonth, firstOfMonth.minusDays(1), firstOfMonth.minusDays(2))
        assertEquals(3, Streaks.currentStreak(set, firstOfMonth))
    }

    @Test fun treeGrowsWithTheStreak() {
        assertEquals(TreeStage.SEED, Streaks.stageFor(0))
        assertEquals(TreeStage.SPROUT, Streaks.stageFor(1))
        assertEquals(TreeStage.SPROUT, Streaks.stageFor(2))
        assertEquals(TreeStage.SAPLING, Streaks.stageFor(3))
        assertEquals(TreeStage.SAPLING, Streaks.stageFor(6))
        assertEquals(TreeStage.TREE, Streaks.stageFor(7))
        assertEquals(TreeStage.TREE, Streaks.stageFor(20))
        assertEquals(TreeStage.FRUIT_TREE, Streaks.stageFor(21))
    }

    @Test fun lastDaysIsOldestFirstEndingToday() {
        assertEquals(listOf(false, false, false, false, true, false, true), Streaks.lastDays(days(0, 2), today))
    }

    @Test fun daysToNextStage() {
        assertEquals(1, Streaks.daysToNextStage(0))
        assertEquals(1, Streaks.daysToNextStage(2))
        assertEquals(14, Streaks.daysToNextStage(7))
        assertNull(Streaks.daysToNextStage(21))
    }
}
