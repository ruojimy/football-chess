package com.xiech.chessball.core

object ReplayCodec {
    fun toJson(records: List<ActionRecord>): String =
        buildString {
            appendLine("{")
            appendLine("  \"version\": 1,")
            appendLine("  \"actions\": [")
            records.forEachIndexed { index, record ->
                append("    ")
                append(recordToJson(record))
                if (index != records.lastIndex) append(",")
                appendLine()
            }
            appendLine("  ]")
            appendLine("}")
        }

    fun fromJson(json: String): List<ActionRecord> {
        val actionsBlock = Regex(""""actions"\s*:\s*\[(.*)]""", RegexOption.DOT_MATCHES_ALL)
            .find(json)
            ?.groupValues
            ?.get(1)
            ?: return emptyList()

        return Regex("""\{([^{}]*)}""")
            .findAll(actionsBlock)
            .mapNotNull { match -> recordFromJsonObject(match.groupValues[1]) }
            .toList()
    }

    fun replayStates(records: List<ActionRecord>): List<GameState> {
        val states = mutableListOf(GameState.initial())
        var state = GameState.initial()
        for (record in records) {
            val result = ChessballRules.apply(state, record.action)
            if (!result.accepted) break
            state = result.state
            states += state
        }
        return states
    }

    fun replayStates(json: String): List<GameState> =
        replayStates(fromJson(json))

    private fun recordToJson(record: ActionRecord): String {
        val action = record.action
        val fields = when (action) {
            is GameAction.Layout -> coords("layout", action.from, action.to)
            is GameAction.PlaceBall -> "\"type\":\"place_ball\",\"row\":${action.at.row},\"col\":${action.at.col}"
            is GameAction.Move -> coords("move", action.from, action.to)
            is GameAction.Kick -> coords("kick", action.from, action.to)
            is GameAction.Catch -> "\"type\":\"catch\",\"catchSide\":\"${action.side.name.lowercase()}\""
        }
        val side = record.side?.name?.lowercase()
        return "{$fields,\"side\":${side?.let { "\"$it\"" } ?: "null"},\"turnsBefore\":${record.turnsBefore}}"
    }

    private fun coords(type: String, from: Position, to: Position): String =
        "\"type\":\"$type\",\"sr\":${from.row},\"sc\":${from.col},\"er\":${to.row},\"ec\":${to.col}"

    private fun recordFromJsonObject(raw: String): ActionRecord? {
        val type = stringField(raw, "type") ?: return null
        val action = when (type) {
            "layout" -> GameAction.Layout(from(raw), to(raw))
            "move" -> GameAction.Move(from(raw), to(raw))
            "kick" -> GameAction.Kick(from(raw), to(raw))
            "place_ball" -> GameAction.PlaceBall(Position(intField(raw, "row"), intField(raw, "col")))
            "catch" -> GameAction.Catch(sideField(raw, "catchSide") ?: return null)
            else -> return null
        }
        return ActionRecord(
            action = action,
            side = sideField(raw, "side"),
            turnsBefore = intFieldOrNull(raw, "turnsBefore") ?: 0,
        )
    }

    private fun from(raw: String): Position =
        Position(intField(raw, "sr"), intField(raw, "sc"))

    private fun to(raw: String): Position =
        Position(intField(raw, "er"), intField(raw, "ec"))

    private fun intField(raw: String, name: String): Int =
        intFieldOrNull(raw, name) ?: 0

    private fun intFieldOrNull(raw: String, name: String): Int? =
        Regex(""""$name"\s*:\s*(-?\d+)""")
            .find(raw)
            ?.groupValues
            ?.get(1)
            ?.toIntOrNull()

    private fun stringField(raw: String, name: String): String? =
        Regex(""""$name"\s*:\s*"([^"]*)"""")
            .find(raw)
            ?.groupValues
            ?.get(1)

    private fun sideField(raw: String, name: String): Side? =
        when (stringField(raw, name)) {
            "white" -> Side.WHITE
            "black" -> Side.BLACK
            else -> null
        }
}
