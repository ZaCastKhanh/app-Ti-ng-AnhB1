// Speech Recognition and Synthesis using Web Speech API
// For pronunciation practice and text-to-speech

class SpeechManager {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.recognition = null;
        this.isListening = false;
        this.initRecognition();
    }

    // Initialize Speech Recognition
    initRecognition() {
        // Check browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.lang = 'en-US';
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.maxAlternatives = 1;
        } else {
            console.warn('Speech Recognition not supported in this browser');
        }
    }

    // Text-to-Speech: Speak a word or sentence
    speak(text, options = {}) {
        return new Promise((resolve, reject) => {
            // Cancel any ongoing speech
            this.synthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);

            // Set voice properties
            utterance.lang = options.lang || 'en-US';
            utterance.rate = options.rate || 0.9; // Slightly slower for learning
            utterance.pitch = options.pitch || 1;
            utterance.volume = options.volume || 1;

            // Try to use a native English voice
            const voices = this.synthesis.getVoices();
            const englishVoice = voices.find(voice =>
                voice.lang.startsWith('en-') && voice.name.includes('English')
            ) || voices.find(voice => voice.lang.startsWith('en-'));

            if (englishVoice) {
                utterance.voice = englishVoice;
            }

            utterance.onend = () => resolve();
            utterance.onerror = (error) => reject(error);

            this.synthesis.speak(utterance);
        });
    }

    // Speech-to-Text: Listen to user pronunciation
    listen() {
        return new Promise((resolve, reject) => {
            if (!this.recognition) {
                reject(new Error('Speech recognition not supported'));
                return;
            }

            if (this.isListening) {
                reject(new Error('Already listening'));
                return;
            }

            this.isListening = true;

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const confidence = event.results[0][0].confidence;
                this.isListening = false;

                resolve({
                    transcript: transcript.toLowerCase().trim(),
                    confidence: confidence
                });
            };

            this.recognition.onerror = (event) => {
                this.isListening = false;
                reject(new Error(event.error));
            };

            this.recognition.onend = () => {
                this.isListening = false;
            };

            try {
                this.recognition.start();
            } catch (error) {
                this.isListening = false;
                reject(error);
            }
        });
    }

    // Stop listening
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
        }
    }

    // Compare pronunciation accuracy
    checkPronunciation(targetWord, spokenWord) {
        const target = targetWord.toLowerCase().trim();
        const spoken = spokenWord.toLowerCase().trim();

        // Exact match
        if (target === spoken) {
            return {
                accuracy: 'excellent',
                score: 100,
                message: '🎉 Xuất sắc! Phát âm chính xác!'
            };
        }

        // Calculate similarity using Levenshtein distance
        const similarity = this.calculateSimilarity(target, spoken);

        if (similarity >= 0.8) {
            return {
                accuracy: 'good',
                score: Math.round(similarity * 100),
                message: '👍 Tốt! Gần đúng rồi!'
            };
        } else if (similarity >= 0.6) {
            return {
                accuracy: 'fair',
                score: Math.round(similarity * 100),
                message: '🔄 Cố gắng thêm! Hãy thử lại.'
            };
        } else {
            return {
                accuracy: 'needs-improvement',
                score: Math.round(similarity * 100),
                message: '💪 Luyện tập thêm nhé! Nghe lại phát âm chuẩn.'
            };
        }
    }

    // Calculate string similarity (simplified Levenshtein)
    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;

        if (longer.length === 0) {
            return 1.0;
        }

        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    // Levenshtein distance algorithm
    levenshteinDistance(str1, str2) {
        const matrix = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }

    // Get available voices
    getVoices() {
        return new Promise((resolve) => {
            let voices = this.synthesis.getVoices();

            if (voices.length > 0) {
                resolve(voices);
            } else {
                // Voices might not be loaded yet
                this.synthesis.onvoiceschanged = () => {
                    voices = this.synthesis.getVoices();
                    resolve(voices);
                };
            }
        });
    }

    // Get English voices only
    async getEnglishVoices() {
        const allVoices = await this.getVoices();
        return allVoices.filter(voice => voice.lang.startsWith('en-'));
    }

    // Stop all speech
    stop() {
        this.synthesis.cancel();
        this.stopListening();
    }

    // Check if browser supports speech features
    isSupported() {
        return {
            synthesis: 'speechSynthesis' in window,
            recognition: 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
        };
    }
}

// Pronunciation Practice Helper
class PronunciationPractice {
    constructor(speechManager) {
        this.speechManager = speechManager;
        this.currentWord = null;
        this.attempts = [];
    }

    // Set the word to practice
    setWord(wordData) {
        this.currentWord = wordData;
        this.attempts = [];
    }

    // Play pronunciation example
    async playExample() {
        if (!this.currentWord) return;

        try {
            await this.speechManager.speak(this.currentWord.word);
            return true;
        } catch (error) {
            console.error('Error playing pronunciation:', error);
            return false;
        }
    }

    // Record and check user pronunciation
    async recordAndCheck() {
        if (!this.currentWord) {
            throw new Error('No word set for practice');
        }

        try {
            const result = await this.speechManager.listen();
            const check = this.speechManager.checkPronunciation(
                this.currentWord.word,
                result.transcript
            );

            this.attempts.push({
                transcript: result.transcript,
                confidence: result.confidence,
                accuracy: check.accuracy,
                score: check.score,
                timestamp: new Date()
            });

            return {
                ...check,
                transcript: result.transcript,
                confidence: result.confidence
            };
        } catch (error) {
            console.error('Error recording pronunciation:', error);
            throw error;
        }
    }

    // Get practice statistics
    getStats() {
        if (this.attempts.length === 0) {
            return null;
        }

        const avgScore = this.attempts.reduce((sum, att) => sum + att.score, 0) / this.attempts.length;
        const bestScore = Math.max(...this.attempts.map(att => att.score));

        return {
            totalAttempts: this.attempts.length,
            averageScore: Math.round(avgScore),
            bestScore: bestScore,
            lastAttempt: this.attempts[this.attempts.length - 1]
        };
    }
}

// Export for use in other modules
window.SpeechManager = SpeechManager;
window.PronunciationPractice = PronunciationPractice;
