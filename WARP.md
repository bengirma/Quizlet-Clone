# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview
AI-powered study application that generates quiz questions from study materials using OpenAI's API. Built as a frontend-only application using vanilla JavaScript, HTML, and CSS with no backend dependencies.

## Development Commands

### Running the Application
```bash
npm start
# or
npm run dev
# Both commands start a Python HTTP server on port 8000
```

Access the app at `http://localhost:8000`

### Alternative Server Methods
```bash
# Using Python directly
python3 -m http.server 8000

# Using npx (if http-server is preferred)
npx http-server -p 8000
```

## Architecture

### State Management Pattern
The application uses a centralized state management pattern with the `AppState` object (app.js:2-12). All application state flows through this single source of truth, including:
- Study content and quiz questions
- Current question index and user selections
- Grade tracking (total answered, correct answers)
- User settings (grade level, course level, API key)

State persistence is handled by the `Storage` module (app.js:15-33), which syncs specific state properties to `localStorage` for cross-session persistence.

### Core Module Architecture
The codebase is organized into six functional modules that interact with the centralized `AppState`:

**Storage** (app.js:15-33)
- Handles localStorage operations for persistent data
- Saves/loads: grade statistics, API key
- Does NOT persist: study content, generated questions

**GradeTracker** (app.js:36-66)
- Manages rolling grade calculation across all sessions
- Updates UI grade display
- Records answer correctness and triggers storage

**QuestionGenerator** (app.js:69-185)
- Primary integration point with OpenAI API
- Constructs difficulty-adjusted prompts based on grade/course level
- Falls back to mock questions when no API key provided
- Handles JSON parsing and error recovery from API responses

**QuizUI** (app.js:188-288)
- Manages all UI rendering and section visibility
- Displays questions, handles answer selection visual feedback
- Controls loading states during async operations

**EventHandlers** (app.js:291-391)
- Initializes all event listeners on DOMContentLoaded
- Coordinates between modules (e.g., triggering QuestionGenerator, updating GradeTracker)
- Entry point: `EventHandlers.init()` called at app.js:395

### Data Flow
1. User inputs study content → `AppState.studyContent`
2. User clicks "Generate Quiz" → `EventHandlers` validates and calls `QuestionGenerator`
3. `QuestionGenerator` makes OpenAI API request with difficulty parameters
4. Generated questions populate `AppState.questions`
5. `QuizUI` renders current question from `AppState.currentQuestionIndex`
6. User submits answer → `GradeTracker.recordAnswer()` → `Storage.save()`

### OpenAI Integration
- API endpoint: `https://api.openai.com/v1/chat/completions`
- Model: `gpt-4o-mini` (app.js:121)
- API key stored in localStorage only, never transmitted except to OpenAI
- Prompt engineering adjusts for difficulty (app.js:79-112):
  - Grade levels: elementary, middle, high, college
  - Course levels: standard, honors, AP
- Response parsing handles markdown code blocks (app.js:145-147)

### UI State Management
Three main sections controlled by `QuizUI.showSection()`:
- `inputSection`: Content input and settings configuration
- `quizSection`: Active quiz display
- `loadingOverlay`: Shown during async question generation

## File Structure
- `index.html`: Static HTML structure with semantic sections
- `styles.css`: All styling including responsive design
- `app.js`: Complete application logic (6 modules, ~400 lines)
- `package.json`: Metadata and server start scripts only

## Key Implementation Details

### Grade Calculation
Rolling grade = `(correctAnswers / totalAnswered) × 100`
- Persists across sessions via localStorage
- Reset functionality available via `GradeTracker.reset()`

### Demo Mode
When no API key is provided or API fails:
- Falls back to `generateMockQuestions()` (app.js:159-180)
- Creates basic questions from content keywords
- Allows testing UI without OpenAI account

### Answer Validation Flow
1. User selects answer → visual "selected" state
2. Submit → check correctness against `question.correctAnswer` index
3. UI updates: disable all options, highlight correct (green) and incorrect (red)
4. Grade recorded → next question button appears

## Testing
No automated test framework is currently configured. To verify functionality:
1. Start server and open browser
2. Test with demo mode (no API key)
3. Test with valid OpenAI API key
4. Verify grade persistence by closing/reopening browser
5. Check browser console for error logs

## Browser Storage
Application uses `localStorage` with key `quizAppState`:
- Stored: `totalAnswered`, `correctAnswers`, `apiKey`
- NOT stored: study content, generated questions (session-only)
- Access: Chrome DevTools → Application → Local Storage

## API Key Security
- API keys are stored in browser localStorage
- Never transmitted except directly to OpenAI API
- Not included in version control (user-entered at runtime)
- Visible in Application → Local Storage in browser DevTools

## Common Modification Patterns

### Adding New Question Types
Modify `QuestionGenerator.generateQuestions()` prompt (app.js:92-112) to request different formats. Update `QuizUI.displayQuestion()` (app.js:205-229) to render new format.

### Changing OpenAI Model
Update model name at app.js:121 (currently `gpt-4o-mini`).

### Adding New Difficulty Levels
Add to `difficultyMap` (app.js:79-84) and `courseLevelMap` (app.js:86-90), then add corresponding `<option>` elements in index.html.

### Modifying Storage Persistence
Edit `Storage.save()` and `Storage.load()` methods (app.js:16-32) to include additional AppState properties.
