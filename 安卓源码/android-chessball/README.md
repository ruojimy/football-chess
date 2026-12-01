# Android Chessball

This is a new Android implementation of the CHESSBALL / football-chess game.

The source of truth for game rules remains:

`C:\Users\xiech\source\repos\CHESSBALL\README_MUST_READ.md`

The project is split into three layers:

- `:core`: pure Kotlin rules, board state, actions, replay model, and future AI interfaces.
- `:app`: Android UI built with Kotlin and Jetpack Compose Canvas.
- AI/replay: scaffolded around the core action model so the existing `ai_CHESSBALL.cpp` ideas can be ported without depending on EasyX.

Current milestone:

- Local two-player game skeleton.
- AI seat modes: local two-player, human first, AI first, and AI-vs-AI.
- Android AI handles its assigned side's layout, black-side ball placement, legal king catch, movement, carry moves, and kicks/passes through the shared rules core.
- Replay mode: save the current game as JSON, load saved replays from app storage, and step through positions on the board.
- Independent rule core for movement, kicks/passes, king catch, long-piece path pickup, queen parity, and end-turn ball release warnings.
- Core unit tests that can run without Android SDK.

Build notes:

- Run core tests with `.\gradlew.bat :core:test`.
- Android Studio will include `:app` once `ANDROID_HOME`, `ANDROID_SDK_ROOT`, or `local.properties` with `sdk.dir=` is present.
- Build the Android app with `.\gradlew.bat :app:assembleDebug` after the Android SDK is configured.
