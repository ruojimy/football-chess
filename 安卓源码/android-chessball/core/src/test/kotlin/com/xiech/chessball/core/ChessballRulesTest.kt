package com.xiech.chessball.core

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertTrue
import kotlin.random.Random

class ChessballRulesTest {
    @Test
    fun rookCanPickUpLooseBallByPassingThroughIt() {
        var state = GameState(
            board = emptyBoard()
                .put(Position(4, 2), Piece(Side.WHITE, PieceKind.ROOK))
                .withLooseBall(Position(4, 3)),
            phase = GamePhase.PLAY,
        )

        val result = ChessballRules.apply(state, GameAction.Move(Position(4, 2), Position(4, 5)))

        assertTrue(result.accepted)
        state = result.state
        assertEquals(Piece(Side.WHITE, PieceKind.ROOK, hasBall = true), state.board[Position(4, 5)].piece)
        assertFalse(state.board[Position(4, 3)].looseBall)
    }

    @Test
    fun eitherKingCanTakeAnyBallInAllEightAdjacentSquares() {
        val king = Position(4, 4)
        for (side in Side.entries) {
            val base = emptyBoard().put(king, Piece(side, PieceKind.KING))
            for (row in 3..5) for (col in 3..5) {
                val source = Position(row, col)
                if (source == king) continue
                for (owner in listOf(null, Side.WHITE, Side.BLACK)) {
                    val board = if (owner == null) base.withLooseBall(source)
                        else base.put(source, Piece(owner, PieceKind.ROOK, hasBall = true))
                    val state = GameState(board = board, phase = GamePhase.PLAY, turns = 3)
                    val result = ChessballRules.apply(state, GameAction.Catch(side))
                    assertTrue(result.accepted)
                    assertEquals(state.turns, result.state.turns)
                    assertEquals(Piece(side, PieceKind.KING, hasBall = true), result.state.board[king].piece)
                    assertFalse(result.state.board[source].looseBall)
                    assertEquals(owner?.let { Piece(it, PieceKind.ROOK) }, result.state.board[source].piece)
                    val miss = ChessballRules.apply(result.state, GameAction.Catch(side))
                    assertEquals(side != ChessballRules.sideByTurns(state.turns), miss.accepted)
                    assertEquals(result.state.board, miss.state.board)
                }
            }
            val far = GameState(board = base.withLooseBall(Position(4, 6)), phase = GamePhase.PLAY)
            assertEquals(side != ChessballRules.sideByTurns(far.turns), ChessballRules.apply(far, GameAction.Catch(side)).accepted)
        }
    }

    @Test
    fun queenMoveAndKickUseOppositeParityFromCppRules() {
        val board = emptyBoard().put(Position(4, 4), Piece(Side.WHITE, PieceKind.QUEEN))
        val state = GameState(board = board, phase = GamePhase.PLAY, turns = 0)

        assertFalse(ChessballRules.apply(state, GameAction.Move(Position(4, 4), Position(4, 8))).accepted)
        assertTrue(ChessballRules.apply(state, GameAction.Move(Position(4, 4), Position(7, 7))).accepted)

        val holding = state.copy(board = board.put(Position(4, 4), Piece(Side.WHITE, PieceKind.QUEEN, hasBall = true)))
        assertTrue(ChessballRules.apply(holding, GameAction.Kick(Position(4, 4), Position(4, 8))).accepted)
        assertFalse(ChessballRules.apply(holding, GameAction.Kick(Position(4, 4), Position(7, 7))).accepted)
    }

    @Test
    fun holderCannotMoveAfterTwoStepsAndMustReleaseBall() {
        val state = GameState(
            board = emptyBoard().put(Position(4, 4), Piece(Side.WHITE, PieceKind.ROOK, hasBall = true)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val move = ChessballRules.apply(state, GameAction.Move(Position(4, 4), Position(4, 5)))
        val kick = ChessballRules.apply(state, GameAction.Kick(Position(4, 4), Position(4, 5)))

        assertFalse(move.accepted)
        assertTrue(kick.accepted)
    }

    @Test
    fun replayJsonRecordsCoreActions() {
        val state = GameState(
            board = emptyBoard().put(Position(4, 4), Piece(Side.WHITE, PieceKind.ROOK, hasBall = true)),
            phase = GamePhase.PLAY,
        )

        val result = ChessballRules.apply(state, GameAction.Kick(Position(4, 4), Position(4, 6)))
        val json = ReplayCodec.toJson(result.state.records)

        assertTrue(json.contains("\"type\":\"kick\""))
        assertNotNull(json)
    }

    @Test
    fun replayJsonRoundTripsActionsAndRebuildsStates() {
        var state = GameState.initial()
        val actions = listOf(
            GameAction.Layout(Position(9, 3), Position(4, 2)),
            GameAction.Layout(Position(9, 4), Position(3, 3)),
            GameAction.Layout(Position(10, 9), Position(4, 12)),
            GameAction.Layout(Position(10, 10), Position(4, 10)),
            GameAction.Layout(Position(9, 5), Position(4, 4)),
            GameAction.Layout(Position(9, 6), Position(5, 6)),
            GameAction.Layout(Position(10, 3), Position(3, 10)),
            GameAction.Layout(Position(10, 4), Position(5, 11)),
            GameAction.Layout(Position(9, 7), Position(2, 2)),
            GameAction.Layout(Position(9, 8), Position(6, 4)),
            GameAction.Layout(Position(10, 7), Position(2, 10)),
            GameAction.Layout(Position(10, 8), Position(6, 12)),
            GameAction.Layout(Position(9, 9), Position(4, 1)),
            GameAction.Layout(Position(9, 10), Position(4, 7)),
            GameAction.Layout(Position(10, 5), Position(4, 8)),
            GameAction.Layout(Position(10, 6), Position(5, 9)),
            GameAction.PlaceBall(Position(4, 6)),
        )
        for (action in actions) {
            val result = ChessballRules.apply(state, action)
            assertTrue(result.accepted, "Action should be valid: $action")
            state = result.state
        }

        val json = ReplayCodec.toJson(state.records)
        val parsed = ReplayCodec.fromJson(json)
        val replayStates = ReplayCodec.replayStates(parsed)

        assertEquals(state.records.map { it.action }, parsed.map { it.action })
        assertEquals(actions.size + 1, replayStates.size)
        assertEquals(GamePhase.PLAY, replayStates.last().phase)
        assertTrue(replayStates.last().board[Position(4, 6)].looseBall)
    }

    @Test
    fun strategicAiShootsDirectGoalWhenAvailable() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 3), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true))
                .put(Position(5, 3), Piece(Side.BLACK, PieceKind.KING)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))

        assertEquals(GameAction.Kick(Position(4, 3), Position(4, 0)), action)
    }

    @Test
    fun strategicAiFastModeKeepsDirectGoalShot() {
        val state = GameState(
            board = emptyBoard().put(Position(4, 3), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK, fastMode = true).chooseAction(state))

        assertEquals(GameAction.Kick(Position(4, 3), Position(4, 0)), action)
    }

    @Test
    fun strategicAiRookStillShootsWhenDefenderKingOnlyControlsDiagonally() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 3), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true))
                .put(Position(3, 4), Piece(Side.WHITE, PieceKind.KING)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))

        assertEquals(GameAction.Kick(Position(4, 3), Position(4, 0)), action)
    }

    @Test
    fun strategicAiRookAvoidsGoalShotFromWhiteKingLeftSide() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 3), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true))
                .put(Position(4, 4), Piece(Side.WHITE, PieceKind.KING)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))

        assertTrue(action != GameAction.Kick(Position(4, 3), Position(4, 0)))
    }

    @Test
    fun strategicAiQueenRookKickUsesNarrowKingGoalControl() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 4), Piece(Side.BLACK, PieceKind.QUEEN, hasBall = true))
                .put(Position(4, 5), Piece(Side.WHITE, PieceKind.KING)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))

        assertTrue(action != GameAction.Kick(Position(4, 4), Position(4, 0)))
    }

    @Test
    fun strategicAiWhiteRookMirrorsBlackKingRightSideGoalControl() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 10), Piece(Side.WHITE, PieceKind.ROOK, hasBall = true))
                .put(Position(4, 9), Piece(Side.BLACK, PieceKind.KING)),
            phase = GamePhase.PLAY,
            turns = 0,
        )

        val action = assertNotNull(StrategicChessballAi(Side.WHITE).chooseAction(state))

        assertTrue(action != GameAction.Kick(Position(4, 10), Position(4, 13)))
    }

    @Test
    fun strategicAiChangesMoveWhenSamePositionWouldRepeat() {
        val ai = StrategicChessballAi(Side.BLACK, random = Random(7))
        val state = GameState(
            board = emptyBoard().put(Position(4, 10), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val first = assertNotNull(ai.chooseAction(state))
        val second = assertNotNull(ai.chooseAction(state))

        assertTrue(first != second, "AI should force a different move when the same full position is seen again.")
    }

    @Test
    fun strategicAiUsesKingCatchDuringOpponentTurn() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 4), Piece(Side.BLACK, PieceKind.KING))
                .withLooseBall(Position(5, 5)),
            phase = GamePhase.PLAY,
            turns = 0,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))

        assertEquals(GameAction.Catch(Side.BLACK), action)
    }

    @Test
    fun strategicAiCanMoveLongPieceThroughLooseBall() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 10), Piece(Side.BLACK, PieceKind.ROOK))
                .withLooseBall(Position(4, 8)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))
        val result = ChessballRules.apply(state, action)
        val holder = ChessballRules.findBallHolder(result.state.board)

        assertTrue(action is GameAction.Move)
        assertTrue(result.accepted)
        assertEquals(Side.BLACK, holder?.second?.side)
    }

    @Test
    fun strategicAiRookCarriesToCoverNextGoalShot() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(4, 6), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true)),
            phase = GamePhase.PLAY,
            turns = 2,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK, random = Random(11)).chooseAction(state))

        assertEquals(GameAction.Move(Position(4, 6), Position(4, 3)), action)
    }

    @Test
    fun strategicAiQueenAvoidsEnemyKingZoneWhenSafeGoalMouthCarryExists() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(3, 1), Piece(Side.WHITE, PieceKind.KING))
                .put(Position(4, 5), Piece(Side.BLACK, PieceKind.QUEEN, hasBall = true)),
            phase = GamePhase.PLAY,
            turns = 3,
        )

        val action = assertNotNull(StrategicChessballAi(Side.BLACK, random = Random(17)).chooseAction(state))
        val move = assertNotNull(action as? GameAction.Move)
        val result = ChessballRules.apply(state, move)
        val followUpShot = ChessballRules.apply(result.state, GameAction.Kick(move.to, Position(4, 0)))

        assertTrue(result.accepted)
        assertFalse(maxOf(kotlin.math.abs(move.to.row - 3), kotlin.math.abs(move.to.col - 1)) <= 1)
        assertTrue(followUpShot.accepted)
    }

    @Test
    fun strategicAiDoesNotImmediatelyRepeatOwnPassBackWithinSameTurn() {
        val state = GameState(
            board = emptyBoard()
                .put(Position(1, 5), Piece(Side.BLACK, PieceKind.ROOK, hasBall = true))
                .put(Position(1, 2), Piece(Side.BLACK, PieceKind.QUEEN)),
            phase = GamePhase.PLAY,
            turns = 2,
        )
        val ai = StrategicChessballAi(Side.BLACK, random = Random(23))

        val first = assertNotNull(ai.chooseAction(state))
        val firstResult = ChessballRules.apply(state, first)
        val second = assertNotNull(ai.chooseAction(firstResult.state))

        assertTrue(first is GameAction.Kick)
        assertTrue(firstResult.accepted)
        assertFalse(
            second is GameAction.Kick && second.from == first.to && second.to == first.from,
            "AI should not immediately pass back to a previous same-turn own-pass position.",
        )
    }

    @Test
    fun strategicAiAvoidsSameColorBishopLayoutWhenPossible() {
        var board = Board.initial()
        for (pos in board.positions().toList()) {
            if (board[pos].terrain == Terrain.STAGING) {
                board = board.clear(pos)
            }
        }
        board = board
            .put(Position(10, 8), Piece(Side.BLACK, PieceKind.BISHOP))
            .put(Position(4, 10), Piece(Side.BLACK, PieceKind.BISHOP))

        val state = GameState(board = board, phase = GamePhase.LAYOUT)
        val action = assertNotNull(StrategicChessballAi(Side.BLACK).chooseAction(state))

        assertTrue(action is GameAction.Layout)
        assertEquals(1, (action.to.row + action.to.col) % 2)
    }

    @Test
    fun strategicAiBlackQueenAndKnightsLayoutInMidfield() {
        val pieces = listOf(
            Position(10, 10) to PieceKind.QUEEN,
            Position(10, 5) to PieceKind.KNIGHT,
            Position(10, 6) to PieceKind.KNIGHT,
        )

        for ((source, kind) in pieces) {
            repeat(30) { seed ->
                var board = emptyBoard()
                board = board.put(source, Piece(Side.BLACK, kind))
                val state = GameState(board = board, phase = GamePhase.LAYOUT)
                val action = assertNotNull(StrategicChessballAi(Side.BLACK, random = Random(seed)).chooseAction(state))

                assertTrue(action is GameAction.Layout)
                assertTrue(action.to.col in 5..8, "$kind should layout in midfield, got ${action.to}")
            }
        }
    }

    @Test
    fun strategicAiOpeningUsesSeededVarietyAmongStrongCandidates() {
        val actions = (1..20)
            .mapNotNull { seed -> StrategicChessballAi(Side.WHITE, aggressiveLayout = true, random = Random(seed)).chooseAction(GameState.initial()) }
            .toSet()

        assertTrue(actions.size > 1, "AI opening should vary among strong layout candidates instead of using one fixed template.")
    }

    private fun emptyBoard(): Board {
        val cells = Array(BOARD_ROWS) { r ->
            Array(BOARD_COLS) { c -> Square(Board.initialTerrain(r, c)) }
        }
        return Board.from(cells)
    }

    private fun Board.put(pos: Position, piece: Piece): Board =
        update(pos, this[pos].copy(piece = piece, looseBall = false))

    private fun Board.withLooseBall(pos: Position): Board =
        update(pos, this[pos].copy(looseBall = true, piece = null))

    private fun Board.clear(pos: Position): Board =
        update(pos, this[pos].copy(piece = null, looseBall = false))
}
