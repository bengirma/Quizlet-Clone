// ===== State Management =====
const AppState = {
    studyContent: '',
    questions: [],
    currentQuestionIndex: 0,
    selectedAnswer: null,
    totalAnswered: 0,
    correctAnswers: 0,
    gradeLevel: '9',
    courseLevel: 'standard',
    apiKey: ''
};

// ===== Storage Management =====
const Storage = {
    save() {
        localStorage.setItem('quizAppState', JSON.stringify({
            totalAnswered: AppState.totalAnswered,
            correctAnswers: AppState.correctAnswers,
            apiKey: AppState.apiKey
        }));
    },
    
    load() {
        const saved = localStorage.getItem('quizAppState');
        if (saved) {
            const data = JSON.parse(saved);
            AppState.totalAnswered = data.totalAnswered || 0;
            AppState.correctAnswers = data.correctAnswers || 0;
            AppState.apiKey = data.apiKey || '';
        }
    }
};

// ===== Grade Management =====
const GradeTracker = {
    updateDisplay() {
        const gradeDisplay = document.getElementById('gradeDisplay');
        const statsDisplay = document.getElementById('statsDisplay');
        
        if (AppState.totalAnswered === 0) {
            gradeDisplay.textContent = '--%';
            statsDisplay.textContent = '(0/0)';
        } else {
            const percentage = Math.round((AppState.correctAnswers / AppState.totalAnswered) * 100);
            gradeDisplay.textContent = `${percentage}%`;
            statsDisplay.textContent = `(${AppState.correctAnswers}/${AppState.totalAnswered})`;
        }
        
        Storage.save();
    },
    
    recordAnswer(isCorrect) {
        AppState.totalAnswered++;
        if (isCorrect) {
            AppState.correctAnswers++;
        }
        this.updateDisplay();
    },
    
    reset() {
        AppState.totalAnswered = 0;
        AppState.correctAnswers = 0;
        this.updateDisplay();
    }
};

// ===== AI Question Generation =====
const QuestionGenerator = {
    async generateQuestions(content, numQuestions, gradeLevel, courseLevel) {
        const apiKey = AppState.apiKey || this.getMockApiKey();
        
        // If no API key is provided, use mock questions for demo
        if (!apiKey || apiKey === 'DEMO_MODE') {
            return this.generateMockQuestions(content, numQuestions);
        }
        
        try {
            const difficultyMap = {
                'kindergarten': 'kindergarten level',
                '1': '1st grade level',
                '2': '2nd grade level',
                '3': '3rd grade level',
                '4': '4th grade level',
                '5': '5th grade level',
                '6': '6th grade level',
                '7': '7th grade level',
                '8': '8th grade level',
                '9': '9th grade level',
                '10': '10th grade level',
                '11': '11th grade level',
                '12': '12th grade level',
                'college': 'college level'
            };
            
            const courseLevelMap = {
                'standard': 'standard course',
                'honors': 'honors course',
                'ap': 'Advanced Placement (AP) course'
            };
            
            const prompt = `Based on the following study content, generate exactly ${numQuestions} multiple-choice questions appropriate for a ${difficultyMap[gradeLevel]} ${courseLevelMap[courseLevel]}.

Study Content:
${content}

CRITICAL REQUIREMENTS:
1. Create ${numQuestions} questions that test understanding of the content above
2. ALL questions and answers MUST be based ONLY on facts from the study content provided
3. The correct answer MUST be verifiable from the study content - DO NOT create questions where the answer is ambiguous or requires outside knowledge
4. Each question should have 4 answer options
5. Only ONE answer should be definitively correct based on the study content
6. The three incorrect options should be plausible but clearly wrong based on the content
7. Double-check that the "correctAnswer" index (0-3) actually points to the correct option in the "options" array
8. Adjust the complexity and terminology to match ${difficultyMap[gradeLevel]} and ${courseLevelMap[courseLevel]} level
9. In the explanation, cite specific information from the study content that proves the answer is correct

Format your response as a JSON array of objects with this structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Explanation citing the study content"
  }
]

Return ONLY the JSON array, no additional text.`;

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an educational assistant that creates accurate quiz questions. You must base all questions and answers strictly on the provided study content. Always respond with valid JSON only. Verify that the correctAnswer index matches the actual correct option.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.3,
                    max_tokens: 2000
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            const content_text = data.choices[0].message.content.trim();
            
            // Remove markdown code blocks if present
            const jsonMatch = content_text.match(/```json\s*([\s\S]*?)\s*```/) || 
                            content_text.match(/```\s*([\s\S]*?)\s*```/);
            const jsonText = jsonMatch ? jsonMatch[1] : content_text;
            
            const questions = JSON.parse(jsonText);
            return questions;
            
        } catch (error) {
            console.error('Error generating questions:', error);
            alert(`Failed to generate questions: ${error.message}\n\nFalling back to demo mode.`);
            return this.generateMockQuestions(content, numQuestions);
        }
    },
    
    generateMockQuestions(content, numQuestions) {
        // Generate mock questions based on content for demo purposes
        const questions = [];
        const contentWords = content.split(/\s+/).filter(w => w.length > 3);
        
        for (let i = 0; i < Math.min(numQuestions, 5); i++) {
            const word = contentWords[Math.min(i * 3, contentWords.length - 1)] || 'concept';
            questions.push({
                question: `What is the significance of "${word}" in the study material?`,
                options: [
                    `It is a key concept that needs further study`,
                    `It is mentioned but not important`,
                    `It is not relevant to the topic`,
                    `It is an advanced topic`
                ],
                correctAnswer: 0,
                explanation: `This question is generated in demo mode. Add your OpenAI API key to get AI-generated questions based on your content.`
            });
        }
        
        return questions;
    },
    
    getMockApiKey() {
        return 'DEMO_MODE';
    }
};

// ===== Quiz UI Management =====
const QuizUI = {
    showSection(sectionId) {
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');
    },
    
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.add('show');
        } else {
            overlay.classList.remove('show');
        }
    },
    
    displayQuestion() {
        const question = AppState.questions[AppState.currentQuestionIndex];
        if (!question) return;
        
        document.getElementById('questionNumber').textContent = 
            `Question ${AppState.currentQuestionIndex + 1} of ${AppState.questions.length}`;
        document.getElementById('questionText').textContent = question.question;
        
        const optionsContainer = document.getElementById('answerOptions');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'answer-option';
            optionDiv.textContent = option;
            optionDiv.dataset.index = index;
            optionDiv.addEventListener('click', () => this.selectAnswer(index));
            optionsContainer.appendChild(optionDiv);
        });
        
        document.getElementById('feedback').classList.remove('show', 'correct', 'incorrect');
        document.getElementById('submitAnswer').style.display = 'block';
        document.getElementById('nextQuestion').style.display = 'none';
        AppState.selectedAnswer = null;
    },
    
    selectAnswer(index) {
        // Remove previous selection
        document.querySelectorAll('.answer-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        
        // Mark new selection
        const selected = document.querySelector(`[data-index="${index}"]`);
        selected.classList.add('selected');
        AppState.selectedAnswer = index;
    },
    
    submitAnswer() {
        if (AppState.selectedAnswer === null) {
            alert('Please select an answer first!');
            return;
        }
        
        const question = AppState.questions[AppState.currentQuestionIndex];
        const isCorrect = AppState.selectedAnswer === question.correctAnswer;
        
        // Update grade
        GradeTracker.recordAnswer(isCorrect);
        
        // Show feedback
        const feedback = document.getElementById('feedback');
        feedback.classList.add('show', isCorrect ? 'correct' : 'incorrect');
        feedback.innerHTML = isCorrect 
            ? `✓ Correct! ${question.explanation}`
            : `✗ Incorrect. The correct answer is: ${question.options[question.correctAnswer]}. ${question.explanation}`;
        
        // Highlight correct and incorrect answers
        document.querySelectorAll('.answer-option').forEach((opt, idx) => {
            opt.classList.add('disabled');
            if (idx === question.correctAnswer) {
                opt.classList.add('correct');
            } else if (idx === AppState.selectedAnswer) {
                opt.classList.add('incorrect');
            }
        });
        
        // Toggle buttons
        document.getElementById('submitAnswer').style.display = 'none';
        document.getElementById('nextQuestion').style.display = 'block';
    },
    
    nextQuestion() {
        AppState.currentQuestionIndex++;
        
        if (AppState.currentQuestionIndex < AppState.questions.length) {
            this.displayQuestion();
        } else {
            // Quiz completed
            const percentage = Math.round((AppState.correctAnswers / AppState.totalAnswered) * 100);
            alert(`Quiz completed! Your current grade: ${percentage}%\n\nClick "Generate More Questions" to continue studying.`);
        }
    }
};

// ===== Event Handlers =====
const EventHandlers = {
    init() {
        // Load saved data
        Storage.load();
        GradeTracker.updateDisplay();
        
        // Load API key if saved
        if (AppState.apiKey) {
            document.getElementById('apiKey').value = AppState.apiKey;
        }
        
        // Generate Quiz button
        document.getElementById('generateBtn').addEventListener('click', async () => {
            const content = document.getElementById('contentInput').value.trim();
            const numQuestions = parseInt(document.getElementById('numQuestions').value);
            const gradeLevel = document.getElementById('gradeLevel').value;
            const courseLevel = document.getElementById('courseLevel').value;
            const apiKey = document.getElementById('apiKey').value.trim();
            
            if (!content) {
                alert('Please enter some study content first!');
                return;
            }
            
            if (numQuestions < 1 || numQuestions > 20) {
                alert('Please enter a number between 1 and 20 for questions.');
                return;
            }
            
            // Save settings
            AppState.studyContent = content;
            AppState.gradeLevel = gradeLevel;
            AppState.courseLevel = courseLevel;
            AppState.apiKey = apiKey;
            Storage.save();
            
            // Generate questions
            QuizUI.showLoading(true);
            try {
                const questions = await QuestionGenerator.generateQuestions(
                    content, numQuestions, gradeLevel, courseLevel
                );
                AppState.questions = questions;
                AppState.currentQuestionIndex = 0;
                
                QuizUI.showLoading(false);
                QuizUI.showSection('quizSection');
                QuizUI.displayQuestion();
            } catch (error) {
                QuizUI.showLoading(false);
                alert('Failed to generate questions. Please try again.');
                console.error(error);
            }
        });
        
        // Submit Answer button
        document.getElementById('submitAnswer').addEventListener('click', () => {
            QuizUI.submitAnswer();
        });
        
        // Next Question button
        document.getElementById('nextQuestion').addEventListener('click', () => {
            QuizUI.nextQuestion();
        });
        
        // Back to Input button
        document.getElementById('backToInputBtn').addEventListener('click', () => {
            QuizUI.showSection('inputSection');
        });
        
        // Generate More Questions button
        document.getElementById('generateMoreBtn').addEventListener('click', async () => {
            const numQuestions = parseInt(document.getElementById('numQuestions').value);
            
            QuizUI.showLoading(true);
            try {
                const newQuestions = await QuestionGenerator.generateQuestions(
                    AppState.studyContent, numQuestions, 
                    AppState.gradeLevel, AppState.courseLevel
                );
                AppState.questions = [...AppState.questions, ...newQuestions];
                AppState.currentQuestionIndex = AppState.questions.findIndex((_, idx) => 
                    idx >= AppState.currentQuestionIndex
                );
                
                QuizUI.showLoading(false);
                QuizUI.displayQuestion();
            } catch (error) {
                QuizUI.showLoading(false);
                alert('Failed to generate more questions. Please try again.');
                console.error(error);
            }
        });
        
        // API Key save
        document.getElementById('apiKey').addEventListener('blur', (e) => {
            AppState.apiKey = e.target.value.trim();
            Storage.save();
        });
    }
};

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    EventHandlers.init();
});
