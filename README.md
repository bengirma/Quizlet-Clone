# AI Quiz Study App 🎓

An intelligent study application that generates custom quiz questions from your study materials using AI. Perfect for students who want to test their knowledge with adaptive difficulty levels.

## Features

- **AI-Powered Question Generation**: Uses OpenAI's GPT model to create relevant quiz questions from your study content
- **Adjustable Difficulty Levels**: 
  - Grade levels: Elementary, Middle School, High School, College
  - Course levels: Standard, Honors, AP (Advanced Placement)
- **Rolling Grade Tracking**: Persistent grade tracking that saves your progress across sessions
- **Unlimited Questions**: Generate as many questions as you want to keep studying
- **Interactive Quiz Interface**: Clean, modern UI with instant feedback
- **Local Storage**: Your API key and grade history are stored locally in your browser
- **Demo Mode**: Try the app without an API key using mock questions

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- Python 3 (for running local server) OR any static file server
- OpenAI API key (optional - app works in demo mode without one)

### Installation

1. Clone or download this repository:
```bash
git clone <repository-url>
cd quizlet-clone
```

2. Start a local web server:
```bash
# Using Python 3
python3 -m http.server 8000

# Or using npm's http-server (if installed)
npm install -g http-server
http-server -p 8000
```

3. Open your browser and navigate to:
```
http://localhost:8000
```

### Getting an OpenAI API Key (Optional)

To use AI-generated questions:

1. Go to [OpenAI's website](https://platform.openai.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and paste it into the app's API key field

**Note**: Your API key is stored only in your browser's localStorage and is never sent anywhere except OpenAI's API.

## Usage

### Basic Workflow

1. **Add Study Content**
   - Paste your study material (notes, definitions, concepts) into the text area
   - This can be from textbooks, class notes, or any study material

2. **Configure Settings**
   - Select your grade level (Elementary to College)
   - Choose course level (Standard, Honors, or AP)
   - Set how many questions you want to generate (1-20)
   - Optionally enter your OpenAI API key for AI-generated questions

3. **Generate Quiz**
   - Click "Generate Quiz" to create questions
   - Wait for AI to process your content
   - Questions will be tailored to your difficulty settings

4. **Take the Quiz**
   - Read each question carefully
   - Select your answer from the multiple choice options
   - Click "Submit Answer" to check if you're correct
   - Review the explanation
   - Click "Next Question" to continue

5. **Track Your Progress**
   - Your rolling grade is displayed at the top
   - Shows percentage and correct/total ratio
   - Progress is saved automatically

6. **Generate More Questions**
   - Click "Generate More Questions" to add additional questions to your quiz
   - Keep studying with unlimited questions from the same content

## Technical Details

### Architecture

- **Frontend Only**: Pure HTML, CSS, and JavaScript - no backend required
- **State Management**: Custom state management with localStorage persistence
- **API Integration**: Direct integration with OpenAI API using fetch
- **Responsive Design**: Works on desktop, tablet, and mobile devices

### File Structure

```
quizlet-clone/
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── app.js             # Core application logic
├── package.json       # Project metadata
├── .gitignore         # Git ignore rules
└── README.md          # Documentation
```

### Key Components

- **AppState**: Manages application state
- **Storage**: Handles localStorage operations
- **GradeTracker**: Tracks and displays rolling grades
- **QuestionGenerator**: Interfaces with OpenAI API or generates mock questions
- **QuizUI**: Manages user interface and quiz display
- **EventHandlers**: Handles all user interactions

## Features in Detail

### Rolling Grade System

Your grade is calculated as a percentage of correct answers across all questions you've answered in all sessions. The grade persists even if you close the browser and come back later.

Formula: `(Total Correct Answers / Total Answered Questions) × 100`

### Difficulty Levels

The AI adjusts question complexity based on:

- **Grade Level**: Determines vocabulary and concept complexity
  - Elementary: Basic concepts, simple language
  - Middle School: Intermediate concepts
  - High School: Advanced concepts, subject-specific terminology
  - College: Expert-level analysis and critical thinking

- **Course Level**: Adjusts depth and rigor
  - Standard: Core concepts and fundamental understanding
  - Honors: More challenging applications and connections
  - AP: College-level depth, analysis, and synthesis

### Demo Mode

If you don't have an OpenAI API key, the app works in demo mode:
- Generates basic questions based on your content
- Great for trying out the interface
- Limited question variety and quality
- Add an API key anytime to unlock full AI capabilities

## Privacy & Security

- **API Key**: Stored only in browser localStorage, never transmitted except to OpenAI
- **Study Content**: Not stored permanently, only exists during your session
- **Grade Data**: Stored locally in your browser only
- **No Server**: All processing happens in your browser or at OpenAI

## Browser Compatibility

Tested and working on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

### Questions aren't generating
- Check if your API key is correct
- Ensure you have internet connectivity
- Try demo mode to verify the app is working
- Check browser console for error messages

### Grade not saving
- Make sure your browser allows localStorage
- Check if you're in private/incognito mode (storage may not persist)
- Try refreshing the page to see if grade loads

### API errors
- Verify your OpenAI API key is valid
- Check if you have API credits available
- Ensure your API key has proper permissions

## Future Enhancements

Potential features for future versions:
- Multiple question types (true/false, fill-in-blank, essay)
- Study sets and organization
- Spaced repetition algorithm
- Progress analytics and charts
- Export quiz results
- Collaborative study sessions
- Offline mode with cached questions

## Contributing

Feel free to fork this project and submit pull requests for any improvements!

## License

MIT License - feel free to use this project for personal or educational purposes.

## Credits

Built with:
- Vanilla JavaScript (ES6+)
- OpenAI GPT-4 API
- Modern CSS (Grid, Flexbox, CSS Variables)
- HTML5

---

**Happy Studying!** 📚✨
