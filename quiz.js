// Quiz System for Testing Vocabulary Knowledge
// Multiple question types: multiple choice, fill-in-blank, listening

class QuizManager {
    constructor(vocabularyManager, speechManager) {
        this.vocabularyManager = vocabularyManager;
        this.speechManager = speechManager;
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.loadQuizHistory();
    }

    // Load quiz history from localStorage
    loadQuizHistory() {
        const saved = localStorage.getItem('quizHistory');
        if (saved) {
            this.quizHistory = JSON.parse(saved);
        } else {
            this.quizHistory = [];
        }
    }

    // Save quiz history
    saveQuizHistory() {
        localStorage.setItem('quizHistory', JSON.stringify(this.quizHistory));
    }

    // Generate a new quiz
    generateQuiz(options = {}) {
        const {
            count = 10,
            type = 'mixed',
            topic = 'all'
        } = options;

        const words = this.vocabularyManager.getWordsByTopic(topic);
        const learnedWords = words.filter(word =>
            this.vocabularyManager.progress.learnedWords.includes(word.word)
        );

        // Use learned words, or all words if not enough learned
        const availableWords = learnedWords.length >= count ? learnedWords : words;
        const selectedWords = this.shuffleArray(availableWords).slice(0, count);

        const questions = selectedWords.map((word, index) => {
            let questionType;
            if (type === 'mixed') {
                const types = ['multiple-choice', 'fill-blank', 'listening'];
                questionType = types[Math.floor(Math.random() * types.length)];
            } else {
                questionType = type;
            }

            return this.generateQuestion(word, questionType, index + 1, words);
        });

        this.currentQuiz = {
            questions,
            options,
            startTime: new Date(),
            completed: false
        };

        this.currentQuestionIndex = 0;
        this.userAnswers = [];

        return this.currentQuiz;
    }

    // Generate a single question
    generateQuestion(word, type, number, allWords) {
        switch (type) {
            case 'multiple-choice':
                return this.generateMultipleChoice(word, number, allWords);
            case 'fill-blank':
                return this.generateFillBlank(word, number);
            case 'listening':
                return this.generateListening(word, number, allWords);
            default:
                return this.generateMultipleChoice(word, number, allWords);
        }
    }

    // Generate multiple choice question
    generateMultipleChoice(word, number, allWords) {
        const wrongAnswers = this.shuffleArray(
            allWords.filter(w => w.word !== word.word)
        ).slice(0, 3);

        const options = this.shuffleArray([
            { text: word.meaning, correct: true },
            { text: wrongAnswers[0].meaning, correct: false },
            { text: wrongAnswers[1].meaning, correct: false },
            { text: wrongAnswers[2].meaning, correct: false }
        ]);

        return {
            type: 'multiple-choice',
            number,
            question: `Nghĩa của từ "${word.word}" là gì?`,
            word: word.word,
            phonetic: word.phonetic,
            options,
            correctAnswer: word.meaning,
            explanation: `${word.word} nghĩa là "${word.meaning}". Ví dụ: ${word.example}`
        };
    }

    // Generate fill in the blank question
    generateFillBlank(word, number) {
        const sentence = word.example;
        const blank = sentence.replace(new RegExp(word.word, 'gi'), '_____');

        return {
            type: 'fill-blank',
            number,
            question: 'Điền từ vào chỗ trống:',
            sentence: blank,
            word: word.word,
            phonetic: word.phonetic,
            correctAnswer: word.word.toLowerCase(),
            explanation: `Đáp án đúng là "${word.word}". ${word.exampleTranslation}`
        };
    }

    // Generate listening question
    generateListening(word, number, allWords) {
        const wrongAnswers = this.shuffleArray(
            allWords.filter(w => w.word !== word.word)
        ).slice(0, 3);

        const options = this.shuffleArray([
            { text: word.word, correct: true },
            { text: wrongAnswers[0].word, correct: false },
            { text: wrongAnswers[1].word, correct: false },
            { text: wrongAnswers[2].word, correct: false }
        ]);

        return {
            type: 'listening',
            number,
            question: 'Nghe và chọn từ đúng:',
            word: word.word,
            phonetic: word.phonetic,
            options,
            correctAnswer: word.word,
            explanation: `Từ bạn nghe là "${word.word}" (${word.phonetic}), nghĩa là "${word.meaning}".`
        };
    }

    // Submit answer
    submitAnswer(answer) {
        const currentQuestion = this.getCurrentQuestion();
        if (!currentQuestion) return null;

        let isCorrect = false;

        if (currentQuestion.type === 'fill-blank') {
            isCorrect = answer.toLowerCase().trim() === currentQuestion.correctAnswer;
        } else {
            isCorrect = answer === currentQuestion.correctAnswer;
        }

        this.userAnswers.push({
            questionIndex: this.currentQuestionIndex,
            answer,
            correct: isCorrect,
            timestamp: new Date()
        });

        return {
            correct: isCorrect,
            correctAnswer: currentQuestion.correctAnswer,
            explanation: currentQuestion.explanation
        };
    }

    // Get current question
    getCurrentQuestion() {
        if (!this.currentQuiz || this.currentQuestionIndex >= this.currentQuiz.questions.length) {
            return null;
        }
        return this.currentQuiz.questions[this.currentQuestionIndex];
    }

    // Move to next question
    nextQuestion() {
        if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
            this.currentQuestionIndex++;
            return this.getCurrentQuestion();
        }
        return null;
    }

    // Move to previous question
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            return this.getCurrentQuestion();
        }
        return null;
    }

    // Complete quiz and get results
    completeQuiz() {
        if (!this.currentQuiz) return null;

        const totalQuestions = this.currentQuiz.questions.length;
        const correctAnswers = this.userAnswers.filter(a => a.correct).length;
        const score = correctAnswers;
        const percentage = Math.round((correctAnswers / totalQuestions) * 100);

        const results = {
            totalQuestions,
            correctAnswers,
            incorrectAnswers: totalQuestions - correctAnswers,
            score,
            percentage,
            timeSpent: new Date() - this.currentQuiz.startTime,
            timestamp: new Date(),
            details: this.currentQuiz.questions.map((q, index) => ({
                question: q,
                userAnswer: this.userAnswers[index]
            }))
        };

        this.currentQuiz.completed = true;
        this.currentQuiz.results = results;

        // Save to history
        this.quizHistory.push({
            date: new Date().toISOString(),
            score,
            percentage,
            totalQuestions
        });
        this.saveQuizHistory();

        return results;
    }

    // Get quiz statistics
    getStats() {
        if (this.quizHistory.length === 0) {
            return {
                totalQuizzes: 0,
                averageScore: 0,
                averagePercentage: 0,
                bestScore: 0
            };
        }

        const totalQuizzes = this.quizHistory.length;
        const avgScore = this.quizHistory.reduce((sum, q) => sum + q.score, 0) / totalQuizzes;
        const avgPercentage = this.quizHistory.reduce((sum, q) => sum + q.percentage, 0) / totalQuizzes;
        const bestScore = Math.max(...this.quizHistory.map(q => q.percentage));

        return {
            totalQuizzes,
            averageScore: Math.round(avgScore),
            averagePercentage: Math.round(avgPercentage),
            bestScore
        };
    }

    // Helper: Shuffle array
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Quiz UI Controller
class QuizUI {
    constructor(quizManager, speechManager) {
        this.quizManager = quizManager;
        this.speechManager = speechManager;
        this.currentAnswer = null;
        this.initEventListeners();
    }

    initEventListeners() {
        const startBtn = document.getElementById('start-quiz-btn');
        const nextBtn = document.getElementById('quiz-next-btn');
        const prevBtn = document.getElementById('quiz-prev-btn');
        const finishBtn = document.getElementById('quiz-finish-btn');
        const newQuizBtn = document.getElementById('new-quiz-btn');
        const reviewBtn = document.getElementById('review-btn');

        if (startBtn) startBtn.addEventListener('click', () => this.startQuiz());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextQuestion());
        if (prevBtn) prevBtn.addEventListener('click', () => this.previousQuestion());
        if (finishBtn) finishBtn.addEventListener('click', () => this.finishQuiz());
        if (newQuizBtn) newQuizBtn.addEventListener('click', () => this.newQuiz());
        if (reviewBtn) reviewBtn.addEventListener('click', () => this.reviewAnswers());
    }

    startQuiz() {
        const count = parseInt(document.getElementById('quiz-count').value);
        const type = document.getElementById('quiz-type').value;
        const topic = document.getElementById('quiz-topic').value;

        this.quizManager.generateQuiz({ count, type, topic });

        document.getElementById('quiz-setup').classList.add('hidden');
        document.getElementById('quiz-container').classList.remove('hidden');
        document.getElementById('total-questions').textContent = count;

        this.displayCurrentQuestion();
    }

    displayCurrentQuestion() {
        const question = this.quizManager.getCurrentQuestion();
        if (!question) return;

        this.currentAnswer = null;

        document.getElementById('current-question').textContent = question.number;
        document.getElementById('question-type').textContent = this.getQuestionTypeLabel(question.type);
        document.getElementById('question-text').textContent = question.question;
        document.getElementById('question-feedback').classList.add('hidden');

        const answersContainer = document.getElementById('answers-container');
        answersContainer.innerHTML = '';

        if (question.type === 'listening') {
            this.displayListeningQuestion(question, answersContainer);
        } else if (question.type === 'fill-blank') {
            this.displayFillBlankQuestion(question, answersContainer);
        } else {
            this.displayMultipleChoiceQuestion(question, answersContainer);
        }

        this.updateNavigation();
    }

    displayMultipleChoiceQuestion(question, container) {
        question.options.forEach((option, index) => {
            const optionEl = document.createElement('div');
            optionEl.className = 'answer-option';
            optionEl.textContent = option.text;
            optionEl.addEventListener('click', () => this.selectAnswer(option.text, optionEl));
            container.appendChild(optionEl);
        });
    }

    displayFillBlankQuestion(question, container) {
        const sentenceEl = document.createElement('p');
        sentenceEl.textContent = question.sentence;
        sentenceEl.style.fontSize = 'var(--font-size-lg)';
        sentenceEl.style.marginBottom = 'var(--spacing-lg)';
        container.appendChild(sentenceEl);

        const inputEl = document.createElement('input');
        inputEl.type = 'text';
        inputEl.placeholder = 'Nhập từ...';
        inputEl.className = 'topic-dropdown';
        inputEl.style.width = '100%';
        inputEl.addEventListener('input', (e) => this.currentAnswer = e.target.value);
        container.appendChild(inputEl);
    }

    async displayListeningQuestion(question, container) {
        const playBtn = document.createElement('button');
        playBtn.className = 'btn btn-primary btn-large';
        playBtn.innerHTML = '<span>🔊 Nghe lại</span>';
        playBtn.style.marginBottom = 'var(--spacing-xl)';
        playBtn.addEventListener('click', async () => {
            await this.speechManager.speak(question.word);
        });
        container.appendChild(playBtn);

        // Auto-play once
        await this.speechManager.speak(question.word);

        question.options.forEach((option) => {
            const optionEl = document.createElement('div');
            optionEl.className = 'answer-option';
            optionEl.textContent = option.text;
            optionEl.addEventListener('click', () => this.selectAnswer(option.text, optionEl));
            container.appendChild(optionEl);
        });
    }

    selectAnswer(answer, element) {
        this.currentAnswer = answer;

        document.querySelectorAll('.answer-option').forEach(el => {
            el.classList.remove('selected');
        });
        element.classList.add('selected');
    }

    nextQuestion() {
        if (this.currentAnswer === null) {
            alert('Vui lòng chọn câu trả lời!');
            return;
        }

        const result = this.quizManager.submitAnswer(this.currentAnswer);
        this.showFeedback(result);

        setTimeout(() => {
            const next = this.quizManager.nextQuestion();
            if (next) {
                this.displayCurrentQuestion();
                this.updateScore();
            } else {
                this.showFinishButton();
            }
        }, 1500);
    }

    previousQuestion() {
        const prev = this.quizManager.previousQuestion();
        if (prev) {
            this.displayCurrentQuestion();
        }
    }

    showFeedback(result) {
        const feedback = document.getElementById('question-feedback');
        const content = feedback.querySelector('.feedback-content');

        if (result.correct) {
            feedback.className = 'question-feedback correct';
            content.textContent = '✅ Chính xác! ' + result.explanation;
        } else {
            feedback.className = 'question-feedback incorrect';
            content.textContent = `❌ Sai rồi! Đáp án đúng là: ${result.correctAnswer}. ${result.explanation}`;
        }

        feedback.classList.remove('hidden');
    }

    showFinishButton() {
        document.getElementById('quiz-next-btn').classList.add('hidden');
        document.getElementById('quiz-finish-btn').classList.remove('hidden');
    }

    finishQuiz() {
        if (this.currentAnswer === null && this.quizManager.userAnswers.length < this.quizManager.currentQuiz.questions.length) {
            const result = this.quizManager.submitAnswer('');
        }

        const results = this.quizManager.completeQuiz();
        this.displayResults(results);
    }

    displayResults(results) {
        document.getElementById('quiz-container').classList.add('hidden');
        document.getElementById('quiz-results').classList.remove('hidden');

        document.getElementById('final-score').textContent = results.correctAnswers;
        document.querySelector('.score-total').textContent = `/${results.totalQuestions}`;
        document.getElementById('results-percentage').textContent = `${results.percentage}%`;
        document.getElementById('correct-count').textContent = results.correctAnswers;
        document.getElementById('incorrect-count').textContent = results.incorrectAnswers;

        // Update results icon based on percentage
        const icon = document.querySelector('.results-icon');
        if (results.percentage >= 90) {
            icon.textContent = '🏆';
        } else if (results.percentage >= 70) {
            icon.textContent = '🎉';
        } else if (results.percentage >= 50) {
            icon.textContent = '👍';
        } else {
            icon.textContent = '💪';
        }

        this.updateScore();
    }

    newQuiz() {
        document.getElementById('quiz-results').classList.add('hidden');
        document.getElementById('quiz-setup').classList.remove('hidden');
        document.getElementById('quiz-next-btn').classList.remove('hidden');
        document.getElementById('quiz-finish-btn').classList.add('hidden');
    }

    reviewAnswers() {
        // TODO: Implement review mode
        alert('Chức năng xem lại đáp án đang được phát triển!');
    }

    updateNavigation() {
        const prevBtn = document.getElementById('quiz-prev-btn');
        const index = this.quizManager.currentQuestionIndex;

        if (prevBtn) {
            prevBtn.disabled = index === 0;
        }
    }

    updateScore() {
        const correctCount = this.quizManager.userAnswers.filter(a => a.correct).length;
        document.getElementById('quiz-score').textContent = correctCount;
    }

    getQuestionTypeLabel(type) {
        switch (type) {
            case 'multiple-choice': return 'Trắc nghiệm';
            case 'fill-blank': return 'Điền từ';
            case 'listening': return 'Nghe';
            default: return 'Câu hỏi';
        }
    }
}

// Export for use in other modules
window.QuizManager = QuizManager;
window.QuizUI = QuizUI;
