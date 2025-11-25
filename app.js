// Main Application Controller
// Initializes all modules and manages app-wide state

class EnglishB1App {
    constructor() {
        this.currentPage = 'home';
        this.initialized = false;

        // Initialize managers
        this.vocabularyManager = new VocabularyManager();
        this.speechManager = new SpeechManager();
        this.progressManager = new ProgressManager(this.vocabularyManager);
        this.flashcardManager = new FlashcardManager(this.vocabularyManager);
        this.quizManager = new QuizManager(this.vocabularyManager, this.speechManager);
        this.readingManager = new ReadingManager(this.speechManager);

        // Initialize UI controllers
        this.flashcardUI = new FlashcardUI(this.flashcardManager, this.speechManager);
        this.quizUI = new QuizUI(this.quizManager, this.speechManager);
        this.progressUI = new ProgressUI(this.progressManager);
        this.readingUI = new ReadingUI(this.readingManager, this.speechManager, this.vocabularyManager);

        // Learning page state
        this.currentWords = [];
        this.currentWordIndex = 0;
        this.pronunciationPractice = new PronunciationPractice(this.speechManager);
    }

    // Initialize the application
    init() {
        if (this.initialized) return;

        this.setupNavigation();
        this.setupHomePage();
        this.setupLearnPage();
        this.checkBrowserSupport();
        this.updateHomeStats();

        this.initialized = true;
        console.log('English B1 App initialized successfully!');
    }

    // Setup navigation
    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = btn.dataset.page;
                this.navigateTo(page);
            });
        });

        // Quick action buttons on home page
        const actionCards = document.querySelectorAll('.action-card');
        actionCards.forEach(card => {
            card.addEventListener('click', (e) => {
                const action = card.dataset.action;
                this.navigateTo(action);
            });
        });
    }

    // Navigate to page
    navigateTo(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        const targetPage = document.getElementById(`${pageName}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageName;

            // Update navigation
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.page === pageName) {
                    btn.classList.add('active');
                }
            });

            // Initialize page-specific content
            this.initializePage(pageName);
        }
    }

    // Initialize page-specific content
    initializePage(pageName) {
        switch (pageName) {
            case 'home':
                this.updateHomeStats();
                break;
            case 'learn':
                if (this.currentWords.length === 0) {
                    this.loadDailyWords();
                }
                break;
            case 'flashcard':
                this.flashcardUI.init();
                break;
            case 'quiz':
                // Quiz initialized on start button click
                break;
            case 'progress':
                this.progressUI.init();
                break;
            case 'reading':
                this.readingUI.init();
                break;
        }
    }

    // Setup home page
    setupHomePage() {
        this.updateHomeStats();
    }

    // Update home page statistics
    updateHomeStats() {
        const stats = this.progressManager.getStats();

        document.getElementById('total-words').textContent = stats.learnedWords;
        document.getElementById('streak-days').textContent = stats.streak;
        document.getElementById('accuracy-rate').textContent = `${stats.quizAccuracy}%`;
        document.getElementById('today-words').textContent = stats.todayWords;
    }

    // Setup learn page
    setupLearnPage() {
        // Topic selector
        const topicSelect = document.getElementById('topic-select');
        if (topicSelect) {
            topicSelect.addEventListener('change', () => {
                this.loadDailyWords();
            });
        }

        // Navigation buttons
        const prevBtn = document.getElementById('prev-word-btn');
        const nextBtn = document.getElementById('next-word-btn');
        const markLearnedBtn = document.getElementById('mark-learned-btn');

        if (prevBtn) prevBtn.addEventListener('click', () => this.previousWord());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextWord());
        if (markLearnedBtn) markLearnedBtn.addEventListener('click', () => this.markWordLearned());

        // Listen button
        const listenBtn = document.getElementById('listen-btn');
        if (listenBtn) {
            listenBtn.addEventListener('click', () => this.playCurrentWord());
        }

        // Practice button
        const practiceBtn = document.getElementById('practice-btn');
        if (practiceBtn) {
            practiceBtn.addEventListener('click', () => this.practicePronunciation());
        }

        // Favorite button
        const favoriteBtn = document.getElementById('favorite-btn');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', () => this.toggleFavorite());
        }
    }

    // Load daily words
    loadDailyWords() {
        const topic = document.getElementById('topic-select').value;
        this.currentWords = this.vocabularyManager.getDailyWords(topic, 10);
        this.currentWordIndex = 0;
        this.displayCurrentWord();
    }

    // Display current word
    displayCurrentWord() {
        if (this.currentWords.length === 0) {
            this.showNoWordsMessage();
            return;
        }

        const word = this.currentWords[this.currentWordIndex];

        document.getElementById('word-english').textContent = word.word;
        document.getElementById('word-phonetic').textContent = word.phonetic;
        document.getElementById('word-meaning').textContent = word.meaning;
        document.getElementById('word-example').textContent = word.example;
        document.getElementById('example-translation').textContent = word.exampleTranslation;
        document.getElementById('current-word-num').textContent = this.currentWordIndex + 1;

        // Update favorite button
        const isFavorite = this.vocabularyManager.isFavorite(word.word);
        const favoriteIcon = document.querySelector('.favorite-icon');
        if (favoriteIcon) {
            favoriteIcon.textContent = isFavorite ? '★' : '☆';
        }

        // Update progress bar
        const progress = ((this.currentWordIndex + 1) / this.currentWords.length) * 100;
        document.getElementById('learn-progress').style.width = `${progress}%`;

        // Clear practice feedback
        document.getElementById('practice-feedback').textContent = '';
        document.getElementById('practice-feedback').className = 'practice-feedback';

        // Set word for pronunciation practice
        this.pronunciationPractice.setWord(word);
    }

    // Show no words message
    showNoWordsMessage() {
        document.getElementById('word-english').textContent = 'Không có từ nào';
        document.getElementById('word-phonetic').textContent = '';
        document.getElementById('word-meaning').textContent = 'Vui lòng chọn chủ đề khác';
        document.getElementById('word-example').textContent = '';
        document.getElementById('example-translation').textContent = '';
    }

    // Play current word pronunciation
    async playCurrentWord() {
        if (this.currentWords.length === 0) return;

        const word = this.currentWords[this.currentWordIndex];
        try {
            await this.speechManager.speak(word.word);
        } catch (error) {
            console.error('Error playing word:', error);
        }
    }

    // Practice pronunciation
    async practicePronunciation() {
        if (this.currentWords.length === 0) return;

        const practiceBtn = document.getElementById('practice-btn');
        const feedback = document.getElementById('practice-feedback');

        try {
            // Update button state
            practiceBtn.disabled = true;
            practiceBtn.classList.add('recording');
            practiceBtn.querySelector('.mic-text').textContent = 'Đang nghe...';

            feedback.textContent = '🎤 Hãy phát âm từ này...';
            feedback.className = 'practice-feedback';

            // Record and check
            const result = await this.pronunciationPractice.recordAndCheck();

            // Show feedback
            feedback.textContent = `${result.message} (Độ chính xác: ${result.score}%)`;
            feedback.className = `practice-feedback ${result.accuracy === 'excellent' || result.accuracy === 'good' ? 'good' : 'needs-improvement'}`;

            if (result.transcript) {
                feedback.textContent += ` Bạn nói: "${result.transcript}"`;
            }
        } catch (error) {
            feedback.textContent = '❌ Lỗi: ' + error.message + '. Vui lòng thử lại.';
            feedback.className = 'practice-feedback needs-improvement';
            console.error('Pronunciation practice error:', error);
        } finally {
            // Reset button state
            practiceBtn.disabled = false;
            practiceBtn.classList.remove('recording');
            practiceBtn.querySelector('.mic-text').textContent = 'Nhấn để ghi âm';
        }
    }

    // Toggle favorite
    toggleFavorite() {
        if (this.currentWords.length === 0) return;

        const word = this.currentWords[this.currentWordIndex];
        this.vocabularyManager.toggleFavorite(word.word);

        const isFavorite = this.vocabularyManager.isFavorite(word.word);
        const favoriteIcon = document.querySelector('.favorite-icon');
        if (favoriteIcon) {
            favoriteIcon.textContent = isFavorite ? '★' : '☆';
        }
    }

    // Mark word as learned
    markWordLearned() {
        if (this.currentWords.length === 0) return;

        const word = this.currentWords[this.currentWordIndex];
        this.vocabularyManager.markAsLearned(word.word);

        // Show success message
        const feedback = document.getElementById('practice-feedback');
        feedback.textContent = '✅ Đã đánh dấu từ này là đã học!';
        feedback.className = 'practice-feedback good';

        // Move to next word after a short delay
        setTimeout(() => {
            this.nextWord();
        }, 1000);

        // Update home stats
        this.updateHomeStats();
    }

    // Next word
    nextWord() {
        if (this.currentWordIndex < this.currentWords.length - 1) {
            this.currentWordIndex++;
            this.displayCurrentWord();
        } else {
            // Reached end
            this.showCompletionMessage();
        }
    }

    // Previous word
    previousWord() {
        if (this.currentWordIndex > 0) {
            this.currentWordIndex--;
            this.displayCurrentWord();
        }
    }

    // Show completion message
    showCompletionMessage() {
        const feedback = document.getElementById('practice-feedback');
        feedback.textContent = '🎉 Bạn đã hoàn thành 10 từ hôm nay! Chúc mừng!';
        feedback.className = 'practice-feedback good';
    }

    // Check browser support
    checkBrowserSupport() {
        const support = this.speechManager.isSupported();

        if (!support.synthesis) {
            console.warn('Text-to-speech not supported in this browser');
        }

        if (!support.recognition) {
            console.warn('Speech recognition not supported in this browser. Please use Chrome or Edge.');
            this.showBrowserWarning();
        }
    }

    // Show browser warning
    showBrowserWarning() {
        const warning = document.createElement('div');
        warning.style.cssText = `
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--color-warning-bg);
            color: var(--color-warning);
            padding: var(--spacing-md) var(--spacing-lg);
            border-radius: var(--border-radius-md);
            border: 1px solid var(--color-warning);
            z-index: 1000;
            max-width: 500px;
            text-align: center;
        `;
        warning.textContent = '⚠️ Để sử dụng tính năng luyện phát âm, vui lòng sử dụng trình duyệt Chrome hoặc Edge.';
        document.body.appendChild(warning);

        // Auto-hide after 5 seconds
        setTimeout(() => {
            warning.remove();
        }, 5000);
    }
}

// Initialize app when DOM is ready
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new EnglishB1App();
    app.init();

    // Make app globally accessible for debugging
    window.app = app;

    console.log('%c🎓 Welcome to English B1 Learning App! ', 'background: #3B82F6; color: white; font-size: 16px; padding: 10px;');
    console.log('%cApp loaded successfully. All features are ready to use!', 'color: #10B981; font-size: 14px;');
});
