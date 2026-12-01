package com.xiech.chessball.core

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

data class EvaluationWeights(val possession: Int = 3200, val advance: Int = 170, val support: Int = 100, val shot: Int = 9000)

interface ChessballAi {
    fun chooseAction(state: GameState): GameAction?
}

class FirstLegalAi(private val side: Side) : ChessballAi {
    override fun chooseAction(state: GameState): GameAction? =
        StrategicChessballAi(side).chooseAction(state)
}

/**
 * Android port of the software-AI logic from ai_CHESSBALL.cpp.
 *
 * The original desktop AI controls the black side. For Android white-AI modes,
 * the board is mirrored and color-swapped, the same black-side AI is run, then
 * the chosen action is mapped back to the real board.
 */
class StrategicChessballAi(
    private val side: Side,
    private val aggressiveLayout: Boolean = false,
    private val random: Random = Random.Default,
    fastMode: Boolean = false,
    weights: EvaluationWeights = EvaluationWeights(),
) : ChessballAi {
    private val engine = CppSoftwareAiPort(side, aggressiveLayout, random, fastMode, weights)

    var fastMode: Boolean = fastMode
        set(value) {
            field = value
            engine.fastMode = value
        }

    override fun chooseAction(state: GameState): GameAction? = engine.chooseAction(state)
}

private class CppSoftwareAiPort(
    private val realSide: Side,
    private val aggressiveLayout: Boolean,
    private val random: Random,
    var fastMode: Boolean,
    private val weights: EvaluationWeights,
) {
    private val memory = AiKickMemory()

    fun chooseAction(state: GameState): GameAction? =
        when (state.phase) {
            GamePhase.LAYOUT -> chooseLayout(state)
            GamePhase.BALL_PLACEMENT -> chooseBallPlacement(state)
            GamePhase.PLAY -> choosePlayAction(state)
            GamePhase.FINISHED -> null
        }

    private fun chooseLayout(state: GameState): GameAction? {
        if (layoutSide(state.board) != realSide) return null
        val board = toMatrix(state.board)
        val sources = if (realSide == Side.BLACK) {
            listOf(
                Triple(10, 9, B_KING),
                Triple(10, 3, B_ROOK),
                Triple(10, 4, B_ROOK),
                Triple(10, 7, B_BISHOP),
                Triple(10, 8, B_BISHOP),
                Triple(10, 5, B_KNIGHT),
                Triple(10, 6, B_KNIGHT),
                Triple(10, 10, B_QUEEN),
            )
        } else {
            listOf(
                Triple(9, 9, W_KING),
                Triple(9, 3, W_ROOK),
                Triple(9, 4, W_ROOK),
                Triple(9, 7, W_BISHOP),
                Triple(9, 8, W_BISHOP),
                Triple(9, 5, W_KNIGHT),
                Triple(9, 6, W_KNIGHT),
                Triple(9, 10, W_QUEEN),
            )
        }

        for ((sr, sc, piece) in sources) {
            if (board[sr][sc] != piece) continue
            val target = if (realSide == Side.BLACK) {
                chooseBlackLayoutCell(board, piece, sc, if (aggressiveLayout) LayoutProfile.OFFENSIVE else LayoutProfile.DEFENSIVE)
            } else {
                chooseWhiteAutoLayoutCell(board, piece, sc)
            }
            if (target != null) {
                val action = GameAction.Layout(Position(sr, sc), Position(target.r, target.c))
                if (ChessballRules.apply(state, action).accepted) return action
            }
        }

        return chooseNearBest(legalLayouts(state).mapNotNull { action ->
            val piece = state.board[action.from].piece ?: return@mapNotNull null
            val score = if (realSide == Side.BLACK) {
                blackLayoutScore(board, valueForPiece(piece), action.from.col, action.to.row, action.to.col, LayoutProfile.DEFENSIVE)
            } else {
                whiteAutoLayoutScore(board, valueForPiece(piece), action.from.col, action.to.row, action.to.col)
            }
            action to score
        }, window = 18)
    }

    private fun chooseBallPlacement(state: GameState): GameAction? {
        if (realSide != Side.BLACK) return null
        val board = toMatrix(state.board)
        val analysis = preparingAnalyzeChessboard(board)
        val preferred = analysis.minCell
        if (preferred != null) {
            val action = GameAction.PlaceBall(Position(preferred.r, preferred.c))
            if (ChessballRules.apply(state, action).accepted) return action
        }
        val fallback = state.board.positions()
            .map { GameAction.PlaceBall(it) }
            .filter { ChessballRules.apply(state, it).accepted }
            .map { it to -targetDanger(toMatrix(ChessballRules.apply(state, it).state.board), it.at.row, it.at.col) }
            .toList()
        return chooseNearBest(fallback, window = 2)
    }

    private fun choosePlayAction(state: GameState): GameAction? {
        val useMirror = realSide == Side.WHITE
        val board = normalizedBoardForMemory(state.board)
        val aiTurns = normalizedTurnsForMemory(state.turns)
        val source = ChessballRules.kingCatchPositions(state, realSide)?.second
        if (source != null) {
            val catch = GameAction.Catch(realSide)
            val caught = ChessballRules.apply(state, catch).state
            val after = normalizedBoardForMemory(caught.board)
            val teammate = state.board[source].piece?.side == realSide
            // Let a teammate shoot, and avoid taking back the king's own previous pass.
            if (caught.winner != realSide.opponent && (!teammate || (!hasDirectGoalKick(board, true, aiTurns) && repeatedPositionPenalty(after, aiTurns) == 0))) {
                rememberPosition(board, aiTurns)
                rememberPosition(after, aiTurns)
                return catch
            }
        }
        if (ChessballRules.activeSide(state) != realSide) return null
        rememberPosition(board, aiTurns)
        val selected = chooseBlackSearchAction(board, aiTurns) ?: return fallbackLegal(state)
        val action = if (useMirror) selected.mirrorBack().toAction() else selected.toAction()
        val result = ChessballRules.apply(state, action)
        return if (result.accepted && result.state.winner != realSide.opponent) {
            rememberExecutedKick(toMatrix(state.board), if (useMirror) selected.mirrorBack() else selected)
            val after = board.copyOfMatrix()
            applySearchMove(after, selected)
            rememberPosition(after, turnsAfterSearchMove(aiTurns, selected))
            action
        } else {
            fallbackLegal(state)
        }
    }

    private fun chooseBlackSearchAction(board: Matrix, turns: Int): SearchMove? {
        val holder = findSideBallPiece(board, blackSide = true)
        if (holder != null) {
            directGoalKick(board, true, turns)?.let { return it }
            val kick = findBestSearchKickForBlack(board, turns)
            val canCarry = sideHasMoveStepRemaining(true, turns)
            if (canCarry) {
                val carry = findBestCarryMoveForBlack(board, turns)
                if (carry != null && (kick == null || carry.score > kick.score - 8_000)) {
                    return if (kick != null && abs(carry.score - kick.score) <= 8_000) {
                        chooseNearBest(listOf(carry to carry.score, kick to kick.score), window = 8_000) ?: carry
                    } else {
                        carry
                    }
                }
            }
            return kick ?: emergencyKick(board, holder, turns)
        }

        if (!sideHasMoveStepRemaining(true, turns)) return null
        return findBestSearchMoveForBlack(board, turns)
    }

    private fun fallbackLegal(state: GameState): GameAction? =
        chooseNearBest(ChessballRules.legalActionsForSide(state, realSide).map { action ->
            val result = ChessballRules.apply(state, action)
            action to if (result.state.phase == GamePhase.FINISHED) {
                when (result.state.winner) { realSide -> 10_000_000; null -> 0; else -> -10_000_000 }
            } else {
                val resultBoard = normalizedBoardForMemory(result.state.board)
                evaluatePosition(toMatrix(result.state.board), realSide == Side.BLACK, result.state.turns) -
                    repeatedPositionPenalty(resultBoard, normalizedTurnsForMemory(result.state.turns))
            }
        }, window = 1_200)

    private fun legalLayouts(state: GameState): List<GameAction.Layout> =
        state.board.positions()
            .filter { state.board[it].terrain == Terrain.STAGING && state.board[it].piece?.side == realSide }
            .flatMap { from ->
                state.board.positions().map { to -> GameAction.Layout(from, to) }
                    .filter { ChessballRules.apply(state, it).accepted }
            }.toList()

    private fun rememberExecutedKick(board: Matrix, move: SearchMove) {
        if (move.type != MoveType.KICK || move.sr < 0 || move.er < 0) return
        val target = board[move.er][move.ec]
        val ownPass = isBlackPiece(target)
        val cycle = ownPassWouldRepeatChain(board, move)
        val fromPiece = stripBall(board[move.sr][move.sc])
        val toPiece = stripBall(target)
        memory.fromR = move.sr
        memory.fromC = move.sc
        memory.toR = move.er
        memory.toC = move.ec
        memory.consecutiveOwnPasses = if (ownPass) memory.consecutiveOwnPasses + 1 else 0
        if (ownPass) rememberOwnPass(move.sr, move.sc, move.er, move.ec, fromPiece, toPiece, cycle) else clearOwnPassChainMemory()
    }

    private fun rememberOwnPass(fromR: Int, fromC: Int, toR: Int, toC: Int, fromPiece: Int, toPiece: Int, cycle: Boolean) {
        for (i in 5 downTo 1) {
            memory.recentOwnPassFromR[i] = memory.recentOwnPassFromR[i - 1]
            memory.recentOwnPassFromC[i] = memory.recentOwnPassFromC[i - 1]
            memory.recentOwnPassToR[i] = memory.recentOwnPassToR[i - 1]
            memory.recentOwnPassToC[i] = memory.recentOwnPassToC[i - 1]
            memory.recentOwnPassFromPiece[i] = memory.recentOwnPassFromPiece[i - 1]
            memory.recentOwnPassToPiece[i] = memory.recentOwnPassToPiece[i - 1]
        }
        memory.recentOwnPassFromR[0] = fromR
        memory.recentOwnPassFromC[0] = fromC
        memory.recentOwnPassToR[0] = toR
        memory.recentOwnPassToC[0] = toC
        memory.recentOwnPassFromPiece[0] = fromPiece
        memory.recentOwnPassToPiece[0] = toPiece
        memory.recentOwnPassCount = min(memory.recentOwnPassCount + 1, 6)
        memory.generalPassCycleCount = if (cycle) min(memory.generalPassCycleCount + 1, 8) else max(memory.generalPassCycleCount - 1, 0)
    }

    private fun clearOwnPassChainMemory() {
        memory.recentOwnPassFromR.fill(-1)
        memory.recentOwnPassFromC.fill(-1)
        memory.recentOwnPassToR.fill(-1)
        memory.recentOwnPassToC.fill(-1)
        memory.recentOwnPassFromPiece.fill(-1)
        memory.recentOwnPassToPiece.fill(-1)
        memory.recentOwnPassCount = 0
        memory.generalPassCycleCount = 0
    }

    private fun findBestSearchMoveForBlack(board: Matrix, turns: Int): SearchMove? {
        val moves = generateSideMoves(board, blackSide = true, turns)
        val scored = mutableListOf<Pair<SearchMove, Int>>()
        for (move in moves) {
            val after = board.copyOfMatrix()
            applySearchMove(after, move)
            val nextTurns = turnsAfterSearchMove(turns, move)
            val nextBlackToMove = blackActiveForSearch(after, nextTurns)
            var reply = searchPosition(after, nextBlackToMove, nextTurns, rootSearchDepth(), Int.MIN_VALUE / 4, Int.MAX_VALUE / 4)
            if (moveCollectsBall(board, move)) reply += bestImmediateKickPlanScore(after, true, nextTurns) / 2
            var finalScore = reply + move.score
            val ball = findBallInfo(board)
            if (!moveCollectsBall(board, move) && !kingCanStealAfterMove(move, ball)) {
                val progress = forwardProgressForSide(true, move.sc, move.ec)
                if (!ball.blackHas && progress > 0) finalScore -= progress * 1_200
            }
            finalScore -= repeatedPositionPenalty(after, nextTurns)
            scored += move.copy(score = finalScore) to finalScore
        }
        return chooseNearBest(scored, window = searchVarietyWindow(scored.maxOfOrNull { it.second } ?: 0))?.takeIf { it.sr >= 0 }
    }

    private fun findBestSearchKickForBlack(board: Matrix, turns: Int): SearchMove? {
        val moves = generateSideMoves(board, blackSide = true, turns)
        val scored = mutableListOf<Pair<SearchMove, Int>>()
        for (move in moves) {
            if (move.type != MoveType.KICK) continue
            val after = board.copyOfMatrix()
            applySearchMove(after, move)
            val nextTurns = turnsAfterSearchMove(turns, move)
            val nextBlackToMove = blackActiveForSearch(after, nextTurns)
            val finalScore = searchPosition(after, nextBlackToMove, nextTurns, rootSearchDepth(), Int.MIN_VALUE / 4, Int.MAX_VALUE / 4) +
                move.score - blackKickMemoryPenalty(board, move, turns) - repeatedPositionPenalty(after, nextTurns)
            scored += move.copy(score = finalScore) to finalScore
        }
        return chooseNearBest(scored, window = searchVarietyWindow(scored.maxOfOrNull { it.second } ?: 0))?.takeIf { it.sr >= 0 }
    }

    private fun findBestCarryMoveForBlack(board: Matrix, turns: Int): SearchMove? {
        val scored = mutableListOf<Pair<SearchMove, Int>>()
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = board[sr][sc]
            if (!isBlackBallPiece(value)) continue
            val base = stripBall(value)
            for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
                if ((sr == er && sc == ec) || !canSideMove(board, true, value, sr, sc, er, ec, turns)) continue
                val move = SearchMove(MoveType.MOVE, sr, sc, er, ec, base, 0)
            val after = board.copyOfMatrix()
            applySearchMove(after, move)
            val nextTurns = turnsAfterSearchMove(turns, move)
            val nextBlackToMove = blackActiveForSearch(after, nextTurns)
            val score = heldBallMovePlanScore(board, true, move, turns) +
                    searchPosition(after, nextBlackToMove, nextTurns, carrySearchDepth(), Int.MIN_VALUE / 4, Int.MAX_VALUE / 4) / 3 +
                    max(0, forwardProgressForSide(true, sc, ec)) * 350 -
                    repeatedPositionPenalty(after, nextTurns)
            scored += move.copy(score = score) to score
        }
        }
        return chooseNearBest(scored, window = searchVarietyWindow(scored.maxOfOrNull { it.second } ?: 0))?.takeIf { it.sr >= 0 }
    }

    private fun searchPosition(board: Matrix, blackToMove: Boolean, turns: Int, depth: Int, alphaIn: Int, betaIn: Int): Int {
        if (depth <= 0) return evaluatePositionForBlack(board, turns)
        val moves = generateSideMoves(board, blackToMove, turns)
        if (moves.isEmpty()) return evaluatePositionForBlack(board, turns)
        val moveLimit = min(searchMoveLimit(depth), moves.size)
        var alpha = alphaIn
        var beta = betaIn
        if (blackToMove) {
            var best = Int.MIN_VALUE / 4
            for (i in 0 until moveLimit) {
                val next = board.copyOfMatrix()
                applySearchMove(next, moves[i])
                val nextTurns = turnsAfterSearchMove(turns, moves[i])
                val score = searchPosition(next, blackActiveForSearch(next, nextTurns), nextTurns, depth - 1, alpha, beta) + moves[i].score / 6
                best = max(best, score)
                alpha = max(alpha, best)
                if (beta <= alpha) break
            }
            return best
        }
        var best = Int.MAX_VALUE / 4
        for (i in 0 until moveLimit) {
            val next = board.copyOfMatrix()
            applySearchMove(next, moves[i])
            val nextTurns = turnsAfterSearchMove(turns, moves[i])
            val score = searchPosition(next, blackActiveForSearch(next, nextTurns), nextTurns, depth - 1, alpha, beta) - moves[i].score / 6
            best = min(best, score)
            beta = min(beta, best)
            if (beta <= alpha) break
        }
        return best
    }

    private fun generateSideMoves(board: Matrix, blackSide: Boolean, turns: Int): List<SearchMove> {
        val moves = mutableListOf<SearchMove>()
        val ball = findBallInfo(board)
        val hasImmediateBallGain = sideHasImmediateBallGain(board, blackSide, turns)
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = board[sr][sc]
            if ((blackSide && !(isBlackPiece(value) || isBlackBallPiece(value))) ||
                (!blackSide && !(isWhitePiece(value) || isWhiteBallPiece(value)))
            ) continue

            for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
                if (sr == er && sc == ec) continue
                if (!canSideMove(board, blackSide, value, sr, sc, er, ec, turns)) continue
                val candidate = SearchMove(MoveType.MOVE, sr, sc, er, ec, stripBall(value), 0)
                val collectsBall = moveCollectsBall(board, candidate)
                val kingStealSetup = kingCanStealAfterMove(candidate, ball)
                if (hasImmediateBallGain && !collectsBall && !kingStealSetup) continue

                var urgency = 0
                if (collectsBall) {
                    urgency += 78_000 + pickupContinuationScore(board, blackSide, candidate, turns)
                    urgency += if (movePassesThroughBall(board, candidate)) 26_000 else 18_000
                }
                if (kingStealSetup) {
                    urgency += 60_000 + max(0, forwardProgressForSide(blackSide, sc, ec)) * 400
                }
                if ((blackSide && ball.blackHas) || (!blackSide && ball.whiteHas)) {
                    urgency += passSupportScore(er, ec, ball, blackSide)
                } else if ((blackSide && ball.whiteHas) || (!blackSide && ball.blackHas)) {
                    urgency += max(0, 10 - manhattan(er, ec, ball.row, ball.col)) * 80
                    if (blackSide) urgency += blackGoalShieldScore(er, ec, ball)
                } else {
                    urgency += max(0, 10 - manhattan(er, ec, ball.row, ball.col)) * 90
                    if (er in 3..5) urgency += 40
                }
                val base = stripBall(value)
                if ((base == B_KING || base == W_KING) && isAdjacentEight(er, ec, ball.row, ball.col)) urgency += 15_000

                val makeWay = makeWayPlanScore(board, blackSide, candidate, turns, hasImmediateBallGain)
                if (makeWay > 0) urgency += makeWay
                if (!collectsBall && !kingStealSetup) {
                    val progress = forwardProgressForSide(blackSide, sc, ec)
                    if (((blackSide && !ball.blackHas) || (!blackSide && !ball.whiteHas)) && progress > 0) {
                        urgency -= if (makeWay > 0) progress * 120 else progress * 650
                    }
                }
                moves += candidate.copy(score = urgency)
            }

            if ((blackSide && isBlackBallPiece(value)) || (!blackSide && isWhiteBallPiece(value))) {
                for (er in 0 until PLAY_ROWS) for (ec in 0 until COLS) {
                    if (sr == er && sc == ec) continue
                    if (!canSideKick(board, blackSide, value, sr, sc, er, ec, turns)) continue
                    if (blackSide && sr == memory.toR && sc == memory.toC && er == memory.fromR && ec == memory.fromC) continue
                    val target = board[er][ec]
                    val kick = SearchMove(MoveType.KICK, sr, sc, er, ec, stripBall(value), 0)
                    if (kingAdjacentEmptySelfRecaptureRisk(board, blackSide, kick, turns)) continue
                    val progress = forwardProgressForSide(blackSide, sc, ec)
                    val goalShot = isGoalShot(blackSide, target)
                    var urgency = 1_000
                    val kingSelfRelay = !goalShot && kickIsKingSelfRelay(board, blackSide, kick)
                    val kingZoneSpaceScore = if (kingSelfRelay && isEmptyCell(target)) looseSpaceKickScore(board, blackSide, kick, turns) else 0
                    val usefulKingRelease = kingSelfRelay &&
                        (kingZoneKickHasTeamContinuation(board, blackSide, kick, turns) || progress > 0 || kingZoneSpaceScore > 3_500)
                    if (kingSelfRelay && !usefulKingRelease) {
                        urgency -= 70_000
                    } else if (!goalShot && kickTargetsOwnKingZone(board, blackSide, kick)) {
                        urgency += if (usefulKingRelease) 3_200 else if (progress > 0) 1_800 else 0
                    }
                    urgency += when {
                        goalShot -> if (rookLineGoalShotControlledByDefenderKing(board, blackSide, kick)) -35_000 else 200_000
                        isOwnPiece(target, blackSide) -> {
                            var passScore = directOwnPiecePassScore(board, blackSide, kick, turns)
                            if (blackSide && memory.consecutiveOwnPasses >= 1 && passScore < 30_000) passScore -= 22_000
                            passScore + kingRemoteDistributionScore(board, blackSide, kick, turns) -
                                if (blackSide) blackKingHubCyclePenalty(board, kick, turns) + blackGeneralPassCyclePenalty(board, kick, turns) else 0
                        }
                        isEmptyCell(target) -> 900 + max(0, progress) * 220 - abs(er - 4) * 20 +
                            looseSpaceKickScore(board, blackSide, kick, turns) +
                            teammateKingHubRelayScore(board, blackSide, kick, turns) +
                            kingRemoteDistributionScore(board, blackSide, kick, turns) -
                            if (blackSide) blackKingHubCyclePenalty(board, kick, turns) else 0
                        isEnemyPiece(target, blackSide) -> -5_000
                        else -> 0
                    }
                    if (progress <= 0 && target != W_GOAL && target != B_GOAL) urgency -= 3_500 + abs(progress) * 700
                    moves += kick.copy(score = urgency)
                }
            }
        }
        return moves.sortedByDescending { it.score }.take(generatedMoveLimit())
    }

    private fun evaluatePositionForBlack(board: Matrix, turns: Int): Int {
        var score = 0
        val ball = findBallInfo(board)
        for (i in 0 until PLAY_ROWS) for (j in 0 until COLS) {
            val value = board[i][j]
            when {
                isBlackPiece(value) || isBlackBallPiece(value) -> {
                    score += pieceValueForEval(value)
                    if (isBlackBallPiece(value)) {
                        score += weights.possession + (COLS - 1 - j) * weights.advance - abs(i - 4) * 45
                    } else if (ball.blackHas) {
                        score += passSupportScore(i, j, ball, true) * weights.support / 100
                    } else if (ball.whiteHas) {
                        score += blackGoalShieldScore(i, j, ball)
                        score += max(0, 8 - manhattan(i, j, ball.row, ball.col)) * 45
                    } else {
                        score += max(0, 10 - manhattan(i, j, ball.row, ball.col)) * 65
                        score -= abs(i - 4) * 14
                        if (j in 5..9) score += 60
                    }
                    if (stripBall(value) == B_KING && isAdjacentEight(i, j, ball.row, ball.col)) score += if (ball.whiteHas || ball.loose) 900 else 120
                }
                isWhitePiece(value) || isWhiteBallPiece(value) -> {
                    score -= pieceValueForEval(value)
                    if (isWhiteBallPiece(value)) {
                        score -= weights.possession + j * weights.advance - abs(i - 4) * 45
                    } else if (ball.whiteHas) {
                        score -= passSupportScore(i, j, ball, false) * weights.support / 200
                    } else if (ball.blackHas) {
                        score -= max(0, 7 - manhattan(i, j, ball.row, ball.col)) * 35
                    } else {
                        score -= max(0, 8 - manhattan(i, j, ball.row, ball.col)) * 35
                    }
                    if (stripBall(value) == W_KING && isAdjacentEight(i, j, ball.row, ball.col)) score -= if (ball.blackHas || ball.loose) 900 else 120
                }
                value == BALL -> score += (COLS - 1 - j) * 45 - abs(i - 4) * 25
            }
        }
        if (hasDirectGoalKick(board, true, turns)) score += weights.shot
        if (hasDirectGoalKick(board, false, turns)) score -= weights.shot
        return score
    }

    private fun evaluatePosition(board: Matrix, blackSide: Boolean, turns: Int): Int =
        if (blackSide) evaluatePositionForBlack(board, turns) else evaluatePositionForBlack(mirrorMatrix(board), turns + 2)

    private fun bestImmediateKickPlanScore(board: Matrix, blackSide: Boolean, turns: Int): Int {
        var best = Int.MIN_VALUE / 4
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = board[sr][sc]
            if ((blackSide && !isBlackBallPiece(value)) || (!blackSide && !isWhiteBallPiece(value))) continue
            for (er in 0 until PLAY_ROWS) for (ec in 0 until COLS) {
                if (sr == er && sc == ec || !canSideKick(board, blackSide, value, sr, sc, er, ec, turns)) continue
                val kick = SearchMove(MoveType.KICK, sr, sc, er, ec, stripBall(value), 0)
                var score = kickTargetPlanScore(board, blackSide, kick, turns)
                if (blackSide) score -= blackKickMemoryPenalty(board, kick, turns) / 2
                best = max(best, score)
            }
        }
        return if (best == Int.MIN_VALUE / 4) 0 else best
    }

    private fun pickupContinuationScore(board: Matrix, blackSide: Boolean, move: SearchMove, turns: Int): Int {
        if (!moveCollectsBall(board, move)) return 0
        val after = board.copyOfMatrix()
        applySearchMove(after, move)
        var score = bestImmediateKickPlanScore(after, blackSide, turns + 1)
        val progress = forwardProgressForSide(blackSide, move.sc, move.ec)
        score += max(0, progress) * 950
        score += max(0, 5 - abs(move.er - 4)) * 120
        if (movePassesThroughBall(board, move)) score += 22_000 else if (board[move.er][move.ec] == BALL) score -= 18_000
        val base = stripBall(move.piece)
        if (base == B_QUEEN || base == W_QUEEN || base == B_ROOK || base == W_ROOK || base == B_BISHOP || base == W_BISHOP) {
            score += if (movePassesThroughBall(board, move)) 9_000 else -5_000
        }
        if (base == B_KNIGHT || base == W_KNIGHT) score += if (score > 0) 5_000 else 0
        return score / 3
    }

    private fun heldBallMovePlanScore(board: Matrix, blackSide: Boolean, move: SearchMove, turns: Int): Int {
        val value = board[move.sr][move.sc]
        if (move.type != MoveType.MOVE || ((blackSide && !isBlackBallPiece(value)) || (!blackSide && !isWhiteBallPiece(value)))) return Int.MIN_VALUE / 4
        val after = board.copyOfMatrix()
        applySearchMove(after, move)
        val base = stripBall(value)
        val progress = forwardProgressForSide(blackSide, move.sc, move.ec)
        var score = bestImmediateKickPlanScore(after, blackSide, turns + 1) / 2
        score += evaluatePositionForBlack(after, turns + 1) - evaluatePositionForBlack(board, turns)
        score += max(0, progress) * 850
        score += max(0, 5 - abs(move.er - 4)) * 120
        val goalMouthCoverage = nextGoalMouthCoverageScore(after, blackSide, move.er, move.ec, after[move.er][move.ec], turns + 1)
        score += goalMouthCoverage
        if (targetInEnemyKingZone(after, blackSide, move.er, move.ec)) {
            val safeGoalMouthAlternative = hasSafeHeldBallGoalMouthMove(board, blackSide, move, turns)
            if (goalMouthCoverage == 0 || safeGoalMouthAlternative) {
                score -= HELD_BALL_ENEMY_KING_ZONE_PENALTY
            }
        }
        if ((blackSide && base == B_KING) || (!blackSide && base == W_KING)) {
            score += bestImmediateKickPlanScore(after, blackSide, turns + 1) / 3
            score += max(0, progress) * 900
            if (move.er in 2..6) score += 900
        }
        if ((blackSide && base == B_QUEEN) || (!blackSide && base == W_QUEEN)) {
            val shapeGain = bestImmediateKickPlanScore(after, blackSide, turns + 1) - bestImmediateKickPlanScore(board, blackSide, turns)
            score += if (shapeGain > 0) shapeGain / 2 else shapeGain / 5
            var lineShapeBonus = 0
            for (er in 0 until PLAY_ROWS) for (ec in 0 until COLS) {
                if (er == move.er && ec == move.ec) continue
                val target = after[er][ec]
                if (!canSideKick(after, blackSide, after[move.er][move.ec], move.er, move.ec, er, ec, turns + 1)) continue
                val dist = max(abs(er - move.er), abs(ec - move.ec))
                when {
                    isGoalShot(blackSide, target) -> {
                        val shot = SearchMove(MoveType.KICK, move.er, move.ec, er, ec, base, 0)
                        if (!rookLineGoalShotControlledByDefenderKing(after, blackSide, shot)) lineShapeBonus += 30_000
                    }
                    isOwnPiece(target, blackSide) && dist >= 2 -> lineShapeBonus += 4_200
                    isEmptyCell(target) && dist >= 2 -> {
                        val kick = SearchMove(MoveType.KICK, move.er, move.ec, er, ec, base, 0)
                        lineShapeBonus += max(0, looseSpaceKickScore(after, blackSide, kick, turns + 1)) / 3
                    }
                }
            }
            score += min(lineShapeBonus, 26_000)
            score += 1_200
        }
        if (hasDirectGoalKick(board, blackSide, turns) && !hasDirectGoalKick(after, blackSide, turns + 1)) score -= 45_000
        return score
    }

    private fun nextGoalMouthCoverageScore(board: Matrix, blackSide: Boolean, sr: Int, sc: Int, holder: Int, turns: Int): Int {
        val goalCol = if (blackSide) 0 else COLS - 1
        var score = 0
        for (gr in 3..5) {
            if (!canSideKick(board, blackSide, holder, sr, sc, gr, goalCol, turns)) continue
            val shot = SearchMove(MoveType.KICK, sr, sc, gr, goalCol, stripBall(holder), 0)
            if (rookLineGoalShotControlledByDefenderKing(board, blackSide, shot)) continue
            score += 92_000
            score += if (gr == 4) 28_000 else 12_000
        }
        return score
    }

    private fun hasSafeHeldBallGoalMouthMove(board: Matrix, blackSide: Boolean, move: SearchMove, turns: Int): Boolean {
        val holder = board[move.sr][move.sc]
        for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
            if ((er == move.er && ec == move.ec) || (er == move.sr && ec == move.sc)) continue
            if (!canSideMove(board, blackSide, holder, move.sr, move.sc, er, ec, turns)) continue
            val after = board.copyOfMatrix()
            applySearchMove(after, SearchMove(MoveType.MOVE, move.sr, move.sc, er, ec, stripBall(holder), 0))
            if (targetInEnemyKingZone(after, blackSide, er, ec)) continue
            if (nextGoalMouthCoverageScore(after, blackSide, er, ec, after[er][ec], turns + 1) > 0) return true
        }
        return false
    }

    private fun kickTargetPlanScore(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Int {
        val target = board[kick.er][kick.ec]
        if (kingAdjacentEmptySelfRecaptureRisk(board, blackSide, kick, turns)) return Int.MIN_VALUE / 8
        val progress = forwardProgressForSide(blackSide, kick.sc, kick.ec)
        val centerScore = max(0, 5 - abs(kick.er - 4)) * 60
        val fieldScore = fieldKickDirectionScore(board, blackSide, kick, turns)
        val goalShot = isGoalShot(blackSide, target)
        val kingSelfRelay = !goalShot && kickIsKingSelfRelay(board, blackSide, kick)
        val kingZoneSpaceScore = if (kingSelfRelay && isEmptyCell(target)) looseSpaceKickScore(board, blackSide, kick, turns) else 0
        val usefulKingRelease = kingSelfRelay &&
            (kingZoneKickHasTeamContinuation(board, blackSide, kick, turns) || progress > 0 || kingZoneSpaceScore > 3_500)
        if (kingSelfRelay && !usefulKingRelease) return -70_000
        val kingRelayScore = if (!goalShot && kickTargetsOwnKingZone(board, blackSide, kick)) {
            if (usefulKingRelease) 3_200 else if (progress > 0) 1_800 else 0
        } else 0
        return when {
            goalShot -> if (rookLineGoalShotControlledByDefenderKing(board, blackSide, kick)) -35_000 else 260_000
            isOwnPiece(target, blackSide) -> directOwnPiecePassScore(board, blackSide, kick, turns) + centerScore +
                kingRelayScore + 7_000 + fieldScore + kingRemoteDistributionScore(board, blackSide, kick, turns) -
                if (blackSide) blackKingHubCyclePenalty(board, kick, turns) + blackGeneralPassCyclePenalty(board, kick, turns) else 0
            isEmptyCell(target) -> 2_600 + max(0, progress) * 360 + centerScore + kingRelayScore + fieldScore +
                looseSpaceKickScore(board, blackSide, kick, turns) + teammateKingHubRelayScore(board, blackSide, kick, turns) +
                kingRemoteDistributionScore(board, blackSide, kick, turns) - if (blackSide) blackKingHubCyclePenalty(board, kick, turns) else 0
            isEnemyPiece(target, blackSide) -> -9_000
            else -> -3_000
        }
    }

    private fun directOwnPiecePassScore(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Int {
        val target = board[kick.er][kick.ec]
        if (!isOwnPiece(target, blackSide)) return Int.MIN_VALUE / 8
        val after = board.copyOfMatrix()
        applySearchMove(after, kick)
        val receiver = after[kick.er][kick.ec]
        val base = stripBall(receiver)
        val progress = forwardProgressForSide(blackSide, kick.sc, kick.ec)
        var score = receiverPiecePassBase(base) + max(0, progress) * 1_200 + max(0, progress) * 620 +
            max(0, 5 - abs(kick.er - 4)) * 420
        var bestNextKick = Int.MIN_VALUE / 4
        for (er in 0 until PLAY_ROWS) for (ec in 0 until COLS) {
            if (er == kick.er && ec == kick.ec) continue
            if (canSideKick(after, blackSide, receiver, kick.er, kick.ec, er, ec, turns + 1)) {
                bestNextKick = max(bestNextKick, directReceiverKickShapeScore(after, blackSide, kick.er, kick.ec, receiver, er, ec, turns + 1))
            }
        }
        if (bestNextKick > Int.MIN_VALUE / 8) score += bestNextKick * 2 / 3 else score -= 2_600
        var bestCarry = 0
        for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
            if (er == kick.er && ec == kick.ec) continue
            if (canSideMove(after, blackSide, receiver, kick.er, kick.ec, er, ec, turns + 1)) {
                bestCarry = max(bestCarry, max(0, forwardProgressForSide(blackSide, kick.ec, ec)) * 520 + max(0, 5 - abs(er - 4)) * 90)
            }
        }
        score += min(bestCarry, 9_000)
        val enemyKing = if (blackSide) W_KING else B_KING
        for (r in max(0, kick.er - 1)..min(PLAY_ROWS - 1, kick.er + 1)) {
            for (c in max(1, kick.ec - 1)..min(COLS - 2, kick.ec + 1)) {
                if (stripBall(after[r][c]) == enemyKing) score -= 11_000
            }
        }
        if (progress <= 0 && bestNextKick < 7_000) score -= 3_200 + abs(progress) * 700
        if (bestNextKick >= 20_000 || bestCarry >= 3_000 || progress > 0) score += 8_500
        return score
    }

    private fun directReceiverKickShapeScore(board: Matrix, blackSide: Boolean, sr: Int, sc: Int, value: Int, er: Int, ec: Int, turns: Int): Int {
        val target = board[er][ec]
        val progress = forwardProgressForSide(blackSide, sc, ec)
        val center = max(0, 5 - abs(er - 4))
        return when {
            isGoalShot(blackSide, target) -> {
                val shot = SearchMove(MoveType.KICK, sr, sc, er, ec, stripBall(value), 0)
                if (rookLineGoalShotControlledByDefenderKing(board, blackSide, shot)) -20_000 else 130_000
            }
            isOwnPiece(target, blackSide) -> {
                val receiverKick = SearchMove(MoveType.KICK, sr, sc, er, ec, stripBall(value), 0)
                12_000 + max(0, progress) * 900 + center * 260 + fieldKickDirectionScore(board, blackSide, receiverKick, turns) / 2
            }
            isEmptyCell(target) -> {
                val nextKick = SearchMove(MoveType.KICK, sr, sc, er, ec, stripBall(value), 0)
                4_200 + max(0, progress) * 520 + center * 180 + max(0, looseSpaceKickScore(board, blackSide, nextKick, turns)) / 3
            }
            isEnemyPiece(target, blackSide) -> -3_500
            else -> -1_200
        }
    }

    private fun looseSpaceKickScore(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Int {
        if (!isEmptyCell(board[kick.er][kick.ec])) return 0
        val after = board.copyOfMatrix()
        after[kick.sr][kick.sc] = stripBall(after[kick.sr][kick.sc])
        after[kick.er][kick.ec] = BALL
        val ownAccess = countSideLooseBallAccess(after, blackSide, kick.er, kick.ec, turns + 1, includeKing = false)
        val enemyAccess = countSideLooseBallAccess(after, !blackSide, kick.er, kick.ec, turns + 1, includeKing = true)
        val ownDelayedQueen = countDelayedQueenLooseBallAccess(after, blackSide, kick.er, kick.ec, turns + 2)
        val enemyTwoStep = enemyAccess + countSideLooseBallAccess(after, !blackSide, kick.er, kick.ec, turns + 2, includeKing = true)
        val progress = forwardProgressForSide(blackSide, kick.sc, kick.ec)
        var score = fieldKickDirectionScore(board, blackSide, kick, turns)
        if (ownAccess > 0) {
            score += 4_200 + ownAccess * 1_800 + max(0, progress) * 520 + max(0, 5 - abs(kick.er - 4)) * 140
        } else {
            score -= 2_200
        }
        if (ownAccess == 0 && ownDelayedQueen > 0) {
            score += if (enemyTwoStep == 0) 5_600 + ownDelayedQueen * 900 else if (enemyTwoStep <= ownDelayedQueen) 2_400 + ownDelayedQueen * 450 else 0
        }
        if (enemyAccess == 0) score += 2_600 else if (enemyAccess > ownAccess) score -= 5_200 + (enemyAccess - ownAccess) * 2_200 else score -= enemyAccess * 900
        if (ownAccess == 0 && enemyAccess == 0) score += 1_800 + max(0, progress) * 360
        if (progress < 0 && ownAccess <= enemyAccess) score -= 3_500 + abs(progress) * 900
        return score
    }

    private fun teammateKingHubRelayScore(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Int {
        if (!kickIsTeammateKingHubRelay(board, blackSide, kick)) return 0
        val king = findSideKing(board, blackSide) ?: return 0
        val after = board.copyOfMatrix()
        after[kick.sr][kick.sc] = stripBall(after[kick.sr][kick.sc])
        after[kick.er][kick.ec] = BALL
        val enemyAccess = countSideLooseBallAccess(after, !blackSide, kick.er, kick.ec, turns + 1, true)
        val ownNonKingAccess = countSideLooseBallAccess(after, blackSide, kick.er, kick.ec, turns + 1, false)
        val progress = forwardProgressForSide(blackSide, kick.sc, kick.ec)
        var score = 14_500 + max(0, 5 - abs(kick.er - 4)) * 420 + max(0, progress) * 760
        if (enemyAccess == 0) score += 9_000 else score -= enemyAccess * 2_600
        if (ownNonKingAccess > 0) score += min(ownNonKingAccess * 900, 4_500)

        val kingBoard = after.copyOfMatrix()
        kingBoard[kick.er][kick.ec] = baseCellState(kick.er, kick.ec)
        kingBoard[king.r][king.c] = (if (blackSide) B_KING else W_KING) + BALL
        var bestKingKick = Int.MIN_VALUE / 4
        for (er in 0 until PLAY_ROWS) for (ec in 0 until COLS) {
            if (er == king.r && ec == king.c) continue
            if (canSideKick(kingBoard, blackSide, kingBoard[king.r][king.c], king.r, king.c, er, ec, turns + 1)) {
                bestKingKick = max(bestKingKick, directReceiverKickShapeScore(kingBoard, blackSide, king.r, king.c, kingBoard[king.r][king.c], er, ec, turns + 1))
            }
        }
        if (bestKingKick > Int.MIN_VALUE / 8) score += bestKingKick / 2 else score -= 3_200
        if (progress < 0 && bestKingKick < 18_000 && enemyAccess > 0) score -= 6_500 + abs(progress) * 900
        return score
    }

    private fun kingRemoteDistributionScore(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Int {
        val ownKing = if (blackSide) B_KING else W_KING
        if (stripBall(board[kick.sr][kick.sc]) != ownKing) return 0
        val target = board[kick.er][kick.ec]
        if (isGoalShot(blackSide, target)) return 0
        val distance = max(abs(kick.er - kick.sr), abs(kick.ec - kick.sc))
        val progress = forwardProgressForSide(blackSide, kick.sc, kick.ec)
        val ownKingZone = kickTargetsOwnKingZone(board, blackSide, kick)
        val directOwnPiece = isOwnPiece(target, blackSide) && stripBall(target) != ownKing
        val emptyTarget = isEmptyCell(target)
        val spaceScore = if (emptyTarget) looseSpaceKickScore(board, blackSide, kick, turns) else 0
        val usefulShortSpace = ownKingZone && emptyTarget && spaceScore > 3_500
        var score = 0
        if (distance >= 2) score += 6_500 + distance * 900 + max(0, progress) * 650
        else if (directOwnPiece || usefulShortSpace) score += if (directOwnPiece) 2_500 else 1_200
        else score -= 8_500
        if (directOwnPiece) score += if (distance >= 2) 10_500 else 2_500
        else if (emptyTarget) score += spaceScore / 2 + if (distance >= 2 && spaceScore > 0) 5_200 else if (usefulShortSpace) 6_200 else 0
        else if (isEnemyPiece(target, blackSide)) score -= 14_000
        if (ownKingZone) {
            score += when {
                directOwnPiece -> 1_200
                usefulShortSpace -> 1_800
                else -> -18_000
            }
        }
        return score
    }

    private fun fieldKickDirectionScore(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Int {
        val target = board[kick.er][kick.ec]
        if (!isEmptyCell(target) && !isOwnPiece(target, blackSide)) return 0
        val ownHalf = if (blackSide) kick.ec >= COLS / 2 else kick.ec < COLS / 2
        val ownGoalDistance = distanceFromGoalMouth(kick.er, kick.ec, blackGoal = blackSide)
        val enemyGoalDistance = distanceFromGoalMouth(kick.er, kick.ec, blackGoal = !blackSide)
        var enemyAccess = 0
        val after = board.copyOfMatrix()
        applySearchMove(after, kick)
        if (isEmptyCell(target)) {
            enemyAccess = countSideLooseBallAccess(after, !blackSide, kick.er, kick.ec, turns + 1, true) +
                countSideLooseBallAccess(after, !blackSide, kick.er, kick.ec, turns + 2, true)
        }
        val progress = forwardProgressForSide(blackSide, kick.sc, kick.ec)
        var score = 0
        if (ownHalf) {
            score += ownGoalDistance * 950
            score += max(0, progress) * 650
            score -= max(0, -progress) * 1_450
            if (ownGoalDistance <= 4) score -= 9_000
        } else {
            score += max(0, 13 - enemyGoalDistance) * 1_150
            score += max(0, progress) * 900
            if (targetInEnemyKingZone(board, blackSide, kick.er, kick.ec)) score -= 18_000
            score -= enemyAccess * 2_500
        }
        return score
    }

    private fun makeWayPlanScore(board: Matrix, blackSide: Boolean, move: SearchMove, turns: Int, hasImmediateBallGain: Boolean): Int {
        if (move.type != MoveType.MOVE || hasImmediateBallGain || moveCollectsBall(board, move)) return 0
        val ball = findBallInfo(board)
        if (!ball.loose || kingCanStealAfterMove(move, ball)) return 0
        val movingValue = board[move.sr][move.sc]
        if ((blackSide && isBlackBallPiece(movingValue)) || (!blackSide && isWhiteBallPiece(movingValue))) return 0
        val beforeOwn = countSideLooseBallAccess(board, blackSide, ball.row, ball.col, turns, true)
        if (beforeOwn > 2) return 0
        val after = board.copyOfMatrix()
        applySearchMove(after, move)
        val afterOwn = countSideLooseBallAccess(after, blackSide, ball.row, ball.col, turns + 1, true)
        if (afterOwn <= beforeOwn) return 0
        val enemyAccess = countSideLooseBallAccess(after, !blackSide, ball.row, ball.col, turns + 1, true)
        var score = 24_000 + (afterOwn - beforeOwn) * 2_800
        score += max(0, forwardProgressForSide(blackSide, move.sc, move.ec)) * 220
        score -= enemyAccess * 1_400
        score -= manhattan(move.er, move.ec, ball.row, ball.col) * 90
        if (enemyAccess == 0) score += 9_000
        return max(0, score)
    }

    private fun blackKickMemoryPenalty(board: Matrix, move: SearchMove, turns: Int): Int {
        if (move.type != MoveType.KICK) return 0
        val target = board[move.er][move.ec]
        val ownPass = isBlackPiece(target)
        val goalShot = target == W_GOAL
        val progress = forwardProgressForSide(true, move.sc, move.ec)
        var penalty = 0
        if (!goalShot && kickIsKingSelfRelay(board, true, move)) {
            penalty += when {
                kingAdjacentEmptySelfRecaptureRisk(board, true, move, 0) -> 250_000
                isBlackPiece(target) && stripBall(target) != B_KING -> 0
                isEmptyCell(target) && progress > 0 -> 3_000
                else -> 90_000
            }
        } else if (!goalShot && kickTargetsOwnKingZone(board, true, move) && progress <= 0) {
            val hub = teammateKingHubRelayScore(board, true, move, 0)
            penalty += if (hub > 18_000) 0 else 22_000
        }
        penalty += blackKingHubCyclePenalty(board, move, turns)
        penalty += blackGeneralPassCyclePenalty(board, move, turns)
        if (ownPass) {
            val passValue = directOwnPiecePassScore(board, true, move, turns)
            penalty += if (passValue > 18_000) -4_000 else 4_500
            if (memory.consecutiveOwnPasses >= 1) penalty += if (passValue > 26_000) 9_000 else 22_000
            if (progress <= 1) penalty += if (passValue > 26_000) 0 else if (passValue > 16_000) 2_500 else 9_000
        }
        if (move.sr == memory.toR && move.sc == memory.toC && move.er == memory.fromR && move.ec == memory.fromC) penalty += 60_000
        if (!goalShot && progress < 0) penalty += 12_000
        return penalty
    }

    private fun blackKingHubCyclePenalty(board: Matrix, move: SearchMove, turns: Int): Int {
        if (move.type != MoveType.KICK || move.sr < 0 || move.er < 0 || board[move.er][move.ec] == W_GOAL) return 0
        var penalty = 0
        val base = stripBall(board[move.sr][move.sc])
        if (kickIsTeammateKingHubRelay(board, true, move) && moveMatchesLastKingPassReceiver(board, move)) {
            val hub = teammateKingHubRelayScore(board, true, move, turns)
            penalty += if (hub > 45_000) 45_000 else 130_000
            penalty += memory.kingHubCycleCount * 70_000
        }
        if (base == B_KING && isBlackPiece(board[move.er][move.ec]) && moveTargetsLastHubSender(board, move)) {
            val pass = directOwnPiecePassScore(board, true, move, turns)
            penalty += if (pass > 60_000) 35_000 else 115_000
            penalty += memory.kingHubCycleCount * 65_000
        }
        return penalty
    }

    private fun blackGeneralPassCyclePenalty(board: Matrix, move: SearchMove, turns: Int): Int {
        if (!ownPassWouldRepeatChain(board, move)) return 0
        val passValue = directOwnPiecePassScore(board, true, move, turns)
        return (if (passValue > 70_000) 45_000 else 125_000) + memory.generalPassCycleCount * 65_000
    }

    private fun ownPassWouldRepeatChain(board: Matrix, move: SearchMove): Boolean {
        if (move.type != MoveType.KICK || move.sr < 0 || move.er < 0 || !isBlackPiece(board[move.er][move.ec])) return false
        val fromPiece = stripBall(board[move.sr][move.sc])
        val toPiece = stripBall(board[move.er][move.ec])
        for (i in 0 until memory.recentOwnPassCount) {
            val twoPieceReturn = memory.recentOwnPassToR[i] == move.sr &&
                memory.recentOwnPassToC[i] == move.sc &&
                memory.recentOwnPassFromR[i] == move.er &&
                memory.recentOwnPassFromC[i] == move.ec
            if (twoPieceReturn) return true
            val continues = memory.recentOwnPassToR[i] == move.sr &&
                memory.recentOwnPassToC[i] == move.sc &&
                memory.recentOwnPassToPiece[i] == fromPiece
            if (!continues) continue
            for (j in i + 1 until memory.recentOwnPassCount) {
                val closes = memory.recentOwnPassToR[j] == memory.recentOwnPassFromR[i] &&
                    memory.recentOwnPassToC[j] == memory.recentOwnPassFromC[i] &&
                    memory.recentOwnPassFromR[j] == move.er &&
                    memory.recentOwnPassFromC[j] == move.ec &&
                    memory.recentOwnPassFromPiece[j] == toPiece
                if (closes) return true
            }
        }
        return false
    }

    private fun countSideLooseBallAccess(board: Matrix, blackSide: Boolean, ballRow: Int, ballCol: Int, turns: Int, includeKing: Boolean): Int {
        var count = 0
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = board[sr][sc]
            if ((blackSide && !isBlackPiece(value)) || (!blackSide && !isWhitePiece(value))) continue
            val base = stripBall(value)
            if (!includeKing && ((blackSide && base == B_KING) || (!blackSide && base == W_KING))) continue
            val direct = SearchMove(MoveType.MOVE, sr, sc, ballRow, ballCol, base, 0)
            if (canSideMove(board, blackSide, value, sr, sc, ballRow, ballCol, turns) && moveCollectsBall(board, direct)) {
                count += directLooseBallAccessWeight(base)
                continue
            }
            var foundPath = false
            for (er in 0 until PLAY_ROWS) {
                for (ec in 1 until COLS - 1) {
                    if (er == sr && ec == sc) continue
                    val path = SearchMove(MoveType.MOVE, sr, sc, er, ec, base, 0)
                    if (canSideMove(board, blackSide, value, sr, sc, er, ec, turns) && moveCollectsBall(board, path)) {
                        count += pathLooseBallAccessWeight(base)
                        foundPath = true
                        break
                    }
                }
                if (foundPath) break
            }
            if ((base == B_KING || base == W_KING) && isAdjacentEight(sr, sc, ballRow, ballCol)) count += 2
        }
        return count
    }

    private fun countDelayedQueenLooseBallAccess(board: Matrix, blackSide: Boolean, ballRow: Int, ballCol: Int, turnsAfterOneOtherMove: Int): Int {
        val queen = if (blackSide) B_QUEEN else W_QUEEN
        var count = 0
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = board[sr][sc]
            if (stripBall(value) != queen || value > BALL) continue
            val direct = SearchMove(MoveType.MOVE, sr, sc, ballRow, ballCol, queen, 0)
            if (canSideMove(board, blackSide, value, sr, sc, ballRow, ballCol, turnsAfterOneOtherMove) && moveCollectsBall(board, direct)) {
                count += 6
                continue
            }
            var found = false
            for (er in 0 until PLAY_ROWS) {
                for (ec in 1 until COLS - 1) {
                    if (er == sr && ec == sc) continue
                    val path = SearchMove(MoveType.MOVE, sr, sc, er, ec, queen, 0)
                    if (canSideMove(board, blackSide, value, sr, sc, er, ec, turnsAfterOneOtherMove) && moveCollectsBall(board, path)) {
                        count += 8
                        found = true
                        break
                    }
                }
                if (found) break
            }
        }
        return count
    }

    private fun sideHasImmediateBallGain(board: Matrix, blackSide: Boolean, turns: Int): Boolean {
        val ball = findBallInfo(board)
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = board[sr][sc]
            if ((blackSide && !(isBlackPiece(value) || isBlackBallPiece(value))) ||
                (!blackSide && !(isWhitePiece(value) || isWhiteBallPiece(value)))
            ) continue
            val base = stripBall(value)
            if ((base == B_KING || base == W_KING) && isAdjacentEight(sr, sc, ball.row, ball.col)) return true
            for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
                val move = SearchMove(MoveType.MOVE, sr, sc, er, ec, base, 0)
                if (canSideMove(board, blackSide, value, sr, sc, er, ec, turns) && moveCollectsBall(board, move)) return true
            }
        }
        return false
    }

    private fun hasDirectGoalKick(board: Matrix, blackSide: Boolean, turns: Int): Boolean =
        directGoalKick(board, blackSide, turns) != null

    private fun directGoalKick(board: Matrix, blackSide: Boolean, turns: Int): SearchMove? {
        for (i in 0 until PLAY_ROWS) for (j in 1 until COLS - 1) {
            val value = board[i][j]
            if ((blackSide && !isBlackBallPiece(value)) || (!blackSide && !isWhiteBallPiece(value))) continue
            val goalCol = if (blackSide) 0 else COLS - 1
            for (gr in 3..5) {
                val shot = SearchMove(MoveType.KICK, i, j, gr, goalCol, stripBall(value), 0)
                if (canSideKick(board, blackSide, value, i, j, gr, goalCol, turns) &&
                    !rookLineGoalShotControlledByDefenderKing(board, blackSide, shot)
                ) return shot
            }
        }
        return null
    }

    private fun emergencyKick(board: Matrix, holder: FoundPiece, turns: Int): SearchMove? {
        val scored = mutableListOf<Pair<SearchMove, Int>>()
        for (er in 0 until PLAY_ROWS) for (ec in 0 until COLS) {
            if (!canSideKick(board, true, board[holder.r][holder.c], holder.r, holder.c, er, ec, turns)) continue
            val candidate = SearchMove(MoveType.KICK, holder.r, holder.c, er, ec, holder.piece, 0)
            val after = board.copyOfMatrix()
            applySearchMove(after, candidate)
            val score = kickTargetPlanScore(board, true, candidate, turns) -
                blackKickMemoryPenalty(board, candidate, turns) -
                repeatedPositionPenalty(after, turnsAfterSearchMove(turns, candidate))
            scored += candidate.copy(score = score) to score
        }
        return chooseNearBest(scored, window = 1_200)
    }

    private fun applySearchMove(board: Matrix, move: SearchMove) {
        val piece = board[move.sr][move.sc]
        if (move.type == MoveType.KICK) {
            val target = board[move.er][move.ec]
            if (target == W_GOAL || target == B_GOAL || isEmptyCell(target)) {
                board[move.er][move.ec] = BALL
            } else if ((isWhitePiece(target) || isBlackPiece(target)) && target <= B_QUEEN) {
                board[move.er][move.ec] = target + BALL
            }
            board[move.sr][move.sc] = stripBall(piece)
            return
        }
        val ballsOnPath = aiBallCount(board, move.sr, move.sc, move.er, move.ec)
        val gainsBall = piece > BALL || ballsOnPath > 0 || board[move.er][move.ec] == BALL
        board[move.er][move.ec] = stripBall(piece) + if (gainsBall) BALL else 0
        if (ballsOnPath > 0) clearBallsOnPath(board, move.sr, move.sc, move.er, move.ec)
        board[move.sr][move.sc] = baseCellState(move.sr, move.sc)
    }

    private fun canSideMove(board: Matrix, blackSide: Boolean, piece: Int, sr: Int, sc: Int, er: Int, ec: Int, turns: Int): Boolean {
        if (er !in 0 until PLAY_ROWS || ec !in 1 until COLS - 1 || !isBoardTargetForMove(board[er][ec])) return false
        var base = stripBall(piece)
        if (!blackSide && base in W_ROOK..W_QUEEN) base += 5
        val rd = abs(er - sr)
        val cd = abs(ec - sc)
        return when (base) {
            B_ROOK -> rookMoveLegal(board, sr, sc, er, ec)
            B_BISHOP -> bishopMoveLegal(board, sr, sc, er, ec)
            B_KNIGHT -> (rd == 2 && cd == 1) || (rd == 1 && cd == 2)
            B_KING -> rd <= 1 && cd <= 1 && (rd + cd > 0)
            B_QUEEN -> queenMoveLegal(board, sr, sc, er, ec, turns)
            else -> false
        }
    }

    private fun canSideKick(board: Matrix, blackSide: Boolean, piece: Int, sr: Int, sc: Int, er: Int, ec: Int, turns: Int): Boolean {
        if (er !in 0 until PLAY_ROWS || ec !in 0 until COLS) return false
        if (blackSide && board[er][ec] == B_GOAL) return false
        if (!blackSide && board[er][ec] == W_GOAL) return false
        val base = stripBall(piece)
        val rook = if (blackSide) B_ROOK else W_ROOK
        val knight = if (blackSide) B_KNIGHT else W_KNIGHT
        val bishop = if (blackSide) B_BISHOP else W_BISHOP
        val king = if (blackSide) B_KING else W_KING
        val queen = if (blackSide) B_QUEEN else W_QUEEN
        val rd = abs(er - sr)
        val cd = abs(ec - sc)
        return when (base) {
            rook -> (sr == er || sc == ec) && rd <= 3 && cd <= 3 && isPathClearForKick(board, sr, sc, er, ec)
            bishop -> rd == cd && rd <= 3 && isPathClearForKick(board, sr, sc, er, ec)
            knight -> (rd == 2 && cd == 1) || (rd == 1 && cd == 2)
            king -> max(rd, cd) in 1..4 && (sr == er || sc == ec || rd == cd)
            queen -> if (turns % 2 == 1) {
                rd == cd && rd <= 4 && isPathClearForKick(board, sr, sc, er, ec)
            } else {
                (sr == er || sc == ec) && rd <= 4 && cd <= 4 && isPathClearForKick(board, sr, sc, er, ec)
            }
            else -> false
        }
    }

    private fun rookMoveLegal(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int): Boolean {
        if (sr != er && sc != ec) return false
        if (abs(er - sr) > 3 || abs(ec - sc) > 3) return false
        return pathClearForMove(board, sr, sc, er, ec)
    }

    private fun bishopMoveLegal(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int): Boolean {
        val rd = abs(er - sr)
        val cd = abs(ec - sc)
        if (rd != cd || rd > 3) return false
        return pathClearForMove(board, sr, sc, er, ec)
    }

    private fun queenMoveLegal(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int, turns: Int): Boolean {
        val rd = abs(er - sr)
        val cd = abs(ec - sc)
        if (turns % 2 == 0) {
            if (rd != cd || rd > 4) return false
        } else {
            if (sr != er && sc != ec) return false
            if (rd > 4 || cd > 4) return false
        }
        return pathClearForMove(board, sr, sc, er, ec)
    }

    private fun pathClearForMove(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int): Boolean {
        val dr = step(er - sr)
        val dc = step(ec - sc)
        var r = sr + dr
        var c = sc + dc
        while (r != er || c != ec) {
            if (board[r][c] != LIGHT && board[r][c] != DARK && board[r][c] != BALL) return false
            r += dr
            c += dc
        }
        return true
    }

    private fun isPathClearForKick(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int): Boolean {
        val dr = step(er - sr)
        val dc = step(ec - sc)
        var r = sr + dr
        var c = sc + dc
        while (r != er || c != ec) {
            if (board[r][c] != LIGHT && board[r][c] != DARK) return false
            r += dr
            c += dc
        }
        return true
    }

    private fun aiBallCount(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int): Int {
        val dr = step(er - sr)
        val dc = step(ec - sc)
        if (!lineLike(sr, sc, er, ec)) return 0
        var count = 0
        var r = sr + dr
        var c = sc + dc
        while (r != er || c != ec) {
            if (board[r][c] == BALL) count++
            r += dr
            c += dc
        }
        return count
    }

    private fun clearBallsOnPath(board: Matrix, sr: Int, sc: Int, er: Int, ec: Int) {
        val dr = step(er - sr)
        val dc = step(ec - sc)
        if (!lineLike(sr, sc, er, ec)) return
        var r = sr + dr
        var c = sc + dc
        while (r != er || c != ec) {
            if (board[r][c] == BALL) board[r][c] = baseCellState(r, c)
            r += dr
            c += dc
        }
    }

    private fun moveCollectsBall(board: Matrix, move: SearchMove): Boolean =
        move.type == MoveType.MOVE && (board[move.er][move.ec] == BALL || aiBallCount(board, move.sr, move.sc, move.er, move.ec) > 0)

    private fun movePassesThroughBall(board: Matrix, move: SearchMove): Boolean =
        move.type == MoveType.MOVE && board[move.er][move.ec] != BALL && aiBallCount(board, move.sr, move.sc, move.er, move.ec) > 0

    private fun kingCanStealAfterMove(move: SearchMove, ball: BallInfo): Boolean =
        move.type == MoveType.MOVE && (stripBall(move.piece) == B_KING || stripBall(move.piece) == W_KING) &&
            isAdjacentEight(move.er, move.ec, ball.row, ball.col)

    private fun turnsAfterSearchMove(turns: Int, move: SearchMove): Int =
        if (move.type == MoveType.MOVE) turns + 1 else turns

    private fun blackActiveForSearch(board: Matrix, turns: Int): Boolean {
        val ball = findBallInfo(board)
        return when {
            ball.blackHas -> true
            ball.whiteHas -> false
            else -> sideHasMoveStepRemaining(true, turns)
        }
    }

    private fun findBallInfo(board: Matrix): BallInfo {
        for (i in 0 until PLAY_ROWS) for (j in 0 until COLS) {
            val value = board[i][j]
            when {
                value == BALL -> return BallInfo(i, j, loose = true, blackHas = false, whiteHas = false)
                isBlackBallPiece(value) -> return BallInfo(i, j, loose = false, blackHas = true, whiteHas = false)
                isWhiteBallPiece(value) -> return BallInfo(i, j, loose = false, blackHas = false, whiteHas = true)
            }
        }
        return BallInfo(4, 6, loose = false, blackHas = false, whiteHas = false)
    }

    private fun findSideBallPiece(board: Matrix, blackSide: Boolean): FoundPiece? {
        for (i in 0 until PLAY_ROWS) for (j in 0 until COLS) {
            val value = board[i][j]
            if ((blackSide && isBlackBallPiece(value)) || (!blackSide && isWhiteBallPiece(value))) {
                return FoundPiece(i, j, stripBall(value))
            }
        }
        return null
    }

    private fun findSideKing(board: Matrix, blackSide: Boolean): Cell? {
        val king = if (blackSide) B_KING else W_KING
        for (i in 0 until PLAY_ROWS) for (j in 1 until COLS - 1) {
            if (stripBall(board[i][j]) == king) return Cell(i, j)
        }
        return null
    }

    private fun kickTargetsOwnKingZone(board: Matrix, blackSide: Boolean, kick: SearchMove): Boolean {
        val king = findSideKing(board, blackSide) ?: return false
        return isAdjacentEight(kick.er, kick.ec, king.r, king.c)
    }

    private fun kickIsKingSelfRelay(board: Matrix, blackSide: Boolean, kick: SearchMove): Boolean {
        val ownKing = if (blackSide) B_KING else W_KING
        return stripBall(board[kick.sr][kick.sc]) == ownKing && kickTargetsOwnKingZone(board, blackSide, kick)
    }

    private fun kickIsTeammateKingHubRelay(board: Matrix, blackSide: Boolean, kick: SearchMove): Boolean {
        val ownKing = if (blackSide) B_KING else W_KING
        val target = board[kick.er][kick.ec]
        return stripBall(board[kick.sr][kick.sc]) != ownKing && isEmptyCell(target) && kickTargetsOwnKingZone(board, blackSide, kick)
    }

    private fun kingAdjacentEmptySelfRecaptureRisk(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Boolean {
        val ownKing = if (blackSide) B_KING else W_KING
        return stripBall(board[kick.sr][kick.sc]) == ownKing &&
            isEmptyCell(board[kick.er][kick.ec]) &&
            isAdjacentEight(kick.sr, kick.sc, kick.er, kick.ec) &&
            (!sideHasMoveStepRemaining(blackSide, turns) || !kingZoneKickHasTeamContinuation(board, blackSide, kick, turns))
    }

    private fun kingZoneKickHasTeamContinuation(board: Matrix, blackSide: Boolean, kick: SearchMove, turns: Int): Boolean {
        val target = board[kick.er][kick.ec]
        val ownKing = if (blackSide) B_KING else W_KING
        if (isOwnPiece(target, blackSide) && stripBall(target) != ownKing) return true
        if (!isEmptyCell(target)) return false
        val after = board.copyOfMatrix()
        after[kick.sr][kick.sc] = stripBall(after[kick.sr][kick.sc])
        after[kick.er][kick.ec] = BALL
        for (sr in 0 until PLAY_ROWS) for (sc in 1 until COLS - 1) {
            val value = after[sr][sc]
            if (!isOwnPiece(value, blackSide) || stripBall(value) == ownKing) continue
            for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
                val pickup = SearchMove(MoveType.MOVE, sr, sc, er, ec, stripBall(value), 0)
                if (canSideMove(after, blackSide, value, sr, sc, er, ec, turns + 1) && moveCollectsBall(after, pickup)) return true
            }
        }
        return false
    }

    private fun moveMatchesLastKingPassReceiver(board: Matrix, move: SearchMove): Boolean =
        memory.lastKingPassToR >= 0 &&
            move.sr == memory.lastKingPassToR &&
            move.sc == memory.lastKingPassToC &&
            stripBall(board[move.sr][move.sc]) == memory.lastKingPassToPiece

    private fun moveTargetsLastHubSender(board: Matrix, move: SearchMove): Boolean =
        memory.lastHubFromR >= 0 &&
            move.er == memory.lastHubFromR &&
            move.ec == memory.lastHubFromC &&
            stripBall(board[move.er][move.ec]) == memory.lastHubFromPiece

    private fun blackGoalShieldScore(r: Int, c: Int, ball: BallInfo): Int {
        if (!ball.whiteHas && !ball.loose) return 0
        var score = 0
        if (c >= ball.col && c <= COLS - 2) score += 90
        if (r in 3..5 && c >= 9) score += 130
        score -= abs(r - ball.row) * 18
        return score
    }

    private fun passSupportScore(r: Int, c: Int, ball: BallInfo, blackPerspective: Boolean): Int {
        val goalCol = if (blackPerspective) 0 else COLS - 1
        val forward = if (blackPerspective) ball.col - c else c - ball.col
        var score = 0
        if (forward > 0) score += forward * 55
        score -= abs(r - ball.row) * 20
        score += max(0, 5 - manhattan(r, c, ball.row, ball.col)) * 25
        score += max(0, 7 - abs(c - goalCol)) * 10
        return score
    }

    private fun targetInEnemyKingZone(board: Matrix, blackSide: Boolean, row: Int, col: Int): Boolean {
        val enemyKing = findSideKing(board, !blackSide) ?: return false
        return isAdjacentEight(row, col, enemyKing.r, enemyKing.c)
    }

    private fun normalizedBoardForMemory(board: Board): Matrix =
        if (realSide == Side.WHITE) mirrorToBlackMatrix(board) else toMatrix(board)

    private fun normalizedTurnsForMemory(turns: Int): Int =
        if (realSide == Side.WHITE) turns + 2 else turns

    private fun rememberPosition(board: Matrix, turns: Int) {
        val signature = positionSignature(board, turns)
        if (signature == memory.lastPositionSignature) return
        memory.lastPositionSignature = signature
        memory.positionHistory += signature
        memory.positionCounts[signature] = (memory.positionCounts[signature] ?: 0) + 1
        if (memory.positionHistory.size > POSITION_HISTORY_LIMIT) {
            val expired = memory.positionHistory.removeAt(0)
            val count = (memory.positionCounts[expired] ?: 1) - 1
            if (count <= 0) memory.positionCounts.remove(expired) else memory.positionCounts[expired] = count
        }
    }

    private fun repeatedPositionPenalty(board: Matrix, turns: Int): Int {
        val repeats = memory.positionCounts[positionSignature(board, turns)] ?: return 0
        return REPEATED_POSITION_PENALTY + repeats * REPEATED_POSITION_EXTRA
    }

    private fun positionSignature(board: Matrix, turns: Int): String =
        buildString(PLAY_ROWS * COLS * 3 + 4) {
            append(turns.mod(4)).append('|')
            for (r in 0 until PLAY_ROWS) {
                for (c in 0 until COLS) {
                    append(board[r][c]).append(',')
                }
            }
        }

    private fun rookLineGoalShotControlledByDefenderKing(board: Matrix, blackSide: Boolean, shot: SearchMove): Boolean {
        if (!isGoalShot(blackSide, board[shot.er][shot.ec])) return false
        val base = stripBall(shot.piece)
        val rook = if (blackSide) B_ROOK else W_ROOK
        val queen = if (blackSide) B_QUEEN else W_QUEEN
        if (base != rook && base != queen) return false
        if (shot.sr != shot.er && shot.sc != shot.ec) return false

        val defenderKing = findSideKing(board, !blackSide) ?: return false
        return if (blackSide) {
            shot.sr == defenderKing.r && shot.sc == defenderKing.c - 1
        } else {
            shot.sr == defenderKing.r && shot.sc == defenderKing.c + 1
        }
    }

    private fun distanceFromGoalMouth(row: Int, col: Int, blackGoal: Boolean): Int {
        val goalCol = if (blackGoal) COLS - 1 else 0
        val rowDistance = when {
            row < 3 -> 3 - row
            row > 5 -> row - 5
            else -> 0
        }
        return abs(col - goalCol) + rowDistance
    }

    private fun preparingAnalyzeChessboard(board: Matrix): ChessboardAnalysis {
        val weight = Array(ROWS) { IntArray(COLS) }
        traverseChessboard(board, weight)
        return ChessboardAnalysis(
            maxCell = centerFind(weight, wantMax = true),
            minCell = centerFind(weight, wantMax = false),
        )
    }

    private fun traverseChessboard(board: Matrix, weight: Matrix) {
        for (r in 0 until PLAY_ROWS) for (c in 1 until COLS - 1) {
            val value = stripBall(board[r][c])
            val sideWeight = if (value in W_ROOK..W_QUEEN) 2 else if (value in B_ROOK..B_QUEEN) 1 else 0
            if (sideWeight == 0) continue
            val dirs = when (value) {
                W_ROOK, B_ROOK -> rookDirs
                W_BISHOP, B_BISHOP -> bishopDirs
                W_QUEEN, B_QUEEN -> rookDirs + bishopDirs
                W_KNIGHT, B_KNIGHT -> knightDirs
                else -> emptyList()
            }
            val maxStep = if (value == W_QUEEN || value == B_QUEEN) 4 else if (value == W_KNIGHT || value == B_KNIGHT) 1 else 3
            for ((dr, dc) in dirs) {
                for (step in 1..maxStep) {
                    val nr = r + dr * step
                    val nc = c + dc * step
                    if (nr !in 0 until PLAY_ROWS || nc !in 0 until COLS) break
                    if (!isEmptyCell(board[nr][nc])) break
                    weight[nr][nc] += sideWeight
                    if (value == W_KNIGHT || value == B_KNIGHT) break
                }
            }
        }
    }

    private fun centerFind(weight: Matrix, wantMax: Boolean): Cell? {
        val candidates = mutableListOf<Cell>()
        var chosenValue = if (wantMax) Int.MIN_VALUE else Int.MAX_VALUE
        for (r in 0 until PLAY_ROWS) for (c in 5..8) {
            val value = weight[r][c]
            if ((wantMax && value > chosenValue) || (!wantMax && value in 1 until chosenValue)) {
                chosenValue = value
                candidates.clear()
                candidates += Cell(r, c)
            } else if ((wantMax && value == chosenValue) || (!wantMax && value > 0 && value == chosenValue)) {
                candidates += Cell(r, c)
            }
        }
        return candidates.randomOrNull(random)
    }

    private fun chooseBlackLayoutCell(board: Matrix, piece: Int, sourceCol: Int, profile: LayoutProfile): Cell? =
        bestLayoutCell(board) { r, c -> blackLayoutScore(board, piece, sourceCol, r, c, profile) }

    private fun chooseWhiteAutoLayoutCell(board: Matrix, piece: Int, sourceCol: Int): Cell? =
        bestLayoutCell(board) { r, c -> whiteAutoLayoutScore(board, piece, sourceCol, r, c) }

    private fun bestLayoutCell(board: Matrix, scoreFn: (Int, Int) -> Int): Cell? {
        val scored = mutableListOf<Pair<Cell, Int>>()
        var bestScore = Int.MIN_VALUE / 4
        for (r in 0 until PLAY_ROWS) for (c in 1 until COLS - 1) {
            val score = scoreFn(r, c)
            if (score <= Int.MIN_VALUE / 8) continue
            scored += Cell(r, c) to score
            bestScore = max(bestScore, score)
        }
        return chooseNearBest(scored, window = if (bestScore < 100) 12 else 18)
    }

    private fun blackLayoutScore(board: Matrix, piece: Int, sourceCol: Int, r: Int, c: Int, profile: LayoutProfile): Int {
        if (!isEmptyBoardCell(board, r, c) || !blackLayoutCellAllowed(piece, r, c, profile)) return Int.MIN_VALUE / 4
        if (piece == B_KING) {
            var score = if (c == 12) 46 else 38
            if (r == 4) score += 28
            if (r == 3 || r == 5) score += 24
            score -= abs(r - 4) * 5
            score -= max(0, 4 - nearestPieceDistance(board, white = true, r, c)) * 8
            if (profile == LayoutProfile.OFFENSIVE && c == 11) score += 8
            return score
        }
        var score = 0
        if (profile == LayoutProfile.OFFENSIVE) {
            score += (COLS - 1 - c) * 8
            if ((piece == B_KNIGHT || piece == B_QUEEN) && c in 5..8) score += 42
            if ((piece != B_KNIGHT && piece != B_QUEEN) && (c == 9 || c == 10)) score += 28
            score += max(0, 10 - nearestPieceDistance(board, white = true, r, c)) * 4
        } else {
            score += c * 7
            if (c in 9..11) score += 30
            score += max(0, 8 - nearestPieceDistance(board, white = true, r, c)) * 2
        }
        score -= abs(r - 4) * 8
        when (piece) {
            B_ROOK -> {
                score += openLineScore(board, r, c, diagonal = false)
                score += blackRookSpacingScore(board, r, c)
                if (r in 3..5) score += 15
            }
            B_BISHOP -> {
                if (hasSameColorOwnBishop(board, blackSide = true, r, c)) return Int.MIN_VALUE / 4
                if (!hasOwnBishop(board, blackSide = true) && baseCellState(r, c) != baseCellState(10, sourceCol)) return Int.MIN_VALUE / 4
                score += openLineScore(board, r, c, diagonal = true)
                if (c == 9 || c == 10) score += 18
            }
            B_KNIGHT -> {
                if (c in 5..8) score += 40
                if (r in 2..6) score += 20
            }
            B_QUEEN -> {
                score += openLineScore(board, r, c, false) + openLineScore(board, r, c, true)
                if (c in 5..8) score += 28
                if (r in 3..5) score += 22
            }
        }
        score += layoutPassPointScore(board, blackSide = true, piece, r, c)
        if (piece == B_KNIGHT || piece == B_QUEEN || piece == B_ROOK) score += whiteLineBlockScore(board, r, c)
        return score
    }

    private fun whiteAutoLayoutScore(board: Matrix, piece: Int, sourceCol: Int, r: Int, c: Int): Int {
        if (!isEmptyBoardCell(board, r, c) || !whiteLayoutCellAllowed(piece, r, c)) return Int.MIN_VALUE / 4
        var score = (COLS - 1 - c) * 6 - abs(r - 4) * 8 + max(0, 8 - nearestPieceDistance(board, white = false, r, c)) * 2
        when (piece) {
            W_KING -> {
                if (c <= 2) score += 30
                if (r in 3..5) score += 35
            }
            W_ROOK -> {
                score += openLineScore(board, r, c, false)
                if (c == 3 || c == 4) score += 22
            }
            W_BISHOP -> {
                if (hasSameColorOwnBishop(board, blackSide = false, r, c)) return Int.MIN_VALUE / 4
                if (!hasOwnBishop(board, blackSide = false) && baseCellState(r, c) != baseCellState(9, sourceCol)) return Int.MIN_VALUE / 4
                score += openLineScore(board, r, c, true)
                if (c == 3 || c == 4) score += 18
            }
            W_KNIGHT -> {
                if (c in 5..8) score += 36
                if (r in 2..6) score += 20
            }
            W_QUEEN -> {
                score += openLineScore(board, r, c, false) + openLineScore(board, r, c, true)
                if (c in 5..8) score += 26
                if (r in 3..5) score += 22
            }
        }
        return score
    }

    private fun blackLayoutCellAllowed(piece: Int, r: Int, c: Int, profile: LayoutProfile): Boolean {
        if (r !in 0 until PLAY_ROWS || c !in 1 until COLS - 1) return false
        if (piece == B_KING) return c in 11..12
        if (piece == B_KNIGHT || piece == B_QUEEN) return c in 5..8
        return c >= 9
    }

    private fun whiteLayoutCellAllowed(piece: Int, r: Int, c: Int): Boolean =
        r in 0 until PLAY_ROWS && c in 1 until COLS - 1 && if (piece == W_KNIGHT || piece == W_QUEEN) c <= 8 else c <= 4

    private fun openLineScore(board: Matrix, r: Int, c: Int, diagonal: Boolean): Int {
        var score = 0
        val dirs = if (diagonal) bishopDirs else rookDirs
        for ((dr, dc) in dirs) {
            for (step in 1..4) {
                val nr = r + dr * step
                val nc = c + dc * step
                if (nr !in 0 until PLAY_ROWS || nc !in 1 until COLS - 1 || !isEmptyBoardCell(board, nr, nc)) break
                score += 2
            }
        }
        return score
    }

    private fun blackRookSpacingScore(board: Matrix, r: Int, c: Int): Int {
        var hasSameFile = false
        var hasSameRank = false
        var hasDifferent = false
        for (rr in 0 until PLAY_ROWS) for (cc in 1 until COLS - 1) {
            if (board[rr][cc] != B_ROOK) continue
            if (cc == c) hasSameFile = true
            if (rr == r) hasSameRank = true
            if (rr != r && cc != c) hasDifferent = true
        }
        var score = if (c == 9 || c == 10) 34 else 0
        if (hasSameFile) score -= 45
        if (hasSameRank) score -= 30
        if (hasDifferent) score += 48
        if (r in 2..6) score += 10
        return score
    }

    private fun layoutPassPointScore(board: Matrix, blackSide: Boolean, piece: Int, r: Int, c: Int): Int {
        if (piece != B_KNIGHT && piece != B_QUEEN) return 0
        var score = 0
        for (ar in 0 until PLAY_ROWS) for (ac in 1 until COLS - 1) {
            val ally = board[ar][ac]
            if (!isOwnPiece(ally, blackSide)) continue
            if (canSideKick(board, blackSide, ally, ar, ac, r, c, 2)) score += 32 - abs(ar - r) - abs(ac - c)
        }
        return score
    }

    private fun whiteLineBlockScore(board: Matrix, r: Int, c: Int): Int {
        var score = 0
        for (er in 0 until PLAY_ROWS) for (ec in 1 until COLS - 1) {
            val enemy = board[er][ec]
            if (!isWhitePiece(enemy)) continue
            val dr = r - er
            val dc = c - ec
            val adr = abs(dr)
            val adc = abs(dc)
            val rookLine = (dr == 0 || dc == 0) && max(adr, adc) <= 4
            val bishopLine = adr == adc && adr <= 4
            val blocks = when (enemy) {
                W_ROOK -> rookLine
                W_BISHOP -> bishopLine
                W_QUEEN -> rookLine || bishopLine
                else -> false
            }
            if (blocks) score += 18 + max(0, 5 - max(adr, adc)) * 3
        }
        return score
    }

    private fun nearestPieceDistance(board: Matrix, white: Boolean, r: Int, c: Int): Int {
        var best = 99
        for (rr in 0 until PLAY_ROWS) for (cc in 1 until COLS - 1) {
            val v = board[rr][cc]
            if ((white && isWhitePiece(v)) || (!white && isBlackPiece(v))) best = min(best, manhattan(rr, cc, r, c))
        }
        return best
    }

    private fun hasSameColorOwnBishop(board: Matrix, blackSide: Boolean, r: Int, c: Int): Boolean {
        val bishop = if (blackSide) B_BISHOP else W_BISHOP
        val parity = (r + c) % 2
        for (rr in 0 until PLAY_ROWS) for (cc in 1 until COLS - 1) {
            if (board[rr][cc] == bishop && (rr + cc) % 2 == parity) return true
        }
        return false
    }

    private fun hasOwnBishop(board: Matrix, blackSide: Boolean): Boolean {
        val bishop = if (blackSide) B_BISHOP else W_BISHOP
        for (rr in 0 until PLAY_ROWS) for (cc in 1 until COLS - 1) {
            if (board[rr][cc] == bishop) return true
        }
        return false
    }

    private fun targetDanger(board: Matrix, r: Int, c: Int): Int =
        countSideLooseBallAccess(board, false, r, c, 0, true) - countSideLooseBallAccess(board, true, r, c, 0, true)

    private fun toMatrix(board: Board): Matrix {
        val matrix = Array(ROWS) { IntArray(COLS) }
        for (r in 0 until ROWS) for (c in 0 until COLS) {
            val pos = Position(r, c)
            val square = board[pos]
            matrix[r][c] = when {
                square.piece != null -> valueForPiece(square.piece)
                square.looseBall -> BALL
                else -> when (square.terrain) {
                    Terrain.LIGHT -> LIGHT
                    Terrain.DARK -> DARK
                    Terrain.WHITE_GOAL -> W_GOAL
                    Terrain.BLACK_GOAL -> B_GOAL
                    Terrain.STAGING, Terrain.OFF_BOARD -> EMPTY
                }
            }
        }
        return matrix
    }

    private fun mirrorToBlackMatrix(board: Board): Matrix = mirrorMatrix(toMatrix(board))

    private fun mirrorMatrix(board: Matrix): Matrix {
        val result = Array(ROWS) { IntArray(COLS) }
        for (r in 0 until ROWS) for (c in 0 until COLS) {
            result[r][COLS - 1 - c] = swapColor(board[r][c])
        }
        return result
    }

    private fun swapColor(value: Int): Int =
        when {
            value == W_GOAL -> B_GOAL
            value == B_GOAL -> W_GOAL
            value in W_ROOK..W_QUEEN -> value + 5
            value in B_ROOK..B_QUEEN -> value - 5
            value > BALL -> swapColor(value - BALL) + BALL
            else -> value
        }

    private fun valueForPiece(piece: Piece): Int {
        val base = when (piece.kind) {
            PieceKind.ROOK -> if (piece.side == Side.WHITE) W_ROOK else B_ROOK
            PieceKind.KNIGHT -> if (piece.side == Side.WHITE) W_KNIGHT else B_KNIGHT
            PieceKind.BISHOP -> if (piece.side == Side.WHITE) W_BISHOP else B_BISHOP
            PieceKind.KING -> if (piece.side == Side.WHITE) W_KING else B_KING
            PieceKind.QUEEN -> if (piece.side == Side.WHITE) W_QUEEN else B_QUEEN
        }
        return base + if (piece.hasBall) BALL else 0
    }

    private fun SearchMove.toAction(): GameAction =
        if (type == MoveType.KICK) GameAction.Kick(Position(sr, sc), Position(er, ec)) else GameAction.Move(Position(sr, sc), Position(er, ec))

    private fun SearchMove.mirrorBack(): SearchMove =
        copy(sr = sr, sc = COLS - 1 - sc, er = er, ec = COLS - 1 - ec, piece = swapColor(piece))

    private fun manhattan(r1: Int, c1: Int, r2: Int, c2: Int): Int = abs(r1 - r2) + abs(c1 - c2)
    private fun isAdjacentEight(r1: Int, c1: Int, r2: Int, c2: Int): Boolean = max(abs(r1 - r2), abs(c1 - c2)) <= 1
    private fun sideHasMoveStepRemaining(blackSide: Boolean, turns: Int): Boolean = if (blackSide) turns % 4 == 2 || turns % 4 == 3 else turns % 4 == 0 || turns % 4 == 1
    private fun forwardProgressForSide(blackSide: Boolean, fromCol: Int, toCol: Int): Int = if (blackSide) fromCol - toCol else toCol - fromCol
    private fun baseCellState(r: Int, c: Int): Int = (r + c + 1) % 2 + 1
    private fun isEmptyCell(value: Int): Boolean = value == LIGHT || value == DARK
    private fun isBoardTargetForMove(value: Int): Boolean = value == LIGHT || value == DARK || value == BALL
    private fun isEmptyBoardCell(board: Matrix, r: Int, c: Int): Boolean = isEmptyCell(board[r][c])
    private fun stripBall(value: Int): Int = if (value > BALL) value - BALL else value
    private fun isWhitePiece(value: Int): Boolean = value in W_ROOK..W_QUEEN
    private fun isBlackPiece(value: Int): Boolean = value in B_ROOK..B_QUEEN
    private fun isWhiteBallPiece(value: Int): Boolean = value > BALL && stripBall(value) in W_ROOK..W_QUEEN
    private fun isBlackBallPiece(value: Int): Boolean = value > BALL && stripBall(value) in B_ROOK..B_QUEEN
    private fun isOwnPiece(value: Int, blackSide: Boolean): Boolean = if (blackSide) isBlackPiece(value) else isWhitePiece(value)
    private fun isEnemyPiece(value: Int, blackSide: Boolean): Boolean = if (blackSide) isWhitePiece(value) else isBlackPiece(value)
    private fun isGoalShot(blackSide: Boolean, target: Int): Boolean = if (blackSide) target == W_GOAL else target == B_GOAL
    private fun lineLike(sr: Int, sc: Int, er: Int, ec: Int): Boolean = sr == er || sc == ec || abs(er - sr) == abs(ec - sc)
    private fun step(delta: Int): Int = when {
        delta > 0 -> 1
        delta < 0 -> -1
        else -> 0
    }
    private fun tieBreak(r: Int, c: Int): Int = if (r < 0 || c < 0) Int.MIN_VALUE else ((r + 3) * 17 + (c + 5) * 11) % 19

    private fun rootSearchDepth(): Int = if (fastMode) 2 else 3
    private fun carrySearchDepth(): Int = if (fastMode) 1 else 2
    private fun generatedMoveLimit(): Int = if (fastMode) 28 else 64
    private fun searchMoveLimit(depth: Int): Int =
        if (fastMode) {
            if (depth >= 2) 8 else 10
        } else {
            if (depth >= 3) 18 else 24
        }

    private fun searchVarietyWindow(bestScore: Int): Int =
        when {
            bestScore >= 180_000 -> 0
            bestScore >= 80_000 -> 3_500
            bestScore >= 20_000 -> 2_000
            else -> 1_200
        }

    private fun <T> chooseNearBest(scored: List<Pair<T, Int>>, window: Int): T? {
        if (scored.isEmpty()) return null
        val best = scored.maxOf { it.second }
        val candidates = scored.filter { it.second >= best - window }
        return candidates.random(random).first
    }

    private fun pieceValueForEval(piece: Int): Int = when (stripBall(piece)) {
        W_ROOK, B_ROOK -> 900
        W_QUEEN, B_QUEEN -> 950
        W_BISHOP, B_BISHOP, W_KNIGHT, B_KNIGHT -> 520
        W_KING, B_KING -> 1_200
        else -> 0
    }

    private fun receiverPiecePassBase(basePiece: Int): Int = when (basePiece) {
        B_QUEEN, W_QUEEN -> 16_000
        B_ROOK, W_ROOK, B_BISHOP, W_BISHOP -> 13_500
        B_KNIGHT, W_KNIGHT -> 12_000
        B_KING, W_KING -> 6_500
        else -> 9_000
    }

    private fun directLooseBallAccessWeight(base: Int): Int = when (base) {
        B_QUEEN, W_QUEEN -> 7
        B_KNIGHT, W_KNIGHT -> 6
        B_ROOK, W_ROOK, B_BISHOP, W_BISHOP -> 5
        B_KING, W_KING -> 3
        else -> 2
    }

    private fun pathLooseBallAccessWeight(base: Int): Int = when (base) {
        B_QUEEN, W_QUEEN -> 8
        B_ROOK, W_ROOK, B_BISHOP, W_BISHOP -> 6
        else -> 1
    }

    private fun Matrix.copyOfMatrix(): Matrix = Array(size) { r -> this[r].copyOf() }

    private companion object {
        const val ROWS = 11
        const val COLS = 14
        const val PLAY_ROWS = 9
        const val EMPTY = 0
        const val LIGHT = 1
        const val DARK = 2
        const val W_ROOK = 3
        const val W_KNIGHT = 4
        const val W_BISHOP = 5
        const val W_KING = 6
        const val W_QUEEN = 7
        const val B_ROOK = 8
        const val B_KNIGHT = 9
        const val B_BISHOP = 10
        const val B_KING = 11
        const val B_QUEEN = 12
        const val W_GOAL = 15
        const val B_GOAL = 16
        const val BALL = 17
        const val POSITION_HISTORY_LIMIT = 48
        const val REPEATED_POSITION_PENALTY = 170_000
        const val REPEATED_POSITION_EXTRA = 90_000
        const val HELD_BALL_ENEMY_KING_ZONE_PENALTY = 320_000
        val rookDirs = listOf(-1 to 0, 1 to 0, 0 to -1, 0 to 1)
        val bishopDirs = listOf(-1 to -1, -1 to 1, 1 to -1, 1 to 1)
        val knightDirs = listOf(-2 to -1, -2 to 1, -1 to -2, -1 to 2, 1 to -2, 1 to 2, 2 to -1, 2 to 1)
    }
}

private typealias Matrix = Array<IntArray>

private enum class MoveType { MOVE, KICK }
private enum class LayoutProfile { DEFENSIVE, OFFENSIVE }
private data class SearchMove(val type: MoveType, val sr: Int, val sc: Int, val er: Int, val ec: Int, val piece: Int, val score: Int)
private data class BallInfo(val row: Int, val col: Int, val loose: Boolean, val blackHas: Boolean, val whiteHas: Boolean)
private data class FoundPiece(val r: Int, val c: Int, val piece: Int)
private data class Cell(val r: Int, val c: Int)
private data class ChessboardAnalysis(val maxCell: Cell?, val minCell: Cell?)

private class AiKickMemory {
    var fromR = -1
    var fromC = -1
    var toR = -1
    var toC = -1
    var consecutiveOwnPasses = 0
    var lastHubFromR = -1
    var lastHubFromC = -1
    var lastHubFromPiece = -1
    var lastKingPassToR = -1
    var lastKingPassToC = -1
    var lastKingPassToPiece = -1
    var kingHubCycleCount = 0
    val recentOwnPassFromR = IntArray(6) { -1 }
    val recentOwnPassFromC = IntArray(6) { -1 }
    val recentOwnPassToR = IntArray(6) { -1 }
    val recentOwnPassToC = IntArray(6) { -1 }
    val recentOwnPassFromPiece = IntArray(6) { -1 }
    val recentOwnPassToPiece = IntArray(6) { -1 }
    var recentOwnPassCount = 0
    var generalPassCycleCount = 0
    var lastPositionSignature = ""
    val positionHistory = mutableListOf<String>()
    val positionCounts = mutableMapOf<String, Int>()
}

private fun layoutSide(board: Board): Side {
    val remaining = board.positions().count { board[it].terrain == Terrain.STAGING && board[it].piece != null }
    val placed = 16 - remaining
    return if (placed % 4 == 0 || placed % 4 == 1) Side.WHITE else Side.BLACK
}
