// Progress Tracking and Statistics
// Manages user learning progress, streaks, achievements, and data export/import

class ProgressManager {
    constructor(vocabularyManager) {
        this.vocabularyManager = vocabularyManager;
        this.loadProgress();
    }

    // Load all progress data
    loadProgress() {
        const vocab = localStorage.getItem('englishB1Progress');
        const quiz = localStorage.getItem('quizHistory');
        const flashcard = localStorage.getItem('flashcardReviews');

        this.data = vocab ? JSON.parse(vocab) : this.getDefaultProgress();
        this.quizHistory = quiz ? JSON.parse(quiz) : [];
        this.flashcardData = flashcard ? JSON.parse(flashcard) : {};

        this.updateStreak();
    }

    // Get default progress structure
    getDefaultProgress() {
        return {
            learnedWords: [],
            favoriteWords: [],
            dailyStreak: 0,
            lastStudyDate: null,
            wordsByTopic: {},
            totalStudyTime: 0,
            startDate: new Date().toISOString()
        };
    }

    // Update daily streak
    updateStreak() {
        const today = new Date().toDateString();
        const lastStudy = this.data.lastStudyDate ? new Date(this.data.lastStudyDate).toDateString() : null;

        if (lastStudy === today) {
            // Already studied today
            return;
        }

        if (lastStudy) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toDateString();

            if (lastStudy === yesterdayStr) {
                // Studied yesterday, increment streak
                this.data.dailyStreak++;
            } else {
                // Broke the streak
                this.data.dailyStreak = 1;
            }
        } else {
            // First time studying
            this.data.dailyStreak = 1;
        }

        this.data.lastStudyDate = new Date().toISOString();
        this.saveProgress();
    }

    // Save progress
    saveProgress() {
        localStorage.setItem('englishB1Progress', JSON.stringify(this.data));
    }

    // Get statistics
    getStats() {
        const totalWords = this.vocabularyManager.allWords.length;
        const learnedWords = this.data.learnedWords.length;
        const percentage = Math.round((learnedWords / totalWords) * 100);

        // Words learned today
        const today = new Date().toDateString();
        const todayWords = this.getTodayWords();

        // Quiz accuracy
        const quizAccuracy = this.getQuizAccuracy();

        // Learning streak
        const streak = this.data.dailyStreak;

        return {
            totalWords,
            learnedWords,
            percentage,
            todayWords,
            streak,
            quizAccuracy,
            favoriteWords: this.data.favoriteWords.length
        };
    }

    // Get words learned today
    getTodayWords() {
        // This would require timestamp tracking for each word
        // Simplified for now
        return 0;
    }

    // Get quiz accuracy
    getQuizAccuracy() {
        if (this.quizHistory.length === 0) return 0;

        const totalQuestions = this.quizHistory.reduce((sum, q) => sum + q.totalQuestions, 0);
        const correctAnswers = this.quizHistory.reduce((sum, q) => sum + q.score, 0);

        return Math.round((correctAnswers / totalQuestions) * 100);
    }

    // Get words by topic statistics
    getWordsByTopic() {
        const topics = {};

        this.data.learnedWords.forEach(wordText => {
            const word = this.vocabularyManager.allWords.find(w => w.word === wordText);
            if (word) {
                topics[word.topic] = (topics[word.topic] || 0) + 1;
            }
        });

        return topics;
    }

    // Get weekly progress (last 7 days)
    getWeeklyProgress() {
        // Simplified - would need daily tracking
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        return days.map(day => ({
            day,
            words: Math.floor(Math.random() * 10) // Placeholder
        }));
    }

    // Check achievements
    checkAchievements() {
        const achievements = [
            {
                id: '7-day-streak',
                name: '7 ngày liên tiếp',
                icon: '🔥',
                unlocked: this.data.dailyStreak >= 7
            },
            {
                id: '100-words',
                name: '100 từ',
                icon: '💯',
                unlocked: this.data.learnedWords.length >= 100
            },
            {
                id: 'perfect-quiz',
                name: 'Quiz hoàn hảo',
                icon: '⭐',
                unlocked: this.quizHistory.some(q => q.percentage === 100)
            },
            {
                id: '30-days',
                name: 'Học 30 ngày',
                icon: '📖',
                unlocked: this.data.dailyStreak >= 30
            }
        ];

        return achievements;
    }

    // Export progress data
    exportData() {
        const exportData = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            progress: this.data,
            quizHistory: this.quizHistory,
            flashcardData: this.flashcardData
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `english-b1-progress-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        URL.revokeObjectURL(url);
    }

    // Import progress data
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target.result);

                    if (importedData.progress) {
                        localStorage.setItem('englishB1Progress', JSON.stringify(importedData.progress));
                    }
                    if (importedData.quizHistory) {
                        localStorage.setItem('quizHistory', JSON.stringify(importedData.quizHistory));
                    }
                    if (importedData.flashcardData) {
                        localStorage.setItem('flashcardReviews', JSON.stringify(importedData.flashcardData));
                    }

                    this.loadProgress();
                    resolve('Dữ liệu đã được nhập thành công!');
                } catch (error) {
                    reject('Lỗi khi nhập dữ liệu: ' + error.message);
                }
            };

            reader.onerror = () => reject('Lỗi khi đọc file');
            reader.readAsText(file);
        });
    }

    // Reset all data
    resetAllData() {
        if (confirm('Bạn có chắc muốn xóa tất cả dữ liệu? Hành động này không thể hoàn tác!')) {
            localStorage.removeItem('englishB1Progress');
            localStorage.removeItem('quizHistory');
            localStorage.removeItem('flashcardReviews');

            this.data = this.getDefaultProgress();
            this.quizHistory = [];
            this.flashcardData = {};

            alert('Đã xóa tất cả dữ liệu!');
            location.reload();
        }
    }
}

// Progress UI Controller
class ProgressUI {
    constructor(progressManager) {
        this.progressManager = progressManager;
        this.chart = null;
        this.initEventListeners();
    }

    initEventListeners() {
        const exportBtn = document.getElementById('export-data-btn');
        const importBtn = document.getElementById('import-data-btn');
        const resetBtn = document.getElementById('reset-data-btn');
        const fileInput = document.getElementById('import-file-input');

        if (exportBtn) exportBtn.addEventListener('click', () => this.exportData());
        if (importBtn) importBtn.addEventListener('click', () => fileInput.click());
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetData());
        if (fileInput) fileInput.addEventListener('change', (e) => this.importData(e));
    }

    // Display statistics
    displayStats() {
        const stats = this.progressManager.getStats();

        document.getElementById('progress-total-words').textContent = stats.learnedWords;
        document.getElementById('progress-streak').textContent = stats.streak;
        document.getElementById('progress-accuracy').textContent = `${stats.quizAccuracy}%`;
    }

    // Display achievements
    displayAchievements() {
        const achievements = this.progressManager.checkAchievements();
        const grid = document.getElementById('achievements-grid');

        if (!grid) return;

        grid.innerHTML = '';

        achievements.forEach(achievement => {
            const badge = document.createElement('div');
            badge.className = 'achievement-badge' + (achievement.unlocked ? '' : ' locked');
            badge.innerHTML = `
                <div class="badge-icon">${achievement.icon}</div>
                <div class="badge-title">${achievement.name}</div>
            `;
            grid.appendChild(badge);
        });
    }

    // Display charts
    displayCharts() {
        this.displayWeeklyChart();
        this.displayTopicChart();
    }

    // Display weekly progress chart
    displayWeeklyChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;

        // Simple bar chart using canvas
        const ctx = canvas.getContext('2d');
        const data = this.progressManager.getWeeklyProgress();

        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = 200;

        ctx.clearRect(0, 0, width, height);

        const barWidth = width / data.length;
        const maxValue = Math.max(...data.map(d => d.words), 10);

        data.forEach((item, index) => {
            const barHeight = (item.words / maxValue) * (height - 40);
            const x = index * barWidth + 10;
            const y = height - barHeight - 20;

            // Draw bar
            const gradient = ctx.createLinearGradient(0, y, 0, height);
            gradient.addColorStop(0, 'hsl(220, 90%, 56%)');
            gradient.addColorStop(1, 'hsl(280, 90%, 60%)');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - 20, barHeight);

            // Draw label
            ctx.fillStyle = 'hsl(0, 0%, 70%)';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(item.day, x + (barWidth - 20) / 2, height - 5);

            // Draw value
            ctx.fillStyle = 'hsl(0, 0%, 95%)';
            ctx.fillText(item.words, x + (barWidth - 20) / 2, y - 5);
        });
    }

    // Display topic distribution chart
    displayTopicChart() {
        const canvas = document.getElementById('topic-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const topicData = this.progressManager.getWordsByTopic();

        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = 200;

        ctx.clearRect(0, 0, width, height);

        const topics = Object.keys(topicData);
        if (topics.length === 0) {
            ctx.fillStyle = 'hsl(0, 0%, 50%)';
            ctx.font = '14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('Chưa có dữ liệu', width / 2, height / 2);
            return;
        }

        const total = Object.values(topicData).reduce((sum, val) => sum + val, 0);
        const colors = [
            'hsl(220, 90%, 56%)',
            'hsl(280, 90%, 60%)',
            'hsl(140, 70%, 50%)',
            'hsl(45, 100%, 60%)',
            'hsl(0, 80%, 60%)',
            'hsl(180, 70%, 50%)',
            'hsl(320, 80%, 60%)',
            'hsl(60, 90%, 50%)'
        ];

        let currentAngle = -Math.PI / 2;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 20;

        topics.forEach((topic, index) => {
            const value = topicData[topic];
            const sliceAngle = (value / total) * 2 * Math.PI;

            // Draw slice
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[index % colors.length];
            ctx.fill();

            // Draw label
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
            const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);

            ctx.fillStyle = 'white';
            ctx.font = 'bold 12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(value, labelX, labelY);

            currentAngle += sliceAngle;
        });

        // Draw legend
        let legendY = 10;
        topics.forEach((topic, index) => {
            ctx.fillStyle = colors[index % colors.length];
            ctx.fillRect(10, legendY, 15, 15);

            ctx.fillStyle = 'hsl(0, 0%, 95%)';
            ctx.font = '12px Inter';
            ctx.textAlign = 'left';
            ctx.fillText(topic, 30, legendY + 12);

            legendY += 20;
        });
    }

    exportData() {
        this.progressManager.exportData();
    }

    async importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const message = await this.progressManager.importData(file);
            alert(message);
            this.updateDisplay();
        } catch (error) {
            alert(error);
        }
    }

    resetData() {
        this.progressManager.resetAllData();
    }

    // Update all displays
    updateDisplay() {
        this.displayStats();
        this.displayAchievements();
        this.displayCharts();
    }

    // Initialize progress page
    init() {
        this.updateDisplay();
    }
}

// Export for use in other modules
window.ProgressManager = ProgressManager;
window.ProgressUI = ProgressUI;
