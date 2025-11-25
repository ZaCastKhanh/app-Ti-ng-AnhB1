// Flashcard System with Spaced Repetition
// Manages flashcard display, flipping, and review scheduling

class FlashcardManager {
    constructor(vocabularyManager) {
        this.vocabularyManager = vocabularyManager;
        this.currentCards = [];
        this.currentIndex = 0;
        this.currentFilter = 'all';
        this.loadReviewData();
    }

    // Load review data from localStorage
    loadReviewData() {
        const saved = localStorage.getItem('flashcardReviews');
        if (saved) {
            this.reviewData = JSON.parse(saved);
        } else {
            this.reviewData = {};
        }
    }

    // Save review data
    saveReviewData() {
        localStorage.setItem('flashcardReviews', JSON.stringify(this.reviewData));
    }

    // Get cards based on filter
    getCards(filter = 'all') {
        this.currentFilter = filter;
        const now = new Date();
        const today = now.toDateString();
        const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

        let cards = [];

        switch (filter) {
            case 'all':
                cards = this.vocabularyManager.allWords;
                break;
            case 'today':
                cards = this.vocabularyManager.allWords.filter(word => {
                    const review = this.reviewData[word.word];
                    return review && new Date(review.lastReview).toDateString() === today;
                });
                break;
            case 'week':
                cards = this.vocabularyManager.allWords.filter(word => {
                    const review = this.reviewData[word.word];
                    return review && new Date(review.lastReview) >= weekAgo;
                });
                break;
            case 'favorite':
                cards = this.vocabularyManager.allWords.filter(word =>
                    this.vocabularyManager.isFavorite(word.word)
                );
                break;
            default:
                cards = this.vocabularyManager.allWords;
        }

        // Prioritize cards due for review (spaced repetition)
        cards = this.sortBySpacedRepetition(cards);

        this.currentCards = cards;
        this.currentIndex = 0;
        return cards;
    }

    // Sort cards by spaced repetition algorithm
    sortBySpacedRepetition(cards) {
        const now = new Date();

        return cards.sort((a, b) => {
            const reviewA = this.reviewData[a.word] || { interval: 0, lastReview: 0 };
            const reviewB = this.reviewData[b.word] || { interval: 0, lastReview: 0 };

            const dueA = new Date(reviewA.lastReview).getTime() + reviewA.interval;
            const dueB = new Date(reviewB.lastReview).getTime() + reviewB.interval;

            // Cards due sooner come first
            return dueA - dueB;
        });
    }

    // Get current card
    getCurrentCard() {
        if (this.currentCards.length === 0) return null;
        return this.currentCards[this.currentIndex];
    }

    // Move to next card
    nextCard() {
        if (this.currentIndex < this.currentCards.length - 1) {
            this.currentIndex++;
            return this.getCurrentCard();
        }
        return null;
    }

    // Move to previous card
    previousCard() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            return this.getCurrentCard();
        }
        return null;
    }

    // Mark card as easy (knows it well)
    markEasy(word) {
        const review = this.reviewData[word] || {
            interval: 0,
            easiness: 2.5,
            repetitions: 0
        };

        review.repetitions++;
        review.lastReview = new Date().toISOString();

        // Increase interval (spaced repetition)
        if (review.repetitions === 1) {
            review.interval = 1 * 24 * 60 * 60 * 1000; // 1 day
        } else if (review.repetitions === 2) {
            review.interval = 6 * 24 * 60 * 60 * 1000; // 6 days
        } else {
            review.interval = Math.round(review.interval * review.easiness);
        }

        review.easiness = Math.min(2.8, review.easiness + 0.1);

        this.reviewData[word] = review;
        this.saveReviewData();
    }

    // Mark card as hard (needs more practice)
    markHard(word) {
        const review = this.reviewData[word] || {
            interval: 0,
            easiness: 2.5,
            repetitions: 0
        };

        review.repetitions = 0; // Reset repetitions
        review.lastReview = new Date().toISOString();
        review.interval = 0; // Show again soon
        review.easiness = Math.max(1.3, review.easiness - 0.2);

        this.reviewData[word] = review;
        this.saveReviewData();
    }

    // Get review statistics
    getStats() {
        const total = this.currentCards.length;
        const reviewed = Object.keys(this.reviewData).length;
        const mastered = Object.values(this.reviewData).filter(r => r.repetitions >= 3).length;

        return {
            total,
            reviewed,
            mastered,
            learning: reviewed - mastered
        };
    }

    // Reset progress
    reset() {
        this.reviewData = {};
        this.saveReviewData();
    }
}

// Flashcard UI Controller
class FlashcardUI {
    constructor(flashcardManager, speechManager) {
        this.flashcardManager = flashcardManager;
        this.speechManager = speechManager;
        this.isFlipped = false;
        this.initEventListeners();
    }

    initEventListeners() {
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                const filter = e.target.dataset.filter;
                this.loadCards(filter);
            });
        });

        // Flashcard flip
        const flashcard = document.getElementById('flashcard');
        if (flashcard) {
            flashcard.addEventListener('click', () => this.flipCard());
        }

        // Control buttons
        const hardBtn = document.getElementById('hard-btn');
        const easyBtn = document.getElementById('easy-btn');
        const audioBtn = document.getElementById('flashcard-audio');
        const prevBtn = document.getElementById('flashcard-prev');
        const nextBtn = document.getElementById('flashcard-next');

        if (hardBtn) hardBtn.addEventListener('click', () => this.markHard());
        if (easyBtn) easyBtn.addEventListener('click', () => this.markEasy());
        if (audioBtn) audioBtn.addEventListener('click', () => this.playAudio());
        if (prevBtn) prevBtn.addEventListener('click', () => this.previousCard());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextCard());
    }

    loadCards(filter) {
        this.flashcardManager.getCards(filter);
        this.displayCurrentCard();
    }

    displayCurrentCard() {
        const card = this.flashcardManager.getCurrentCard();
        if (!card) {
            this.displayNoCards();
            return;
        }

        this.isFlipped = false;
        const flashcard = document.getElementById('flashcard');
        flashcard.classList.remove('flipped');

        document.getElementById('flashcard-word').textContent = card.word;
        document.getElementById('flashcard-phonetic').textContent = card.phonetic;
        document.getElementById('flashcard-meaning').textContent = card.meaning;
        document.getElementById('flashcard-example').textContent = card.example;

        this.updateCounter();
    }

    displayNoCards() {
        document.getElementById('flashcard-word').textContent = 'Không có thẻ nào';
        document.getElementById('flashcard-phonetic').textContent = '';
        document.getElementById('flashcard-meaning').textContent = 'Chọn bộ lọc khác';
        document.getElementById('flashcard-example').textContent = '';
    }

    flipCard() {
        this.isFlipped = !this.isFlipped;
        const flashcard = document.getElementById('flashcard');
        if (this.isFlipped) {
            flashcard.classList.add('flipped');
        } else {
            flashcard.classList.remove('flipped');
        }
    }

    async playAudio() {
        const card = this.flashcardManager.getCurrentCard();
        if (card) {
            await this.speechManager.speak(card.word);
        }
    }

    markEasy() {
        const card = this.flashcardManager.getCurrentCard();
        if (card) {
            this.flashcardManager.markEasy(card.word);
            this.nextCard();
        }
    }

    markHard() {
        const card = this.flashcardManager.getCurrentCard();
        if (card) {
            this.flashcardManager.markHard(card.word);
            this.nextCard();
        }
    }

    nextCard() {
        const next = this.flashcardManager.nextCard();
        if (next) {
            this.displayCurrentCard();
        } else {
            // Reached end, loop back
            this.flashcardManager.currentIndex = 0;
            this.displayCurrentCard();
        }
    }

    previousCard() {
        const prev = this.flashcardManager.previousCard();
        if (prev) {
            this.displayCurrentCard();
        }
    }

    updateCounter() {
        const counter = document.getElementById('flashcard-counter');
        if (counter) {
            counter.textContent = `${this.flashcardManager.currentIndex + 1} / ${this.flashcardManager.currentCards.length}`;
        }
    }

    // Initialize the flashcard system
    init() {
        this.loadCards('all');
    }
}

// Export for use in other modules
window.FlashcardManager = FlashcardManager;
window.FlashcardUI = FlashcardUI;
