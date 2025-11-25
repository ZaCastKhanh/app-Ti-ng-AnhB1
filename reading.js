// Reading Comprehension Helper
// Interactive reading materials with dictionary lookup and comprehension questions

class ReadingManager {
    constructor(speechManager) {
        this.speechManager = speechManager;
        this.readings = this.getReadings();
        this.currentReading = null;
        this.currentLevel = 'medium';
    }

    // Get reading materials by level
    getReadings() {
        return {
            easy: [
                {
                    title: "My Daily Routine",
                    text: `I wake up at 7 o'clock every morning. First, I brush my teeth and wash my face. Then I have breakfast with my family. I usually eat bread and drink milk. After breakfast, I go to work by bus. I work from 9 AM to 5 PM. In the evening, I come home and have dinner. Before I go to bed, I read a book or watch TV. I usually sleep at 11 PM.`,
                    questions: [
                        {
                            question: "What time does the person wake up?",
                            options: ["6 AM", "7 AM", "8 AM", "9 AM"],
                            correct: "7 AM"
                        },
                        {
                            question: "How does the person go to work?",
                            options: ["By car", "By bike", "By bus", "On foot"],
                            correct: "By bus"
                        },
                        {
                            question: "What does the person do before sleeping?",
                            options: ["Exercise", "Study", "Read or watch TV", "Cook"],
                            correct: "Read or watch TV"
                        }
                    ]
                }
            ],
            medium: [
                {
                    title: "The Benefits of Learning English",
                    text: `Learning English has become increasingly important in today's globalized world. English is not only the most widely spoken language, but it's also the primary language of international business, science, and technology. When you learn English, you open doors to better job opportunities and higher education. Many multinational companies require their employees to speak English fluently. Moreover, English allows you to communicate with people from different cultures and backgrounds. You can travel more easily, understand movies and music, and access a wealth of information on the internet. Although learning a new language can be challenging, the benefits make it worthwhile. With dedication and practice, anyone can improve their English skills and enjoy the advantages it brings.`,
                    questions: [
                        {
                            question: "According to the text, why is English important?",
                            options: [
                                "It's easy to learn",
                                "It's used in business and technology",
                                "It's the oldest language",
                                "Everyone speaks it"
                            ],
                            correct: "It's used in business and technology"
                        },
                        {
                            question: "What is one benefit of learning English mentioned?",
                            options: [
                                "You can cook better",
                                "You get better job opportunities",
                                "You become famous",
                                "You save money"
                            ],
                            correct: "You get better job opportunities"
                        },
                        {
                            question: "What does the text say about learning English?",
                            options: [
                                "It's impossible for some people",
                                "It's only for young people",
                                "It can be challenging but worthwhile",
                                "It's not useful anymore"
                            ],
                            correct: "It can be challenging but worthwhile"
                        }
                    ]
                },
                {
                    title: "Healthy Eating Habits",
                    text: `Maintaining healthy eating habits is essential for our overall well-being. A balanced diet should include a variety of foods from different food groups. Fruits and vegetables provide important vitamins and minerals that keep our bodies functioning properly. Whole grains give us energy and fiber, while proteins from fish, chicken, or beans help build and repair our muscles. It's also important to drink plenty of water throughout the day to stay hydrated. On the other hand, we should limit our intake of sugary drinks, processed foods, and excessive salt. Eating regular meals at consistent times helps regulate our metabolism. Many nutritionists recommend eating breakfast every morning, as it gives us energy to start the day. Remember, healthy eating is not about strict diets or eliminating foods you love. It's about making better choices and finding a balance that works for you.`,
                    questions: [
                        {
                            question: "What do fruits and vegetables provide?",
                            options: [
                                "Only taste",
                                "Vitamins and minerals",
                                "Just water",
                                "Sugar"
                            ],
                            correct: "Vitamins and minerals"
                        },
                        {
                            question: "According to the text, why is breakfast important?",
                            options: [
                                "It helps you sleep",
                                "It gives energy to start the day",
                                "It makes you taller",
                                "It's cheap"
                            ],
                            correct: "It gives energy to start the day"
                        },
                        {
                            question: "What should we limit according to the text?",
                            options: [
                                "Water",
                                "Vegetables",
                                "Sugary drinks and processed foods",
                                "Exercise"
                            ],
                            correct: "Sugary drinks and processed foods"
                        }
                    ]
                }
            ],
            hard: [
                {
                    title: "Climate Change and Its Impact",
                    text: `Climate change represents one of the most pressing challenges facing humanity in the 21st century. Scientific evidence overwhelmingly indicates that global temperatures are rising due to increased greenhouse gas emissions, primarily from burning fossil fuels and deforestation. The consequences of this warming trend are far-reaching and potentially catastrophic. Rising sea levels threaten coastal communities, while extreme weather events such as hurricanes, droughts, and floods are becoming more frequent and severe. Ecosystems worldwide are being disrupted, with many species facing extinction as their habitats change faster than they can adapt. The agricultural sector is particularly vulnerable, as changing rainfall patterns and temperatures affect crop yields, potentially leading to food security issues. However, there is still hope. Transitioning to renewable energy sources, improving energy efficiency, and implementing sustainable practices in agriculture and industry can help mitigate these effects. International cooperation through agreements like the Paris Climate Accord demonstrates global commitment to addressing this crisis. Individual actions, such as reducing energy consumption and supporting environmentally responsible policies, also play a crucial role in combating climate change.`,
                    questions: [
                        {
                            question: "What is the primary cause of rising global temperatures?",
                            options: [
                                "Natural disasters",
                                "Greenhouse gas emissions from fossil fuels",
                                "Ocean currents",
                                "Solar activity"
                            ],
                            correct: "Greenhouse gas emissions from fossil fuels"
                        },
                        {
                            question: "How does climate change affect agriculture?",
                            options: [
                                "It makes farming easier",
                                "It has no effect",
                                "Changing patterns affect crop yields",
                                "It only affects animals"
                            ],
                            correct: "Changing patterns affect crop yields"
                        },
                        {
                            question: "What does the text suggest as solutions?",
                            options: [
                                "Doing nothing",
                                "Moving to other planets",
                                "Renewable energy and sustainable practices",
                                "Building more factories"
                            ],
                            correct: "Renewable energy and sustainable practices"
                        }
                    ]
                }
            ]
        };
    }

    // Get reading by level
    getReading(level) {
        this.currentLevel = level;
        const readings = this.readings[level];
        if (!readings || readings.length === 0) return null;

        // Random reading from the level
        this.currentReading = readings[Math.floor(Math.random() * readings.length)];
        return this.currentReading;
    }

    // Get current reading
    getCurrentReading() {
        return this.currentReading;
    }
}

// Reading UI Controller
class ReadingUI {
    constructor(readingManager, speechManager, vocabularyManager) {
        this.readingManager = readingManager;
        this.speechManager = speechManager;
        this.vocabularyManager = vocabularyManager;
        this.userAnswers = {};
        this.initEventListeners();
    }

    initEventListeners() {
        const levelSelect = document.getElementById('reading-level');
        if (levelSelect) {
            levelSelect.addEventListener('change', (e) => {
                this.loadReading(e.target.value);
            });
        }
    }

    loadReading(level) {
        const reading = this.readingManager.getReading(level);
        if (!reading) return;

        this.displayReading(reading);
        this.displayQuestions(reading.questions);
    }

    displayReading(reading) {
        const container = document.getElementById('reading-text');
        if (!container) return;

        container.innerHTML = '';

        // Title
        const title = document.createElement('h3');
        title.textContent = reading.title;
        title.style.marginBottom = 'var(--spacing-lg)';
        title.style.color = 'var(--color-primary)';
        container.appendChild(title);

        // Text with interactive words
        const paragraph = document.createElement('p');
        const words = reading.text.split(' ');

        words.forEach((word, index) => {
            const cleanWord = word.replace(/[.,!?;:]/g, '').toLowerCase();
            const punctuation = word.match(/[.,!?;:]/g);

            // Check if word is in vocabulary
            const vocabWord = this.vocabularyManager.allWords.find(
                w => w.word.toLowerCase() === cleanWord
            );

            if (vocabWord) {
                const span = document.createElement('span');
                span.className = 'highlight-word';
                span.textContent = word;
                span.dataset.word = vocabWord.word;
                span.addEventListener('click', (e) => this.showDictionary(e, vocabWord));
                paragraph.appendChild(span);
            } else {
                paragraph.appendChild(document.createTextNode(word));
            }

            if (index < words.length - 1) {
                paragraph.appendChild(document.createTextNode(' '));
            }
        });

        container.appendChild(paragraph);
    }

    displayQuestions(questions) {
        const container = document.getElementById('reading-questions');
        if (!container) return;

        container.innerHTML = '<h3 class="section-title">Câu hỏi kiểm tra hiểu</h3>';

        questions.forEach((q, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.style.marginBottom = 'var(--spacing-xl)';

            const questionText = document.createElement('p');
            questionText.textContent = `${index + 1}. ${q.question}`;
            questionText.style.fontWeight = 'var(--font-weight-medium)';
            questionText.style.marginBottom = 'var(--spacing-md)';
            questionDiv.appendChild(questionText);

            const optionsDiv = document.createElement('div');
            optionsDiv.style.display = 'flex';
            optionsDiv.style.flexDirection = 'column';
            optionsDiv.style.gap = 'var(--spacing-sm)';

            q.options.forEach(option => {
                const optionBtn = document.createElement('button');
                optionBtn.className = 'answer-option';
                optionBtn.textContent = option;
                optionBtn.addEventListener('click', () => {
                    this.selectAnswer(index, option, q.correct, optionBtn, optionsDiv);
                });
                optionsDiv.appendChild(optionBtn);
            });

            questionDiv.appendChild(optionsDiv);
            container.appendChild(questionDiv);
        });
    }

    selectAnswer(questionIndex, answer, correct, element, container) {
        // Prevent multiple answers
        if (this.userAnswers[questionIndex]) return;

        this.userAnswers[questionIndex] = answer;

        // Disable all options
        container.querySelectorAll('.answer-option').forEach(btn => {
            btn.style.pointerEvents = 'none';

            if (btn.textContent === correct) {
                btn.classList.add('correct');
            } else if (btn === element && answer !== correct) {
                btn.classList.add('incorrect');
            }
        });
    }

    showDictionary(event, word) {
        const tooltip = document.getElementById('dictionary-tooltip');
        if (!tooltip) return;

        tooltip.classList.remove('hidden');

        tooltip.querySelector('.tooltip-word').textContent = word.word;
        tooltip.querySelector('.tooltip-phonetic').textContent = word.phonetic;
        tooltip.querySelector('.tooltip-meaning').textContent = word.meaning;

        const audioBtn = tooltip.querySelector('.tooltip-audio');
        audioBtn.onclick = () => this.speechManager.speak(word.word);

        // Position tooltip
        const rect = event.target.getBoundingClientRect();
        tooltip.style.left = `${rect.left}px`;
        tooltip.style.top = `${rect.bottom + 10}px`;

        // Click outside to close
        const closeTooltip = (e) => {
            if (!tooltip.contains(e.target) && e.target !== event.target) {
                tooltip.classList.add('hidden');
                document.removeEventListener('click', closeTooltip);
            }
        };

        setTimeout(() => {
            document.addEventListener('click', closeTooltip);
        }, 100);
    }

    // Initialize
    init() {
        this.loadReading('medium');
    }
}

// Export for use in other modules
window.ReadingManager = ReadingManager;
window.ReadingUI = ReadingUI;
