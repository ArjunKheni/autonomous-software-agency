package dev.agency.streakorchard.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp

@Composable
fun AddHabitDialog(onDismiss: () -> Unit, onAdd: (String, Int) -> Unit) {
    var name by rememberSaveable { mutableStateOf("") }
    var species by rememberSaveable { mutableIntStateOf(0) }
    val valid = name.isNotBlank()
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Plant a habit") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                OutlinedTextField(
                    value = name, onValueChange = { name = it.take(40) }, singleLine = true, label = { Text("What will you do daily?") },
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                )
                Text("Pick a tree")
                Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                    TreePalette.names.forEachIndexed { i, label ->
                        Column(Modifier.clickable { species = i }.padding(4.dp).semantics { contentDescription = "$label tree" + if (species == i) ", selected" else "" }) {
                            SpeciesDot(i, 36.dp, selected = species == i)
                        }
                    }
                }
            }
        },
        confirmButton = { TextButton(enabled = valid, onClick = { onAdd(name, species) }) { Text("Plant it") } },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } },
    )
}
