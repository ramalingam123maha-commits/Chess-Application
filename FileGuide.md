# File Guide

This guide lists each file in the repository and says what it does.

## Root

| File | Purpose |
|---|---|
| `ChessGame.sln` | Visual Studio solution that ties the three projects together. |
| `Readme.md` | Project overview. |
| `Plan.md` | Development plan. |
| `Worklog.md` | Log of work done so far. |
| `AgentRules.md` | Rules that AI agents follow when they work in this repository. |
| `FileGuide.md` | This file. |
| `.gitignore` | Files that Git ignores. |
| `Docs/DesignDocument.md` | Design of the game. |

## File structure

```
chess-application/
├── ChessGame.sln
├── Readme.md
├── Plan.md
├── Worklog.md
├── AgentRules.md
├── FileGuide.md
├── Docs/
│   └── DesignDocument.md
├── src/
│   ├── Chess.Core/
│   │   ├── Chess.Core.csproj
│   │   ├── Board/
│   │   │   └── Board.cs
│   │   ├── Enums/
│   │   │   ├── GameStatus.cs
│   │   │   ├── PieceColor.cs
│   │   │   └── PieceType.cs
│   │   ├── Game/
│   │   │   ├── ChessGame.cs
│   │   │   └── MoveResult.cs
│   │   ├── Models/
│   │   │   ├── CastlingRights.cs
│   │   │   ├── Move.cs
│   │   │   ├── Piece.cs
│   │   │   └── Position.cs
│   │   ├── Pieces/
│   │   │   ├── IMoveGenerator.cs
│   │   │   ├── KingMoveGenerator.cs
│   │   │   ├── KnightMoveGenerator.cs
│   │   │   ├── PawnMoveGenerator.cs
│   │   │   └── SlidingMoveGenerator.cs
│   │   └── Rules/
│   │       ├── AttackDetector.cs
│   │       ├── GameStatusEvaluator.cs
│   │       └── MoveValidator.cs
│   └── Chess.WinForms/
│       ├── Chess.WinForms.csproj
│       ├── Program.cs
│       ├── Controllers/
│       │   └── GameController.cs
│       ├── Controls/
│       │   └── BoardControl.cs
│       ├── Forms/
│       │   ├── MainForm.cs
│       │   ├── MainForm.Designer.cs
│       │   └── PromotionDialog.cs
│       ├── Rendering/
│       │   ├── BoardTheme.cs
│       │   └── PieceImageProvider.cs
│       └── Resources/
│           └── Pieces/
└── tests/
    └── Chess.Tests/
        ├── Chess.Tests.csproj
        ├── TestHelpers.cs
        ├── CastlingTests.cs
        ├── CheckTests.cs
        ├── CheckmateTests.cs
        ├── EnPassantTests.cs
        ├── PieceMovementTests.cs
        ├── PromotionTests.cs
        └── StalemateTests.cs
```

## src/Chess.Core

The rules engine. It has no UI code.

| File | Purpose |
|---|---|
| `Board/Board.cs` | Holds the pieces on the 8x8 grid. |
| `Enums/GameStatus.cs` | Game states, such as in progress, check, checkmate and stalemate. |
| `Enums/PieceColor.cs` | White or black. |
| `Enums/PieceType.cs` | Pawn, knight, bishop, rook, queen or king. |
| `Game/ChessGame.cs` | Main entry point. It tracks turns, applies moves and reports status. |
| `Game/MoveResult.cs` | Outcome of a move attempt. |
| `Models/CastlingRights.cs` | Tracks which castling moves are still allowed. |
| `Models/Move.cs` | A move from one square to another. |
| `Models/Piece.cs` | A piece with its type and color. |
| `Models/Position.cs` | A square on the board. |
| `Pieces/IMoveGenerator.cs` | Interface that every piece move generator implements. |
| `Pieces/KingMoveGenerator.cs` | King moves, including castling. |
| `Pieces/KnightMoveGenerator.cs` | Knight moves. |
| `Pieces/PawnMoveGenerator.cs` | Pawn moves, captures, en passant and promotion. |
| `Pieces/SlidingMoveGenerator.cs` | Moves for bishops, rooks and queens. |
| `Rules/AttackDetector.cs` | Finds which squares a side attacks. |
| `Rules/GameStatusEvaluator.cs` | Decides check, checkmate and stalemate. |
| `Rules/MoveValidator.cs` | Rejects moves that leave the mover's king in check. |

## src/Chess.WinForms

The Windows Forms front end. It depends on `Chess.Core`.

| File | Purpose |
|---|---|
| `Program.cs` | Application entry point. |
| `Controllers/GameController.cs` | Connects user input to `ChessGame`. |
| `Controls/BoardControl.cs` | Draws the board and handles clicks. |
| `Forms/MainForm.cs` | Main window logic. |
| `Forms/MainForm.Designer.cs` | Designer-generated layout for the main window. |
| `Forms/PromotionDialog.cs` | Dialog for choosing a promotion piece. |
| `Rendering/BoardTheme.cs` | Board colors. |
| `Rendering/PieceImageProvider.cs` | Loads piece images. |
| `Resources/Pieces/` | Piece image files. Currently empty. |

## snippet-manager

A separate static web app for storing code snippets. It is unrelated to the chess game.

* `index.html`: the page, the add/edit dialog and the Prism.js CDN links.
* `styles.css`: layout and look.
* `app.js`: snippet storage in `localStorage`, rendering, search, tag filter, copy button and the editor.
* `README.md`: features and how to open it.

## tests/Chess.Tests

Unit tests for `Chess.Core`.

| File | Purpose |
|---|---|
| `TestHelpers.cs` | Shared helpers for building test positions. |
| `PieceMovementTests.cs` | Basic movement for each piece. |
| `CastlingTests.cs` | Castling rules. |
| `EnPassantTests.cs` | En passant captures. |
| `PromotionTests.cs` | Pawn promotion. |
| `CheckTests.cs` | Check detection and illegal moves into check. |
| `CheckmateTests.cs` | Checkmate detection. |
| `StalemateTests.cs` | Stalemate detection. |
