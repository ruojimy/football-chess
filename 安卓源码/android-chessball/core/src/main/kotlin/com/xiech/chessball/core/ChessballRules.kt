package com.xiech.chessball.core

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sign

object ChessballRules {
    const val DEFENSIVE_ATTEMPTS = 3
    fun sideByTurns(turns: Int): Side =
        if (turns % 4 == 0 || turns % 4 == 1) Side.WHITE else Side.BLACK

    fun activeSide(state: GameState): Side =
        findBallHolder(state.board)?.second?.side ?: sideByTurns(state.turns)

    fun moveStepRemaining(side: Side, turns: Int): Boolean = sideByTurns(turns) == side

    fun needsBallRelease(state: GameState): Boolean {
        val holder = findBallHolder(state.board)?.second ?: return false
        return state.phase == GamePhase.PLAY && !moveStepRemaining(holder.side, state.turns)
    }

    fun apply(state: GameState, action: GameAction): RuleResult =
        when (action) {
            is GameAction.Layout -> layout(state, action)
            is GameAction.PlaceBall -> placeBall(state, action)
            is GameAction.Move -> move(state, action)
            is GameAction.Kick -> kick(state, action)
            is GameAction.Catch -> catch(state, action)
        }

    fun legalActionsForSide(state: GameState, side: Side): List<GameAction> {
        val actions = mutableListOf<GameAction>()
        if (state.phase == GamePhase.FINISHED) return actions

        if (state.phase == GamePhase.PLAY) {
            if (kingCatchPositions(state, side) != null) actions += GameAction.Catch(side)
            for (from in state.board.positions()) {
                val piece = state.board[from].piece ?: continue
                if (piece.side != side) continue
                for (to in state.board.positions()) {
                    actions += GameAction.Move(from, to)
                    if (piece.hasBall) actions += GameAction.Kick(from, to)
                }
            }
        }

        return actions.filter { apply(state, it).accepted }
    }

    fun findBallHolder(board: Board): Pair<Position, Piece>? =
        board.positions()
            .mapNotNull { pos -> board[pos].piece?.takeIf { it.hasBall }?.let { pos to it } }
            .firstOrNull()

    fun findLooseBall(board: Board): Position? =
        board.positions().firstOrNull { board[it].looseBall }

    private fun layout(state: GameState, action: GameAction.Layout): RuleResult {
        if (state.phase != GamePhase.LAYOUT) return reject(state, "现在不是布局阶段。")
        if (!action.from.inside() || !action.to.inside()) return reject(state, "坐标越界。")

        val fromSquare = state.board[action.from]
        val piece = fromSquare.piece ?: return reject(state, "请选择待摆放棋子。")
        if (fromSquare.terrain != Terrain.STAGING) return reject(state, "布局只能从下方备棋区拿棋。")
        val toSquare = state.board[action.to]
        if (!toSquare.terrain.acceptsMove || toSquare.piece != null || toSquare.looseBall) {
            return reject(state, "目标格不能摆放。")
        }
        if (piece.side != layoutSide(state.board)) return reject(state, "还没轮到这一方布局。")
        if (!layoutCellAllowed(piece, action.to)) return reject(state, "这个棋子不能摆到该区域。")

        val cells = state.board.toMutableCells()
        cells[action.from.row][action.from.col] = fromSquare.copy(piece = null)
        cells[action.to.row][action.to.col] = toSquare.copy(piece = piece)
        val board = Board.from(cells)
        val nextPhase = if (board.positions().none { board[it].terrain == Terrain.STAGING && board[it].piece != null }) {
            GamePhase.BALL_PLACEMENT
        } else {
            GamePhase.LAYOUT
        }
        val message = if (nextPhase == GamePhase.BALL_PLACEMENT) {
            "布局完成：黑方放球。"
        } else {
            "布局阶段：${sideName(layoutSide(board))}摆一枚棋。"
        }
        return accept(state, board, nextPhase, state.turns, null, action, piece.side, message)
    }

    private fun placeBall(state: GameState, action: GameAction.PlaceBall): RuleResult {
        if (state.phase != GamePhase.BALL_PLACEMENT) return reject(state, "现在不是放球阶段。")
        if (!action.at.inside()) return reject(state, "坐标越界。")
        val square = state.board[action.at]
        if (state.currentRules && action.at.col !in 5..8) return reject(state, "黑方须在中场（第 5 至 8 列）放球。")
        if (!square.terrain.acceptsMove || square.piece != null || square.looseBall) {
            return reject(state, "球只能放到空棋盘格。")
        }

        val board = state.board.update(action.at, square.copy(looseBall = true))
        return accept(state, board, GamePhase.PLAY, 0, null, action, Side.BLACK, "对局开始：白方行动。")
    }

    private fun move(state: GameState, action: GameAction.Move): RuleResult {
        if (state.phase != GamePhase.PLAY) return reject(state, "现在不是对局阶段。")
        if (!action.from.inside() || !action.to.inside()) return reject(state, "坐标越界。")

        val fromSquare = state.board[action.from]
        val piece = fromSquare.piece ?: return reject(state, "起点没有棋子。")
        val side = activeSide(state)
        if (piece.side != side) return reject(state, "现在轮到${sideName(side)}。")
        if (!moveStepRemaining(piece.side, state.turns)) return reject(state, "现在是${sideName(sideByTurns(state.turns))}的移动回合，持球方只能传球或射门。")

        val toSquare = state.board[action.to]
        if (!toSquare.terrain.acceptsMove || toSquare.piece != null) return reject(state, "目标格不能移动进入。")
        if (!geometryLegal(piece.kind, action.from, action.to, state.turns, kick = false)) {
            return reject(state, "棋子走法不合法。")
        }
        if (piece.kind.isLongPiece() && !pathClearForLongPiece(state.board, action.from, action.to)) {
            return reject(state, "长兵器路径被棋子挡住。")
        }

        val cells = state.board.toMutableCells()
        val gainedBall = piece.hasBall || toSquare.looseBall || ballOnPath(state.board, action.from, action.to)
        clearLooseBallOnPath(cells, action.from, action.to)
        cells[action.from.row][action.from.col] = fromSquare.copy(piece = null)
        cells[action.to.row][action.to.col] = toSquare.copy(piece = piece.copy(hasBall = gainedBall), looseBall = false)

        val nextTurns = state.turns + 1
        val board = Board.from(cells)
        val message = if (needsBallRelease(state.copy(board = board, turns = nextTurns))) {
            "${sideName(piece.side)}两步已用完，请传/踢球释放球权。"
        } else {
            "${sideName(activeSide(state.copy(board = board, turns = nextTurns)))}行动。"
        }
        return accept(state, board, GamePhase.PLAY, nextTurns, null, action, piece.side, message)
    }

    private fun kick(state: GameState, action: GameAction.Kick): RuleResult {
        if (state.phase != GamePhase.PLAY) return reject(state, "现在不是对局阶段。")
        if (!action.from.inside() || !action.to.inside()) return reject(state, "坐标越界。")

        val fromSquare = state.board[action.from]
        val piece = fromSquare.piece ?: return reject(state, "起点没有棋子。")
        if (!piece.hasBall) return reject(state, "只有持球棋子可以传/踢。")
        if (piece.side != activeSide(state)) return reject(state, "现在轮到${sideName(activeSide(state))}。")
        if (!geometryLegal(piece.kind, action.from, action.to, state.turns, kick = true)) {
            return reject(state, "传/踢路线不合法。")
        }
        if (piece.kind.isLongPiece() && !pathClearForLongPiece(state.board, action.from, action.to)) {
            return reject(state, "传/踢路径被棋子挡住。")
        }

        val target = state.board[action.to]
        if (!target.terrain.isBoardCell || target.looseBall) return reject(state, "球不能踢到这里。")
        val ownGoal = if (piece.side == Side.WHITE) Terrain.WHITE_GOAL else Terrain.BLACK_GOAL

        val cells = state.board.toMutableCells()
        cells[action.from.row][action.from.col] = fromSquare.copy(piece = piece.copy(hasBall = false))

        val winner = when (target.terrain) {
            Terrain.WHITE_GOAL -> Side.BLACK
            Terrain.BLACK_GOAL -> Side.WHITE
            else -> null
        }
        if (winner == null) {
            cells[action.to.row][action.to.col] = if (target.piece != null) {
                target.copy(piece = target.piece.copy(hasBall = true))
            } else {
                target.copy(looseBall = true)
            }
        } else if (state.currentRules) {
            cells[action.to.row][action.to.col] = target.copy(looseBall = true)
        }

        val phase = if (winner == null) GamePhase.PLAY else GamePhase.FINISHED
        val board = Board.from(cells)
        val message = winner?.let {
            if (state.currentRules && target.terrain == ownGoal) "${sideName(piece.side)}乌龙球，${sideName(it)}获胜。"
            else "${sideName(it)}进球获胜。"
        }
            ?: "${sideName(activeSide(state.copy(board = board)))}行动。"
        return accept(state, board, phase, state.turns, winner, action, piece.side, message)
    }

    fun kingCatchPositions(state: GameState, side: Side): Pair<Position, Position>? {
        if (state.phase != GamePhase.PLAY) return null
        if (state.currentRules && side != sideByTurns(state.turns) && state.defensiveAttempts >= DEFENSIVE_ATTEMPTS) return null
        val king = state.board.positions().firstOrNull { pos ->
            state.board[pos].piece == Piece(side, PieceKind.KING)
        } ?: return null
        val source = adjacentEight(king).firstOrNull { pos ->
            val square = state.board[pos]
            square.looseBall || square.piece?.hasBall == true
        } ?: return null
        return king to source
    }

    private fun catch(state: GameState, action: GameAction.Catch): RuleResult {
        if (state.phase != GamePhase.PLAY) return reject(state, "现在不是对局阶段。")
        val defending = state.currentRules && action.side != sideByTurns(state.turns)
        if (defending && state.defensiveAttempts >= DEFENSIVE_ATTEMPTS) {
            return reject(state, "本次防守回合的三次抢球机会已用完。")
        }
        val target = kingCatchPositions(state, action.side)
        if (target == null) {
            if (!defending) return reject(state, "王八格内没有可抢的球。")
            // A miss spends an attempt but creates no new board position or pass-chain event.
            return RuleResult(state.copy(defensiveAttempts = state.defensiveAttempts + 1,
                records = state.records + ActionRecord(action, action.side, state.turns),
                message = "${sideName(action.side)}王抢空。"))
        }
        val (kingPos, source) = target

        val cells = state.board.toMutableCells()
        val sourceSquare = state.board[source]
        cells[source.row][source.col] = if (sourceSquare.piece != null) {
            sourceSquare.copy(piece = sourceSquare.piece.copy(hasBall = false))
        } else {
            sourceSquare.copy(looseBall = false)
        }
        val kingSquare = state.board[kingPos]
        cells[kingPos.row][kingPos.col] = kingSquare.copy(piece = kingSquare.piece?.copy(hasBall = true))

        val board = Board.from(cells)
        return accept(state, board, GamePhase.PLAY, state.turns, null, action, action.side, "${sideName(action.side)}王抢到球。")
    }

    fun layoutSide(board: Board): Side {
        val remaining = board.positions().count { board[it].terrain == Terrain.STAGING && board[it].piece != null }
        val placed = 16 - remaining
        return if (placed % 4 == 0 || placed % 4 == 1) Side.WHITE else Side.BLACK
    }

    private fun layoutCellAllowed(piece: Piece, pos: Position): Boolean =
        when (piece.side) {
            Side.WHITE -> if (piece.kind == PieceKind.KNIGHT || piece.kind == PieceKind.QUEEN) pos.col <= 8 else pos.col <= 4
            Side.BLACK -> if (piece.kind == PieceKind.KNIGHT || piece.kind == PieceKind.QUEEN) pos.col >= 5 else pos.col >= 9
        } && pos.row in 0..8

    private fun geometryLegal(kind: PieceKind, from: Position, to: Position, turns: Int, kick: Boolean): Boolean {
        val dr = abs(to.row - from.row)
        val dc = abs(to.col - from.col)
        if (dr == 0 && dc == 0) return false
        return when (kind) {
            PieceKind.KNIGHT -> (dr == 1 && dc == 2) || (dr == 2 && dc == 1)
            PieceKind.KING -> if (!kick) {
                max(dr, dc) == 1
            } else {
                max(dr, dc) in 1..4 && (dr == 0 || dc == 0 || dr == dc)
            }
            PieceKind.ROOK -> (dr == 0 || dc == 0) && max(dr, dc) <= 3
            PieceKind.BISHOP -> dr == dc && dr <= 3
            PieceKind.QUEEN -> {
                val rookMode = if (kick) turns % 2 == 0 else turns % 2 == 1
                max(dr, dc) <= 4 && if (rookMode) (dr == 0 || dc == 0) else (dr == dc)
            }
        }
    }

    private fun PieceKind.isLongPiece(): Boolean =
        this == PieceKind.ROOK || this == PieceKind.BISHOP || this == PieceKind.QUEEN

    private fun pathClearForLongPiece(board: Board, from: Position, to: Position): Boolean {
        val step = lineStep(from, to) ?: return false
        var row = from.row + step.first
        var col = from.col + step.second
        while (row != to.row || col != to.col) {
            if (board[Position(row, col)].piece != null) return false
            row += step.first
            col += step.second
        }
        return true
    }

    private fun ballOnPath(board: Board, from: Position, to: Position): Boolean {
        val step = lineStep(from, to) ?: return false
        var row = from.row + step.first
        var col = from.col + step.second
        while (row != to.row || col != to.col) {
            if (board[Position(row, col)].looseBall) return true
            row += step.first
            col += step.second
        }
        return false
    }

    private fun clearLooseBallOnPath(cells: Array<Array<Square>>, from: Position, to: Position) {
        val step = lineStep(from, to) ?: return
        var row = from.row + step.first
        var col = from.col + step.second
        while (row != to.row || col != to.col) {
            cells[row][col] = cells[row][col].copy(looseBall = false)
            row += step.first
            col += step.second
        }
    }

    private fun lineStep(from: Position, to: Position): Pair<Int, Int>? {
        val dr = to.row - from.row
        val dc = to.col - from.col
        val line = dr == 0 || dc == 0 || abs(dr) == abs(dc)
        if (!line) return null
        return dr.sign to dc.sign
    }

    private fun adjacentEight(pos: Position): List<Position> =
        buildList {
            for (r in pos.row - 1..pos.row + 1) {
                for (c in pos.col - 1..pos.col + 1) {
                    val next = Position(r, c)
                    if (next != pos && next.inside() && r in 0..8 && c in 1..12) add(next)
                }
            }
        }

    private fun accept(
        old: GameState,
        board: Board,
        phase: GamePhase,
        turns: Int,
        winner: Side?,
        action: GameAction,
        side: Side?,
        message: String,
    ): RuleResult {
        val next = old.copy(
                board = board,
                phase = phase,
                turns = turns,
                winner = winner,
                records = old.records + ActionRecord(action, side, old.turns),
                message = message,
                warning = "",
        )
        if (!old.currentRules || phase != GamePhase.PLAY) return RuleResult(next)
        val turn = turns / 2
        val attempts = when {
            turn != old.turns / 2 -> 0
            action is GameAction.Catch && action.side != sideByTurns(turns) -> old.defensiveAttempts + 1
            else -> old.defensiveAttempts
        }
        val key = buildString {
            append(turns % 4)
            for (r in 0..8) for (c in 1..12) {
                val cell = board[Position(r, c)]
                val p = cell.piece
                val value = if (p == null) (if (cell.looseBall) 1 else 0)
                    else 2 + p.kind.ordinal + 5 * p.side.ordinal + (if (p.hasBall) 10 else 0)
                append(('A'.code + value).toChar())
            }
        }
        val handler = if (action is GameAction.Kick || action is GameAction.Catch) side else null
        val visit = PositionVisit(key, turn, handler, old.positions)
        var past = old.positions
        var sameChain = handler != null
        var inChain = 1
        var distinctTurns = 1
        var lastTurn = turn
        while (past != null) {
            if (past.key == key) {
                if (sameChain && past.turn == turn) inChain++
                if (past.turn != lastTurn) { distinctTurns++; lastTurn = past.turn }
            }
            sameChain = sameChain && past.ballActionBy == handler && past.turn == turn
            past = past.previous
        }
        val tracked = next.copy(positions = visit, defensiveAttempts = attempts)
        return RuleResult(when {
            inChain >= 3 && handler != null -> tracked.copy(phase = GamePhase.FINISHED, winner = handler.opponent,
                message = "${sideName(handler)}同回合连续传球三次重复，${sideName(handler.opponent)}胜。")
            distinctTurns >= 3 -> tracked.copy(phase = GamePhase.FINISHED, message = "不同回合三次重复局面，和棋。")
            inChain == 2 && handler != null -> tracked.copy(warning = "警告：本回合传球第二次出现相同局面，再次重复将判${sideName(handler)}负。")
            distinctTurns == 2 -> tracked.copy(warning = "相同局面已出现在两个不同回合，第三个回合再次出现将判和。")
            else -> tracked
        })
    }

    private fun reject(state: GameState, message: String): RuleResult =
        RuleResult(state.copy(message = message), message)

    fun sideName(side: Side): String = if (side == Side.WHITE) "白方" else "黑方"
}
