package com.xiech.chessball.android

import android.graphics.BitmapFactory
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.xiech.chessball.core.BOARD_COLS
import com.xiech.chessball.core.BOARD_ROWS
import com.xiech.chessball.core.Board
import com.xiech.chessball.core.ChessballRules
import com.xiech.chessball.core.GameAction
import com.xiech.chessball.core.GamePhase
import com.xiech.chessball.core.GameState
import com.xiech.chessball.core.Piece
import com.xiech.chessball.core.PieceKind
import com.xiech.chessball.core.Position
import com.xiech.chessball.core.ReplayCodec
import com.xiech.chessball.core.Side
import com.xiech.chessball.core.Square
import com.xiech.chessball.core.StrategicChessballAi
import com.xiech.chessball.core.Terrain
import kotlinx.coroutines.delay
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.floor
import kotlin.math.min

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                ChessballApp()
            }
        }
    }
}

private enum class InputMode {
    MOVE,
    KICK
}

private enum class GameMode {
    LOCAL,
    HUMAN_WHITE,
    AI_WHITE,
    AI_VS_AI;

    val aiSides: Set<Side>
        get() = when (this) {
            LOCAL -> emptySet()
            HUMAN_WHITE -> setOf(Side.BLACK)
            AI_WHITE -> setOf(Side.WHITE)
            AI_VS_AI -> setOf(Side.WHITE, Side.BLACK)
        }

    val humanSides: Set<Side>
        get() = Side.entries.toSet() - aiSides
}

@Composable
fun ChessballApp() {
    val context = LocalContext.current
    var state by remember { mutableStateOf(GameState.initial()) }
    var selected by remember { mutableStateOf<Position?>(null) }
    var mode by remember { mutableStateOf(InputMode.MOVE) }
    var gameMode by remember { mutableStateOf(GameMode.LOCAL) }
    var aiFastMode by remember { mutableStateOf(false) }
    var replayStates by remember { mutableStateOf<List<GameState>>(emptyList()) }
    var replayIndex by remember { mutableStateOf(0) }
    val undoStack = remember { mutableStateListOf<GameState>() }
    val replayFiles = remember { mutableStateListOf<String>() }
    val whiteAi = remember { StrategicChessballAi(Side.WHITE, aggressiveLayout = true) }
    val blackAi = remember { StrategicChessballAi(Side.BLACK) }
    val visibleState = replayStates.getOrNull(replayIndex) ?: state

    fun refreshReplayFiles() {
        replayFiles.clear()
        replayFiles += replayDirectory(context.filesDir)
            .listFiles { file -> file.isFile && file.extension == "json" }
            ?.sortedByDescending { it.lastModified() }
            ?.map { it.name }
            .orEmpty()
    }

    LaunchedEffect(Unit) {
        refreshReplayFiles()
    }

    LaunchedEffect(gameMode, state.phase, state.turns, state.records.size, selected, aiFastMode) {
        val aiSide = actingAiSide(state, gameMode.aiSides)
        if (replayStates.isEmpty() && selected == null && aiSide != null) {
            delay(280)
            whiteAi.fastMode = aiFastMode
            blackAi.fastMode = aiFastMode
            val ai = if (aiSide == Side.WHITE) whiteAi else blackAi
            val action = ai.chooseAction(state)
            if (action != null) {
                val result = ChessballRules.apply(state, action)
                if (result.accepted) {
                    undoStack += state
                    state = result.state.copy(message = describeAction(state, action, ai = true, fallback = result.state.message))
                } else {
                    state = result.state
                }
            }
        }
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Color(0xFFF4F0E7),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Header(visibleState, replayIndex.takeIf { replayStates.isNotEmpty() }, replayStates.size)
            BoardCanvas(
                board = visibleState.board,
                selected = selected.takeIf { replayStates.isEmpty() },
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(BOARD_COLS.toFloat() / BOARD_ROWS.toFloat()),
                onTap = { pos ->
                    if (replayStates.isNotEmpty()) {
                        state = state.copy(message = "复盘中，先退出复盘再继续对局。")
                        selected = null
                    } else if (actingAiSide(state, gameMode.aiSides) != null) {
                        state = state.copy(message = "AI 正在行动。")
                        selected = null
                    } else if (!canHumanTap(state, gameMode.humanSides, pos)) {
                        state = state.copy(message = "这一步由 AI 控制。")
                        selected = null
                    } else {
                        val handled = handleTap(state, selected, mode, pos)
                        if (handled.previous != null) undoStack += handled.previous
                        state = handled.state
                        selected = handled.selected
                    }
                },
            )
            Controls(
                gameMode = gameMode,
                onGameMode = {
                    replayStates = emptyList()
                    replayIndex = 0
                    gameMode = it
                    undoStack.clear()
                    state = GameState.initial()
                    selected = null
                    mode = InputMode.MOVE
                },
                mode = mode,
                onMode = { mode = it },
                aiFastMode = aiFastMode,
                onAiFastMode = { aiFastMode = it },
                onCatchWhite = {
                    if (Side.WHITE in gameMode.humanSides) {
                        val next = applyAction(state, GameAction.Catch(Side.WHITE))
                        if (next.previous != null) undoStack += next.previous
                        state = next.state
                        selected = null
                    }
                },
                onCatchBlack = {
                    if (Side.BLACK in gameMode.humanSides) {
                        val next = applyAction(state, GameAction.Catch(Side.BLACK))
                        if (next.previous != null) undoStack += next.previous
                        state = next.state
                        selected = null
                    }
                },
                onUndo = {
                    if (undoStack.isNotEmpty()) {
                        state = undoStack.removeAt(undoStack.lastIndex)
                        selected = null
                    }
                },
                onReset = {
                    replayStates = emptyList()
                    replayIndex = 0
                    undoStack.clear()
                    state = GameState.initial()
                    selected = null
                },
            )
            ReplayControls(
                files = replayFiles,
                replayIndex = replayIndex,
                replayCount = replayStates.size,
                canSave = state.records.isNotEmpty() && replayStates.isEmpty(),
                onSave = {
                    val file = saveReplay(context.filesDir, state.records)
                    refreshReplayFiles()
                    state = state.copy(message = "已保存复盘：${file.name}")
                },
                onOpen = { name ->
                    val file = File(replayDirectory(context.filesDir), name)
                    val states = ReplayCodec.replayStates(file.readText())
                    if (states.size > 1) {
                        replayStates = states
                        replayIndex = 0
                        selected = null
                        state = state.copy(message = "已载入复盘：$name")
                    } else {
                        state = state.copy(message = "复盘文件无有效着法：$name")
                    }
                },
                onPrev = { if (replayIndex > 0) replayIndex-- },
                onNext = { if (replayIndex < replayStates.lastIndex) replayIndex++ },
                onExit = {
                    replayStates = emptyList()
                    replayIndex = 0
                    selected = null
                },
            )
        }
    }
}

@Composable
private fun Header(state: GameState, replayIndex: Int? = null, replayCount: Int = 0) {
    val side = if (state.phase == GamePhase.PLAY) ChessballRules.sideName(ChessballRules.activeSide(state)) else ""
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("足球棋", fontSize = 26.sp, fontWeight = FontWeight.Bold, color = Color(0xFF183B34))
        Text("素材版 v0.3.0 AI加速按钮", fontSize = 12.sp, color = Color(0xFF6A746F))
        Text(
            text = state.message,
            fontSize = 16.sp,
            color = Color(0xFF2A3B39),
        )
        if (state.phase == GamePhase.PLAY) {
            Text("行动数 ${state.turns}  当前 $side", fontSize = 14.sp, color = Color(0xFF53615F))
        }
        if (replayIndex != null) {
            Text("复盘 ${replayIndex + 1}/$replayCount", fontSize = 14.sp, color = Color(0xFF7A4F17))
        }
    }
}

@Composable
private fun Controls(
    gameMode: GameMode,
    onGameMode: (GameMode) -> Unit,
    mode: InputMode,
    onMode: (InputMode) -> Unit,
    aiFastMode: Boolean,
    onAiFastMode: (Boolean) -> Unit,
    onCatchWhite: () -> Unit,
    onCatchBlack: () -> Unit,
    onUndo: () -> Unit,
    onReset: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { onGameMode(GameMode.LOCAL) }, enabled = gameMode != GameMode.LOCAL) {
                Text("本地双人")
            }
            Button(onClick = { onGameMode(GameMode.HUMAN_WHITE) }, enabled = gameMode != GameMode.HUMAN_WHITE) {
                Text("人先手")
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { onGameMode(GameMode.AI_WHITE) }, enabled = gameMode != GameMode.AI_WHITE) {
                Text("AI先手")
            }
            Button(onClick = { onGameMode(GameMode.AI_VS_AI) }, enabled = gameMode != GameMode.AI_VS_AI) {
                Text("双AI")
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { onMode(InputMode.MOVE) }, enabled = mode != InputMode.MOVE) {
                Text("走子")
            }
            Button(onClick = { onMode(InputMode.KICK) }, enabled = mode != InputMode.KICK) {
                Text("传/踢")
            }
            OutlinedButton(onClick = onUndo) {
                Text("撤销")
            }
            OutlinedButton(onClick = onReset) {
                Text("重开")
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { onAiFastMode(!aiFastMode) }) {
                Text(if (aiFastMode) "AI加速：开" else "AI加速：关")
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = onCatchWhite) {
                Text("白王抢球")
            }
            OutlinedButton(onClick = onCatchBlack, enabled = Side.BLACK in gameMode.humanSides) {
                Text("黑王抢球")
            }
        }
        Spacer(Modifier.height(4.dp))
    }
}

@Composable
private fun ReplayControls(
    files: List<String>,
    replayIndex: Int,
    replayCount: Int,
    canSave: Boolean,
    onSave: () -> Unit,
    onOpen: (String) -> Unit,
    onPrev: () -> Unit,
    onNext: () -> Unit,
    onExit: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = onSave, enabled = canSave) {
                Text("保存复盘")
            }
            OutlinedButton(onClick = onExit, enabled = replayCount > 0) {
                Text("退出复盘")
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = onPrev, enabled = replayCount > 0 && replayIndex > 0) {
                Text("上一步")
            }
            OutlinedButton(onClick = onNext, enabled = replayCount > 0 && replayIndex < replayCount - 1) {
                Text("下一步")
            }
        }
        if (files.isNotEmpty()) {
            Text("已保存复盘", fontSize = 14.sp, color = Color(0xFF53615F))
            files.take(5).forEach { name ->
                OutlinedButton(onClick = { onOpen(name) }, modifier = Modifier.fillMaxWidth()) {
                    Text(name)
                }
            }
        }
    }
}

private data class TapResult(
    val state: GameState,
    val selected: Position?,
    val previous: GameState? = null,
)

private fun handleTap(
    state: GameState,
    selected: Position?,
    mode: InputMode,
    pos: Position,
): TapResult =
    when (state.phase) {
        GamePhase.LAYOUT -> {
            if (selected == null) {
                if (isLayoutSelectable(state, pos)) {
                    TapResult(state.copy(message = "已选棋子；再点同一枚可取消，点其他棋子可切换。"), pos)
                } else {
                    TapResult(state, null)
                }
            } else if (selected == pos) {
                TapResult(state.copy(message = "已取消选择。"), null)
            } else if (isLayoutSelectable(state, pos)) {
                TapResult(state.copy(message = "已切换选择。"), pos)
            } else {
                applyAction(state, GameAction.Layout(selected, pos))
            }
        }
        GamePhase.BALL_PLACEMENT -> applyAction(state, GameAction.PlaceBall(pos))
        GamePhase.PLAY -> {
            if (selected == null) {
                if (isPlaySelectable(state, pos, mode)) {
                    TapResult(state.copy(message = selectionMessage(mode)), pos)
                } else {
                    TapResult(state, null)
                }
            } else if (selected == pos) {
                TapResult(state.copy(message = "已取消选择。"), null)
            } else if (isPlaySelectable(state, pos, mode)) {
                TapResult(state.copy(message = "已切换选择。"), pos)
            } else {
                val action = if (mode == InputMode.KICK) {
                    GameAction.Kick(selected, pos)
                } else {
                    GameAction.Move(selected, pos)
                }
                applyAction(state, action)
            }
        }
        GamePhase.FINISHED -> TapResult(state, null)
    }

private fun applyAction(state: GameState, action: GameAction): TapResult {
    val result = ChessballRules.apply(state, action)
    val nextState = if (result.accepted) {
        result.state.copy(message = describeAction(state, action, ai = false, fallback = result.state.message))
    } else {
        result.state
    }
    return TapResult(
        state = nextState,
        selected = null,
        previous = if (result.accepted) state else null,
    )
}

private fun actingAiSide(state: GameState, aiSides: Set<Side>): Side? =
    when (state.phase) {
        GamePhase.LAYOUT -> layoutSide(state.board).takeIf { it in aiSides }
        GamePhase.BALL_PLACEMENT -> Side.BLACK.takeIf { it in aiSides }
        GamePhase.PLAY -> {
            val active = ChessballRules.activeSide(state)
            active.takeIf { it in aiSides }
                ?: aiSides.firstOrNull { ChessballRules.apply(state, GameAction.Catch(it)).accepted }
        }
        GamePhase.FINISHED -> null
    }

private fun canHumanTap(state: GameState, humanSides: Set<Side>, pos: Position): Boolean =
    when (state.phase) {
        GamePhase.LAYOUT -> layoutSide(state.board) in humanSides
        GamePhase.BALL_PLACEMENT -> Side.BLACK in humanSides
        GamePhase.PLAY -> {
            val piece = if (pos.inside()) state.board[pos].piece else null
            piece == null || piece.side in humanSides || ChessballRules.activeSide(state) in humanSides
        }
        GamePhase.FINISHED -> true
    }

private fun describeAction(before: GameState, action: GameAction, ai: Boolean, fallback: String): String {
    val actor = if (ai) "AI：" else ""
    return when (action) {
        is GameAction.Catch -> describeCatch(before, action.side, actor) ?: "${actor}王抢球。$fallback"
        is GameAction.Layout -> "${actor}布局。$fallback"
        is GameAction.PlaceBall -> "${actor}摆球到${coord(action.at)}。$fallback"
        is GameAction.Move -> "${actor}移动 ${coord(action.from)}→${coord(action.to)}。$fallback"
        is GameAction.Kick -> "${actor}传/踢球 ${coord(action.from)}→${coord(action.to)}。$fallback"
    }
}

private fun describeAction(action: GameAction): String =
    when (action) {
        is GameAction.Layout -> "布局"
        is GameAction.PlaceBall -> "摆球"
        is GameAction.Move -> "移动"
        is GameAction.Kick -> "传/踢球"
        is GameAction.Catch -> "王抢球"
    }

private fun describeCatch(before: GameState, side: Side, actor: String): String? {
    val king = before.board.positions().firstOrNull { pos ->
        before.board[pos].piece?.let { it.side == side && it.kind == PieceKind.KING } == true
    } ?: return null
    val source = adjacentEight(king).firstOrNull { pos ->
        before.board[pos].piece?.let { it.hasBall && it.side != side } == true
    } ?: adjacentEight(king).firstOrNull { pos ->
        before.board[pos].looseBall
    } ?: return null

    val sourceText = before.board[source].piece?.let {
        "从${coord(source)}抢下${ChessballRules.sideName(it.side)}持球${pieceName(it.kind)}"
    } ?: "从${coord(source)}抢到散球"

    return "$actor${ChessballRules.sideName(side)}王在${coord(king)}发动王八格抢球，$sourceText。"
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

private fun coord(pos: Position): String = "(${pos.row},${pos.col})"

private fun pieceName(kind: PieceKind): String =
    when (kind) {
        PieceKind.ROOK -> "车"
        PieceKind.KNIGHT -> "马"
        PieceKind.BISHOP -> "象"
        PieceKind.KING -> "王"
        PieceKind.QUEEN -> "后"
    }

private fun isLayoutSelectable(state: GameState, pos: Position): Boolean {
    if (!pos.inside()) return false
    val square = state.board[pos]
    val piece = square.piece ?: return false
    return square.terrain == Terrain.STAGING && piece.side == layoutSide(state.board)
}

private fun layoutSide(board: Board): Side {
    val remaining = board.positions().count { board[it].terrain == Terrain.STAGING && board[it].piece != null }
    val placed = 16 - remaining
    return if (placed % 4 == 0 || placed % 4 == 1) Side.WHITE else Side.BLACK
}

private fun isPlaySelectable(state: GameState, pos: Position, mode: InputMode): Boolean {
    if (!pos.inside()) return false
    val piece = state.board[pos].piece ?: return false
    if (piece.side != ChessballRules.activeSide(state)) return false
    return mode == InputMode.MOVE || piece.hasBall
}

private fun selectionMessage(mode: InputMode): String =
    if (mode == InputMode.KICK) {
        "已选持球棋子；再点同一枚取消，点落点传/踢。"
    } else {
        "已选棋子；再点同一枚取消，点其他己方棋子可切换。"
    }

private fun replayDirectory(filesDir: File): File =
    File(filesDir, "replays").apply { mkdirs() }

private fun saveReplay(filesDir: File, records: List<com.xiech.chessball.core.ActionRecord>): File {
    val timestamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
    val file = File(replayDirectory(filesDir), "replay_$timestamp.json")
    file.writeText(ReplayCodec.toJson(records))
    return file
}

@Composable
private fun BoardCanvas(
    board: Board,
    selected: Position?,
    modifier: Modifier,
    onTap: (Position) -> Unit,
) {
    val textMeasurer = rememberTextMeasurer()
    val resources = LocalContext.current.resources
    val pieceImages = remember {
        mapOf(
            Side.WHITE to PieceKind.KING to BitmapFactory.decodeResource(resources, R.drawable.piece_w_king).asImageBitmap(),
            Side.WHITE to PieceKind.QUEEN to BitmapFactory.decodeResource(resources, R.drawable.piece_w_queen).asImageBitmap(),
            Side.WHITE to PieceKind.ROOK to BitmapFactory.decodeResource(resources, R.drawable.piece_w_rook).asImageBitmap(),
            Side.WHITE to PieceKind.BISHOP to BitmapFactory.decodeResource(resources, R.drawable.piece_w_bishop).asImageBitmap(),
            Side.WHITE to PieceKind.KNIGHT to BitmapFactory.decodeResource(resources, R.drawable.piece_w_knight).asImageBitmap(),
            Side.BLACK to PieceKind.KING to BitmapFactory.decodeResource(resources, R.drawable.piece_b_king).asImageBitmap(),
            Side.BLACK to PieceKind.QUEEN to BitmapFactory.decodeResource(resources, R.drawable.piece_b_queen).asImageBitmap(),
            Side.BLACK to PieceKind.ROOK to BitmapFactory.decodeResource(resources, R.drawable.piece_b_rook).asImageBitmap(),
            Side.BLACK to PieceKind.BISHOP to BitmapFactory.decodeResource(resources, R.drawable.piece_b_bishop).asImageBitmap(),
            Side.BLACK to PieceKind.KNIGHT to BitmapFactory.decodeResource(resources, R.drawable.piece_b_knight).asImageBitmap(),
        )
    }

    Box(
        modifier = modifier
            .background(Color(0xFFE5DDCF))
            .pointerInput(Unit) {
                detectTapGestures { tap ->
                    val cell = min(size.width / BOARD_COLS.toFloat(), size.height / BOARD_ROWS.toFloat())
                    val left = (size.width - cell * BOARD_COLS) / 2f
                    val top = (size.height - cell * BOARD_ROWS) / 2f
                    val col = floor((tap.x - left) / cell).toInt()
                    val row = floor((tap.y - top) / cell).toInt()
                    val pos = Position(row, col)
                    if (pos.inside()) onTap(pos)
                }
            },
        contentAlignment = Alignment.Center,
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val cell = min(size.width / BOARD_COLS, size.height / BOARD_ROWS)
            val boardWidth = cell * BOARD_COLS
            val boardHeight = cell * BOARD_ROWS
            val left = (size.width - boardWidth) / 2f
            val top = (size.height - boardHeight) / 2f

            for (row in 0 until BOARD_ROWS) {
                for (col in 0 until BOARD_COLS) {
                    val pos = Position(row, col)
                    val square = board[pos]
                    val origin = Offset(left + col * cell, top + row * cell)
                    drawSquare(square, origin, cell)
                    if (selected == pos) {
                        drawRect(
                            color = Color(0xFFF2B84B),
                            topLeft = origin,
                            size = Size(cell, cell),
                            style = Stroke(width = cell * 0.08f),
                        )
                    }
                    drawContents(square, origin, cell, textMeasurer, pieceImages)
                }
            }

            drawLine(
                color = Color(0xFFE54848),
                start = Offset(left + 5 * cell, top),
                end = Offset(left + 5 * cell, top + 9 * cell),
                strokeWidth = cell * 0.045f,
            )
            drawLine(
                color = Color(0xFFE54848),
                start = Offset(left + 9 * cell, top),
                end = Offset(left + 9 * cell, top + 9 * cell),
                strokeWidth = cell * 0.045f,
            )
        }
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawSquare(
    square: Square,
    origin: Offset,
    cell: Float,
) {
    val color = when (square.terrain) {
        Terrain.LIGHT -> Color(0xFFD7C596)
        Terrain.DARK -> Color(0xFF7E9478)
        Terrain.WHITE_GOAL -> Color(0xFFD84A4A)
        Terrain.BLACK_GOAL -> Color(0xFF344F94)
        Terrain.STAGING -> Color(0xFFC8C0B5)
        Terrain.OFF_BOARD -> Color(0xFF5C625D)
    }
    drawRect(color = color, topLeft = origin, size = Size(cell, cell))
    drawRect(color = Color(0x331E2522), topLeft = origin, size = Size(cell, cell), style = Stroke(width = 1.2f))
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawContents(
    square: Square,
    origin: Offset,
    cell: Float,
    textMeasurer: androidx.compose.ui.text.TextMeasurer,
    pieceImages: Map<Pair<Side, PieceKind>, ImageBitmap>,
) {
    val piece = square.piece
    if (piece != null) {
        val image = pieceImages[piece.side to piece.kind]
        if (image != null) {
            val pad = cell * 0.08f
            val target = (cell - pad * 2f).toInt()
            drawImage(
                image = image,
                dstOffset = IntOffset((origin.x + pad).toInt(), (origin.y + pad).toInt()),
                dstSize = IntSize(target, target),
            )
        }
        if (piece.hasBall) {
            drawBall(origin + Offset(cell * 0.62f, cell * 0.14f), cell * 0.12f, textMeasurer)
        }
    } else if (square.looseBall) {
        drawBall(origin + Offset(cell * 0.5f, cell * 0.5f), cell * 0.18f, textMeasurer)
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawChessPiece(
    piece: Piece,
    origin: Offset,
    cell: Float,
) {
    val fill = if (piece.side == Side.WHITE) Color(0xFFFFF7E4) else Color(0xFF25302E)
    val outline = if (piece.side == Side.WHITE) Color(0xFF8C3B32) else Color(0xFFBEE8C8)
    val shadow = Color(0x55000000)
    val x = origin.x
    val y = origin.y
    val cx = x + cell * 0.5f
    val stroke = cell * 0.035f
    val baseTop = y + cell * 0.68f
    val baseSize = Size(cell * 0.44f, cell * 0.13f)

    drawOval(shadow, topLeft = Offset(cx - cell * 0.23f, baseTop + cell * 0.025f), size = baseSize)
    drawRoundRect(
        color = fill,
        topLeft = Offset(cx - cell * 0.23f, baseTop),
        size = baseSize,
        cornerRadius = CornerRadius(cell * 0.05f, cell * 0.05f),
    )
    drawRoundRect(
        color = outline,
        topLeft = Offset(cx - cell * 0.23f, baseTop),
        size = baseSize,
        cornerRadius = CornerRadius(cell * 0.05f, cell * 0.05f),
        style = Stroke(width = stroke),
    )

    when (piece.kind) {
        PieceKind.ROOK -> drawRookIcon(x, y, cell, fill, outline, stroke)
        PieceKind.KNIGHT -> drawKnightIcon(x, y, cell, fill, outline, stroke)
        PieceKind.BISHOP -> drawBishopIcon(x, y, cell, fill, outline, stroke)
        PieceKind.KING -> drawKingIcon(x, y, cell, fill, outline, stroke)
        PieceKind.QUEEN -> drawQueenIcon(x, y, cell, fill, outline, stroke)
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawRookIcon(
    x: Float,
    y: Float,
    cell: Float,
    fill: Color,
    outline: Color,
    stroke: Float,
) {
    val cx = x + cell * 0.5f
    drawRoundRect(
        fill,
        topLeft = Offset(cx - cell * 0.16f, y + cell * 0.32f),
        size = Size(cell * 0.32f, cell * 0.35f),
        cornerRadius = CornerRadius(cell * 0.035f, cell * 0.035f),
    )
    drawRoundRect(
        outline,
        topLeft = Offset(cx - cell * 0.16f, y + cell * 0.32f),
        size = Size(cell * 0.32f, cell * 0.35f),
        cornerRadius = CornerRadius(cell * 0.035f, cell * 0.035f),
        style = Stroke(width = stroke),
    )
    for (i in -1..1) {
        drawRect(
            fill,
            topLeft = Offset(cx + i * cell * 0.105f - cell * 0.032f, y + cell * 0.24f),
            size = Size(cell * 0.064f, cell * 0.13f),
        )
    }
    drawLine(outline, Offset(cx - cell * 0.19f, y + cell * 0.37f), Offset(cx + cell * 0.19f, y + cell * 0.37f), stroke)
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawBishopIcon(
    x: Float,
    y: Float,
    cell: Float,
    fill: Color,
    outline: Color,
    stroke: Float,
) {
    val cx = x + cell * 0.5f
    drawOval(fill, topLeft = Offset(cx - cell * 0.17f, y + cell * 0.24f), size = Size(cell * 0.34f, cell * 0.44f))
    drawOval(outline, topLeft = Offset(cx - cell * 0.17f, y + cell * 0.24f), size = Size(cell * 0.34f, cell * 0.44f), style = Stroke(width = stroke))
    drawCircle(fill, radius = cell * 0.06f, center = Offset(cx, y + cell * 0.21f))
    drawCircle(outline, radius = cell * 0.06f, center = Offset(cx, y + cell * 0.21f), style = Stroke(width = stroke))
    drawLine(
        outline,
        Offset(cx + cell * 0.055f, y + cell * 0.34f),
        Offset(cx - cell * 0.085f, y + cell * 0.51f),
        strokeWidth = stroke * 1.15f,
        cap = StrokeCap.Round,
    )
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawKingIcon(
    x: Float,
    y: Float,
    cell: Float,
    fill: Color,
    outline: Color,
    stroke: Float,
) {
    val cx = x + cell * 0.5f
    drawLine(outline, Offset(cx, y + cell * 0.18f), Offset(cx, y + cell * 0.34f), strokeWidth = stroke * 1.15f, cap = StrokeCap.Round)
    drawLine(outline, Offset(cx - cell * 0.07f, y + cell * 0.25f), Offset(cx + cell * 0.07f, y + cell * 0.25f), strokeWidth = stroke * 1.15f, cap = StrokeCap.Round)
    drawOval(fill, topLeft = Offset(cx - cell * 0.17f, y + cell * 0.32f), size = Size(cell * 0.34f, cell * 0.34f))
    drawOval(outline, topLeft = Offset(cx - cell * 0.17f, y + cell * 0.32f), size = Size(cell * 0.34f, cell * 0.34f), style = Stroke(width = stroke))
    drawRoundRect(fill, Offset(cx - cell * 0.1f, y + cell * 0.52f), Size(cell * 0.2f, cell * 0.18f), CornerRadius(cell * 0.04f, cell * 0.04f))
    drawRoundRect(outline, Offset(cx - cell * 0.1f, y + cell * 0.52f), Size(cell * 0.2f, cell * 0.18f), CornerRadius(cell * 0.04f, cell * 0.04f), style = Stroke(width = stroke))
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawQueenIcon(
    x: Float,
    y: Float,
    cell: Float,
    fill: Color,
    outline: Color,
    stroke: Float,
) {
    val cx = x + cell * 0.5f
    val crown = Path().apply {
        moveTo(cx - cell * 0.19f, y + cell * 0.48f)
        lineTo(cx - cell * 0.15f, y + cell * 0.28f)
        lineTo(cx - cell * 0.05f, y + cell * 0.43f)
        lineTo(cx, y + cell * 0.24f)
        lineTo(cx + cell * 0.05f, y + cell * 0.43f)
        lineTo(cx + cell * 0.15f, y + cell * 0.28f)
        lineTo(cx + cell * 0.19f, y + cell * 0.48f)
        close()
    }
    drawPath(crown, fill)
    drawPath(crown, outline, style = Stroke(width = stroke))
    for (dx in listOf(-0.15f, 0f, 0.15f)) {
        drawCircle(fill, radius = cell * 0.045f, center = Offset(cx + cell * dx, y + cell * 0.24f))
        drawCircle(outline, radius = cell * 0.045f, center = Offset(cx + cell * dx, y + cell * 0.24f), style = Stroke(width = stroke * 0.75f))
    }
    drawOval(fill, Offset(cx - cell * 0.16f, y + cell * 0.45f), Size(cell * 0.32f, cell * 0.24f))
    drawOval(outline, Offset(cx - cell * 0.16f, y + cell * 0.45f), Size(cell * 0.32f, cell * 0.24f), style = Stroke(width = stroke))
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawKnightIcon(
    x: Float,
    y: Float,
    cell: Float,
    fill: Color,
    outline: Color,
    stroke: Float,
) {
    val cx = x + cell * 0.5f
    val body = Path().apply {
        moveTo(cx - cell * 0.11f, y + cell * 0.68f)
        cubicTo(cx - cell * 0.13f, y + cell * 0.54f, cx - cell * 0.03f, y + cell * 0.47f, cx - cell * 0.01f, y + cell * 0.36f)
        cubicTo(cx + cell * 0.03f, y + cell * 0.22f, cx - cell * 0.13f, y + cell * 0.25f, cx - cell * 0.08f, y + cell * 0.18f)
        cubicTo(cx + cell * 0.12f, y + cell * 0.21f, cx + cell * 0.21f, y + cell * 0.32f, cx + cell * 0.15f, y + cell * 0.45f)
        cubicTo(cx + cell * 0.12f, y + cell * 0.52f, cx + cell * 0.06f, y + cell * 0.57f, cx + cell * 0.05f, y + cell * 0.68f)
        close()
    }
    drawPath(body, fill)
    drawPath(body, outline, style = Stroke(width = stroke))
    drawCircle(outline, radius = cell * 0.012f, center = Offset(cx + cell * 0.045f, y + cell * 0.33f))
    drawLine(outline, Offset(cx - cell * 0.015f, y + cell * 0.43f), Offset(cx + cell * 0.11f, y + cell * 0.43f), strokeWidth = stroke * 0.8f, cap = StrokeCap.Round)
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawBall(
    center: Offset,
    radius: Float,
    textMeasurer: androidx.compose.ui.text.TextMeasurer,
) {
    drawCircle(Color(0xFFF7EFE0), radius = radius, center = center)
    drawCircle(Color(0xFF2469B4), radius = radius, center = center, style = Stroke(width = radius * 0.16f))
    val layout = textMeasurer.measure(
        text = "o",
        style = TextStyle(color = Color(0xFF1E4A86), fontSize = (radius * 1.0f).sp, fontWeight = FontWeight.Bold),
    )
    drawText(
        textLayoutResult = layout,
        topLeft = Offset(center.x - layout.size.width / 2f, center.y - layout.size.height / 2f),
    )
}

private fun Piece.symbol(): String =
    when (side to kind) {
        Side.WHITE to PieceKind.ROOK -> "R"
        Side.WHITE to PieceKind.KNIGHT -> "N"
        Side.WHITE to PieceKind.BISHOP -> "B"
        Side.WHITE to PieceKind.KING -> "K"
        Side.WHITE to PieceKind.QUEEN -> "Q"
        Side.BLACK to PieceKind.ROOK -> "R"
        Side.BLACK to PieceKind.KNIGHT -> "N"
        Side.BLACK to PieceKind.BISHOP -> "B"
        Side.BLACK to PieceKind.KING -> "K"
        Side.BLACK to PieceKind.QUEEN -> "Q"
        else -> "?"
    }
