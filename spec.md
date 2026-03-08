# Shared Whiteboard

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A shared whiteboard app where one friend can write/draw messages on a board and another friend can view it live on their phone.
- A "Board" page where users can write text messages or draw on a canvas.
- A "Viewer" page (or the same page) that shows the latest board content in real-time (polling).
- Messages/drawings are stored on the backend and fetched by viewers.
- Two modes: Writer mode (post messages to the board) and Viewer mode (see what's on the board).
- Simple text-based board: users can type and post messages that appear on the shared board.
- All messages are visible to anyone who opens the app.
- Clear board functionality for the writer.

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Store a list of board messages (text) with timestamps. Expose APIs to post a message, get all messages, and clear the board.
2. Frontend: Single-page app with two tabs -- "Write" (input + post button) and "View" (live display of all messages, auto-refreshes every 3 seconds).
3. The view tab is optimized for mobile reading (large text, clean layout).
4. Both tabs are accessible from the same URL so friends can share the link.
