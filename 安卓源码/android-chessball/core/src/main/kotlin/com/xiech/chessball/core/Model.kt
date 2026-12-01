package com.xiech.chessball.core

const val BOARD_ROWS = 11
const val BOARD_COLS = 14

enum class Side {
    WHITE,
    BLACK;

    val opponent: Side
        get() = if (this == WHITE) BLACK else WHITE
}

enum class PieceKind {
    ROOK,
    KNIGHT,
    BISHOP,
    KING,
    QUEEN
}

data class Piece(
    val side: Side,
    val kind: PieceKind,
    val hasBall: Boolean = false,
)

enum class Terrain {
    OFF_BOARD,
    LIGHT,
    DARK,
    WHITE_GOAL,
    BLACK_GOAL,
    STAGING;

    val isBoardCell: Boolean
        get() = this == LIGHT || this == DARK || this == WHITE_GOAL || this == BLACK_GOAL

    val acceptsMove: Boolean
        get() = this == LIGHT || this == DARK
}

data class Square(
    val terrain: Terrain,
    val piece: Piece? = null,
    val looseBall: Boolean = false,
) {
    init {
        require(!(piece != null && looseBall)) { "A square cannot contain a piece and a loose ball." }
    }
}

data class Position(val row: Int, val col: Int) {
    fun inside(): Boolean = row in 0 until BOARD_ROWS && col in 0 until BOARD_COLS
}

class Board private constructor(private val cells: List<List<Square>>) {
    operator fun get(pos: Position): Square = cells[pos.row][pos.col]

    fun update(pos: Position, square: Square): Board =
        Board(
            cells.mapIndexed { r, row ->
                if (r != pos.row) {
                    row
                } else {
                    row.mapIndexed { c, old -> if (c == pos.col) square else old }
                }
            },
        )

    fun positions(): Sequence<Position> = sequence {
        for (r in 0 until BOARD_ROWS) {
            for (c in 0 until BOARD_COLS) {
                yield(Position(r, c))
            }
        }
    }

    fun toMutableCells(): Array<Array<Square>> =
        Array(BOARD_ROWS) { r -> Array(BOARD_COLS) { c -> cells[r][c] } }

    companion object {
        fun from(cells: Array<Array<Square>>): Board =
            Board(cells.map { it.toList() })

        fun initial(): Board {
            val cells = Array(BOARD_ROWS) { r ->
                Array(BOARD_COLS) { c ->
                    Square(initialTerrain(r, c))
                }
            }

            for (c in 3..10) {
                val whiteKind = when (c) {
                    3, 4 -> PieceKind.ROOK
                    5, 6 -> PieceKind.KNIGHT
                    7, 8 -> PieceKind.BISHOP
                    9 -> PieceKind.KING
                    else -> PieceKind.QUEEN
                }
                val blackKind = when (c) {
                    3, 4 -> PieceKind.ROOK
                    5, 6 -> PieceKind.KNIGHT
                    7, 8 -> PieceKind.BISHOP
                    9 -> PieceKind.KING
                    else -> PieceKind.QUEEN
                }
                cells[9][c] = cells[9][c].copy(piece = Piece(Side.WHITE, whiteKind))
                cells[10][c] = cells[10][c].copy(piece = Piece(Side.BLACK, blackKind))
            }

            return from(cells)
        }

        fun initialTerrain(row: Int, col: Int): Terrain =
            when {
                row in 9..10 -> Terrain.STAGING
                row in 3..5 && col == 0 -> Terrain.WHITE_GOAL
                row in 3..5 && col == BOARD_COLS - 1 -> Terrain.BLACK_GOAL
                row !in 0..8 -> Terrain.OFF_BOARD
                col == 0 || col == BOARD_COLS - 1 -> Terrain.OFF_BOARD
                (row + col) % 2 == 1 -> Terrain.LIGHT
                else -> Terrain.DARK
            }
    }
}

enum class GamePhase {
    LAYOUT,
    BALL_PLACEMENT,
    PLAY,
    FINISHED
}

sealed interface GameAction {
    data class Layout(val from: Position, val to: Position) : GameAction
    data class PlaceBall(val at: Position) : GameAction
    data class Move(val from: Position, val to: Position) : GameAction
    data class Kick(val from: Position, val to: Position) : GameAction
    data class Catch(val side: Side) : GameAction
}

data class ActionRecord(
    val action: GameAction,
    val side: Side?,
    val turnsBefore: Int,
)

// Immutable history is shared by replay checkpoints and speculative AI positions.
class PositionVisit(val key: String, val turn: Int, val ballActionBy: Side?, val previous: PositionVisit?)

data class GameState(
    val board: Board = Board.initial(),
    val phase: GamePhase = GamePhase.LAYOUT,
    val turns: Int = 0,
    val winner: Side? = null,
    val records: List<ActionRecord> = emptyList(),
    val message: String = "布局阶段：白方先摆一枚棋。",
    val currentRules: Boolean = true,
    val defensiveAttempts: Int = 0,
    val positions: PositionVisit? = null,
    val warning: String = "",
) {
    companion object {
        fun initial(): GameState = GameState()
    }
}

data class RuleResult(
    val state: GameState,
    val error: String? = null,
) {
    val accepted: Boolean
        get() = error == null
}
