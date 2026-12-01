@file:OptIn(ExperimentalJsExport::class)

import com.xiech.chessball.core.*
import kotlin.random.Random

private fun GameAction.wire(): String {
    fun pair(tag: String, a: Position, b: Position) = "$tag ${a.row} ${a.col} ${b.row} ${b.col}"
    return when (this) {
        is GameAction.Layout -> pair("L", from, to)
        is GameAction.Move -> pair("M", from, to)
        is GameAction.Kick -> pair("K", from, to)
        is GameAction.PlaceBall -> "B ${at.row} ${at.col}"
        is GameAction.Catch -> "C ${side.name}"
    }
}

private fun parse(line: String): GameAction? {
    val fields = line.split(' ')
    fun pos(i: Int): Position? {
        val row = fields.getOrNull(i)?.toIntOrNull() ?: return null
        val col = fields.getOrNull(i+1)?.toIntOrNull() ?: return null
        return Position(row, col).takeIf { it.inside() }
    }
    if (fields.size == 2 && fields[0] == "C") return Side.entries.find { it.name == fields[1] }?.let { GameAction.Catch(it) }
    val from = pos(1) ?: return null
    if (fields.size == 3 && fields[0] == "B") return GameAction.PlaceBall(from)
    if (fields.size != 5) return null
    val to = pos(3) ?: return null
    return when (fields[0]) {
        "L" -> GameAction.Layout(from, to)
        "M" -> GameAction.Move(from, to)
        "K" -> GameAction.Kick(from, to)
        else -> null
    }
}

@JsExport
class FootballMatch {
    internal var state = GameState.initial()
    val phase: String get() = state.phase.name
    val winner: String get() = state.winner?.name ?: ""
    val message: String get() = state.message
    val warning: String get() = state.warning
    val movementSide: String get() = ChessballRules.sideByTurns(state.turns).name
    val defensiveRemaining: Int get() = ChessballRules.DEFENSIVE_ATTEMPTS - state.defensiveAttempts
    val currentRules: Boolean get() = state.currentRules
    fun useLegacyRules() {
        require(state.phase == GamePhase.LAYOUT) { "仅可在布局阶段选择旧规则" }
        state = state.copy(currentRules = false)
    }
    val turns: Int get() = state.turns
    val actor: String get() = when (state.phase) {
        GamePhase.LAYOUT -> ChessballRules.layoutSide(state.board).name
        GamePhase.BALL_PLACEMENT -> Side.BLACK.name
        GamePhase.PLAY -> ChessballRules.activeSide(state).name
        GamePhase.FINISHED -> ""
    }
    fun apply(side: String, line: String): String {
        val action = parse(line) ?: return "无效着法"
        if (action is GameAction.Catch && action.side.name != side || action !is GameAction.Catch && actor != side) return "尚未轮到本方"
        val result = ChessballRules.apply(state, action)
        if (!result.accepted) return result.error ?: "非法着法"
        state = result.state.copy(records = emptyList())
        return ""
    }
    fun copyPosition(): FootballMatch = FootballMatch().also { it.state = state }
    fun catchSource(side: String): String {
        val team = Side.valueOf(side)
        val source = ChessballRules.kingCatchPositions(state, team)?.second ?: return ""
        val holder = state.board[source].piece ?: return "loose"
        return if (holder.side == team) "own" else "opponent"
    }
    fun legalTargets(fromIndex: Int, mode: String): IntArray {
        if (state.phase != GamePhase.PLAY || fromIndex !in 0 until BOARD_ROWS * BOARD_COLS) return intArrayOf()
        val from = Position(fromIndex / BOARD_COLS, fromIndex % BOARD_COLS)
        val piece = state.board[from].piece ?: return intArrayOf()
        if (piece.side != ChessballRules.activeSide(state)) return intArrayOf()
        if (mode != "M" && mode != "K" || mode == "K" && !piece.hasBall) return intArrayOf()
        return state.board.positions().filter { to ->
            if (!state.board[to].terrain.isBoardCell) return@filter false
            val action = if (mode == "K") GameAction.Kick(from, to) else GameAction.Move(from, to)
            ChessballRules.apply(state, action).accepted
        }.map { it.row * BOARD_COLS + it.col }.toList().toIntArray()
    }
    fun cells(): Array<String> = state.board.positions().map { pos ->
        val sq = state.board[pos]
        val piece = sq.piece
        when {
            piece != null -> (if (piece.side == Side.WHITE) "w" else "b") + piece.kind.name.lowercase() + if (piece.hasBall) "*" else ""
            sq.looseBall -> "ball"
            else -> sq.terrain.name.lowercase()
        }
    }.toList().toTypedArray()
}
@JsExport
class FootballBot(side: String, seed: Int, fast: Boolean, possession: Int, advance: Int, support: Int, shot: Int) {
    private val seat = Side.valueOf(side)
    private val bot = StrategicChessballAi(seat, seat == Side.WHITE, Random(seed), fast, EvaluationWeights(possession, advance, support, shot))
    fun choose(match: FootballMatch): String = bot.chooseAction(match.state)?.wire() ?: ""
}
