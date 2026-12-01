package dev.agency.streakorchard.data

import java.time.LocalDate

/** One habit = one tree. [tree] picks the species (0..3); [days] are the days it was checked in. */
data class Habit(
    val id: String,
    val name: String,
    val tree: Int,
    val createdOn: LocalDate,
    val days: Set<LocalDate>,
)
