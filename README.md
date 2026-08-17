# THE (K-M) AI CODE — PC (Desktop) Package

This is the Windows-only half of the project — everything needed to build
the standalone desktop app, with nothing Android-related included.

## Build it

Double-click `setup-desktop.bat` (Command Prompt) or run
`powershell -ExecutionPolicy Bypass -File setup-desktop.ps1` (PowerShell).
Either installs Node.js if you don't have it, then builds the app.

Output: `desktop\release\K-M AI Code Setup 6.0.0.exe` — an installer (not a
portable single file), which is what's needed for auto-update to work. See
`RELEASING.md` if you want to skip auto-update and go back to a portable
exe instead.

## What's in here

- `app/` — the shared wizard core (all 7 studios + Reference Library).
  This is the same code the mobile package uses; edit it here if you want
  changes to show up in both, then copy it into the mobile package too.
- `desktop/` — the Electron wrapper and auto-update wiring.
- `MASTER_SPEC.md` — the full rules/protocol reference.
- `UPDATE_LOG.md` — what changed in each version.
- `RELEASING.md` — how to publish a new version so installed copies
  auto-update (needs a one-time GitHub setup on your end).

The mobile app is a separate download — this package doesn't include it.
