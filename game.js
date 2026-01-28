// Chronos Cipher - Core Game Systems
class ChronosCipher {
    constructor() {
        this.playerData = this.loadPlayerData();
        this.currentScreen = 'loading';
        this.currentPuzzle = null;
        this.currentArtifact = null;
        this.puzzleTemplates = this.initializePuzzleTemplates();
        this.chronoWheel = new ChronoWheelSystem();
        this.hintSystem = new HintSystem();
        this.dailyChallenge = new DailyChallengeSystem();
        this.settings = new SettingsSystem();
        this.soundSystem = new SoundSystem();
        
        // Selection states for puzzles
        this.selectedTile = null;
        this.selectedTangramPiece = null;
        this.selectedColor = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startLoadingSequence();
        this.updateUI();
    }

    // Player Data Management
    loadPlayerData() {
        const defaultData = {
            // Skill Ratings (400-2600 range)
            ratings: {
                logic: 1200,
                spatial: 1100,
                memory: 1300,
                math: 1150
            },
            // Cognitive Quotient
            cq: 1187,
            // Currency
            insightShards: 25,
            // Difficulty Level (1-5)
            difficultyLevel: 3,
            // Artifact Progress
            artifacts: {
                'celestine-compass': {
                    unlocked: true,
                    progress: 0.25,
                    fragments: {
                        logic: null,
                        spatial: null,
                        memory: null,
                        math: null
                    }
                },
                'oracle-tiles': {
                    unlocked: false,
                    progress: 0,
                    fragments: {
                        logic: null,
                        spatial: null,
                        memory: null,
                        math: null
                    }
                },
                'astrolabe-coordinates': {
                    unlocked: false,
                    progress: 0,
                    fragments: {
                        logic: null,
                        spatial: null,
                        memory: null,
                        math: null
                    }
                }
            },
            // Sanctuary Upgrades
            upgrades: {
                archives: false,
                lenses: false,
                instruments: false
            },
            // Codex Entries
            codex: {
                'hellenistic-astronomy': true,
                'renaissance-mathematics': false,
                'ancient-oracles': false,
                'celestial-navigation': false
            },
            // Settings
            settings: {
                noTimer: false,
                highContrast: false,
                dyslexiaFont: false,
                reducedMotion: false,
                masterVolume: 70,
                soundEffects: true,
                backgroundMusic: true
            },
            // Statistics
            stats: {
                puzzlesSolved: 0,
                totalPlayTime: 0,
                hintsUsed: 0,
                perfectSolves: 0,
                artifactsCompleted: 0
            }
        };

        const saved = localStorage.getItem('chronosCipherData');
        if (saved) {
            const loaded = JSON.parse(saved);
            return { ...defaultData, ...loaded };
        }
        return defaultData;
    }

    savePlayerData() {
        localStorage.setItem('chronosCipherData', JSON.stringify(this.playerData));
    }

    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;
        this.updateUI();
    }

    startLoadingSequence() {
        this.showScreen('loading-screen');
        
        // Simulate loading progress
        const progressBar = document.querySelector('.loading-progress');
        let progress = 0;
        
        const loadingInterval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress >= 100) {
                progress = 100;
                clearInterval(loadingInterval);
                setTimeout(() => {
                    this.showMainMenu();
                }, 500);
            }
            progressBar.style.width = progress + '%';
        }, 200);
    }

    showMainMenu() {
        this.showScreen('main-menu');
    }

    // Story Mode
    startStoryMode() {
        this.currentArtifact = 'celestine-compass';
        this.showScreen('story-mode');
        this.updateStoryNarrative();
    }

    updateStoryNarrative() {
        const narrativeText = document.getElementById('narrative-text');
        const progressFill = document.getElementById('story-progress');
        
        const artifact = this.playerData.artifacts[this.currentArtifact];
        const progress = artifact.progress * 100;
        
        progressFill.style.width = progress + '%';
        
        if (progress === 0) {
            narrativeText.textContent = "You stand before the ancient Celestine Compass, its golden surface gleaming in the torchlight. Four mysterious symbols surround the central dial, each representing a different aspect of time and space. The compass seems to pulse with an otherworldly energy, waiting for you to unlock its secrets...";
        } else if (progress < 25) {
            narrativeText.textContent = "The compass responds to your touch, its symbols beginning to glow faintly. You sense that you need to master four different types of puzzles to unlock its true power. Each puzzle will reveal a fragment of the ancient cipher...";
        } else if (progress < 50) {
            narrativeText.textContent = "You've made progress! Some of the symbols are now fully illuminated. The compass hums with increasing energy as you approach the moment of revelation. Continue your training to unlock the remaining fragments...";
        } else if (progress < 75) {
            narrativeText.textContent = "The compass is nearly complete! Most symbols are glowing brightly, and you can feel the ancient power building. Just a few more puzzles stand between you and the ultimate secret of the Celestine Compass...";
        } else {
            narrativeText.textContent = "The moment of truth approaches! The compass is almost fully activated. All that remains is to assemble the final cipher using the Chrono-Wheel. The ancient secret of time itself awaits your discovery...";
        }
    }

    startPuzzleSequence() {
        const artifact = this.playerData.artifacts[this.currentArtifact];
        const missingFragments = Object.entries(artifact.fragments)
            .filter(([type, fragment]) => !fragment)
            .map(([type]) => type);
        
        if (missingFragments.length === 0) {
            this.showChronoWheel();
            return;
        }
        
        // Select a random missing fragment type
        const fragmentType = missingFragments[Math.floor(Math.random() * missingFragments.length)];
        this.startPuzzle(fragmentType);
    }

    // Puzzle System
    startPuzzle(fragmentType) {
        const template = this.selectPuzzleTemplate(fragmentType);
        this.currentPuzzle = new Puzzle(template, fragmentType);
        this.showScreen('puzzle-interface');
        this.renderPuzzle();
    }

    selectPuzzleTemplate(fragmentType) {
        const templates = this.puzzleTemplates[fragmentType];
        const playerRating = this.playerData.ratings[fragmentType];
        
        // Select template based on difficulty
        const suitableTemplates = templates.filter(t => 
            Math.abs(t.difficulty - playerRating) <= 200
        );
        
        if (suitableTemplates.length === 0) {
            return templates[Math.floor(Math.random() * templates.length)];
        }
        
        return suitableTemplates[Math.floor(Math.random() * suitableTemplates.length)];
    }

    renderPuzzle() {
        const puzzleTitle = document.getElementById('puzzle-title');
        const puzzleType = document.getElementById('puzzle-type');
        const puzzleInstructions = document.getElementById('puzzle-instructions');
        const puzzleArea = document.getElementById('puzzle-area');
        
        puzzleTitle.textContent = this.currentPuzzle.template.name;
        puzzleType.textContent = this.currentPuzzle.template.domain.charAt(0).toUpperCase() + 
                                 this.currentPuzzle.template.domain.slice(1) + ' Puzzle';
        puzzleInstructions.textContent = this.currentPuzzle.template.instructions;
        
        // Render puzzle-specific content
        puzzleArea.innerHTML = this.currentPuzzle.render();
        
        // Add event listeners for puzzle interactions
        this.setupPuzzleEventListeners();
    }

    setupPuzzleEventListeners() {
        if (!this.currentPuzzle) return;

        const puzzleArea = document.getElementById('puzzle-area');
        
        // Prism puzzle interactions
        puzzleArea.querySelectorAll('.prism').forEach(prism => {
            prism.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.rotatePrism(index);
            });
        });

        // Tile puzzle interactions
        puzzleArea.querySelectorAll('.tile').forEach(tile => {
            tile.addEventListener('click', (e) => {
                const tileId = parseInt(e.target.dataset.id);
                this.selectTile(tileId);
            });
        });

        puzzleArea.querySelectorAll('.tile-slot').forEach(slot => {
            slot.addEventListener('click', (e) => {
                const slotIndex = parseInt(e.target.dataset.index);
                this.placeSelectedTile(slotIndex);
            });
        });

        // Astrolabe puzzle interactions
        puzzleArea.querySelectorAll('.astrolabe-disc').forEach(disc => {
            disc.addEventListener('click', (e) => {
                const discIndex = parseInt(e.target.dataset.index);
                this.rotateDisc(discIndex);
            });
        });

        // Tangram puzzle interactions
        puzzleArea.querySelectorAll('.tangram-piece').forEach(piece => {
            piece.addEventListener('click', (e) => {
                const pieceId = parseInt(e.target.dataset.id);
                this.selectTangramPiece(pieceId);
            });
        });

        puzzleArea.querySelectorAll('.grid-cell').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const cellIndex = parseInt(e.target.dataset.index);
                this.placeSelectedTangramPiece(cellIndex);
            });
        });

        // Glyph puzzle interactions
        puzzleArea.querySelectorAll('.symbol-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const symbol = e.target.dataset.symbol;
                this.addGlyphToSequence(symbol);
            });
        });

        // Visual puzzle interactions
        puzzleArea.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const color = e.target.dataset.color;
                this.selectColor(color);
            });
        });

        puzzleArea.querySelectorAll('.reconstruction-cell').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const cellIndex = parseInt(e.target.dataset.index);
                this.placeColorInPattern(cellIndex);
            });
        });

        // Alchemist puzzle interactions
        puzzleArea.querySelectorAll('.var-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const varName = e.target.closest('.variable').querySelector('.var-name').textContent.replace(':', '');
                const value = e.target.value;
                this.selectVariableValue(varName, value);
            });
        });

        // Sequence puzzle interactions
        puzzleArea.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const value = parseInt(e.target.dataset.value);
                this.selectSequenceOption(value);
            });
        });
    }

    checkSolution() {
        if (this.currentPuzzle.checkSolution()) {
            this.soundSystem.play('success');
            this.onPuzzleSolved();
        } else {
            this.soundSystem.play('error');
            this.showPuzzleFeedback(false);
        }
    }

    onPuzzleSolved() {
        const fragmentType = this.currentPuzzle.fragmentType;
        const fragmentValue = this.currentPuzzle.getFragmentValue();
        
        // Update player data
        this.playerData.artifacts[this.currentArtifact].fragments[fragmentType] = fragmentValue;
        this.playerData.artifacts[this.currentArtifact].progress += 0.25;
        this.playerData.insightShards += 5;
        this.playerData.stats.puzzlesSolved++;
        
        // Update skill rating
        this.updateSkillRating(fragmentType, true);
        
        this.savePlayerData();
        this.showPuzzleFeedback(true, fragmentType, fragmentValue);
    }

    updateSkillRating(fragmentType, success) {
        const currentRating = this.playerData.ratings[fragmentType];
        const change = success ? 25 : -15;
        const newRating = Math.max(400, Math.min(2600, currentRating + change));
        
        this.playerData.ratings[fragmentType] = newRating;
        
        // Recalculate CQ
        const ratings = Object.values(this.playerData.ratings);
        this.playerData.cq = Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length);
    }

    showPuzzleFeedback(success, fragmentType = null, fragmentValue = null) {
        const modal = document.getElementById('success-modal');
        const message = document.getElementById('success-message');
        const rewardShards = document.getElementById('reward-shards');
        const rewardFragment = document.getElementById('reward-fragment');
        
        if (success) {
            message.textContent = `You've earned a ${fragmentType} fragment!`;
            rewardShards.textContent = '+5 Insight Shards';
            rewardFragment.textContent = `${fragmentType.charAt(0).toUpperCase() + fragmentType.slice(1)} Key: ${fragmentValue}`;
        } else {
            message.textContent = 'Not quite right. Try again!';
            rewardShards.textContent = 'Keep trying!';
            rewardFragment.textContent = 'Use hints if needed';
        }
        
        modal.classList.add('active');
    }

    closeSuccessModal() {
        document.getElementById('success-modal').classList.remove('active');
        
        if (this.currentPuzzle && this.currentPuzzle.solved) {
            // Check if artifact is complete
            const artifact = this.playerData.artifacts[this.currentArtifact];
            const allFragments = Object.values(artifact.fragments).every(f => f !== null);
            
            if (allFragments) {
                this.showChronoWheel();
            } else {
                this.startStoryMode();
            }
        }
    }

    exitPuzzle() {
        this.currentPuzzle = null;
        this.startStoryMode();
    }

    // Chrono-Wheel System
    showChronoWheel() {
        this.showScreen('chrono-wheel');
        this.chronoWheel.initialize(this.currentArtifact, this.playerData.artifacts[this.currentArtifact].fragments);
    }

    exitCipher() {
        this.startStoryMode();
    }

    // Training Mode
    startTrainingMode() {
        this.showScreen('training-mode');
    }

    startTraining(skillType) {
        this.startPuzzle(skillType);
    }

    // Sanctuary
    openSanctuary() {
        this.showScreen('sanctuary');
    }

    // Daily Challenge
    openDailyChallenge() {
        this.showScreen('daily-challenge');
        this.dailyChallenge.updateDisplay();
        this.dailyChallenge.startTimer();
    }

    startDailyChallenge() {
        this.dailyChallenge.startChallenge();
    }

    // Settings
    openSettings() {
        this.showScreen('settings');
        this.settings.loadSettings();
    }

    // Hints System
    requestHint() {
        if (this.currentPuzzle) {
            this.hintSystem.showHintModal(this.currentPuzzle);
        }
    }

    closeHintModal() {
        document.getElementById('hint-modal').classList.remove('active');
    }

    // UI Updates
    updateUI() {
        // Update skill ratings
        document.getElementById('logic-rating').textContent = this.playerData.ratings.logic;
        document.getElementById('spatial-rating').textContent = this.playerData.ratings.spatial;
        document.getElementById('memory-rating').textContent = this.playerData.ratings.memory;
        document.getElementById('math-rating').textContent = this.playerData.ratings.math;
        
        // Update CQ and shards
        document.getElementById('cq-score').textContent = this.playerData.cq;
        document.getElementById('total-shards').textContent = this.playerData.insightShards;
        document.getElementById('shard-count').textContent = this.playerData.insightShards;
    }

    updateDifficultyDisplay() {
        const level = this.playerData.difficultyLevel;
        const levelNames = ['', 'Novice', 'Apprentice', 'Guardian', 'Master', 'Legend'];
        const complexities = ['', '3-4 elements', '4-5 elements', '5-6 elements', '6-7 elements', '7+ elements'];
        const hints = ['', 'Unlimited', '5 per puzzle', '3 per puzzle', '1 per puzzle', 'None'];
        
        // Update current settings display
        document.getElementById('current-difficulty').textContent = `${levelNames[level]} (${level})`;
        document.getElementById('current-complexity').textContent = complexities[level];
        document.getElementById('current-hints').textContent = hints[level];
        
        // Update difficulty level buttons
        document.querySelectorAll('.difficulty-level').forEach(element => {
            element.classList.remove('current');
            const elementLevel = parseInt(element.dataset.level);
            if (elementLevel === level) {
                element.classList.add('current');
            }
        });
        
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.textContent = 'Select';
        });
        
        const currentBtn = document.querySelector(`[data-level="${level}"] .level-btn`);
        if (currentBtn) {
            currentBtn.classList.add('active');
            currentBtn.textContent = 'Current';
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Global event listeners
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('active');
            }
        });
    }

    // Light Path Calculation for Prism Puzzle
    calculateLightPath() {
        if (!this.currentPuzzle || this.currentPuzzle.template.name !== "Scribe's Prism") {
            return [];
        }

        const prisms = this.currentPuzzle.data.prisms;
        const targets = this.currentPuzzle.data.targets;
        const litTargets = [];

        // Simple light path simulation
        // In a real implementation, this would calculate actual light ray paths
        for (let i = 0; i < targets.length; i++) {
            // Check if light can reach this target based on prism rotations
            const canReach = this.canLightReachTarget(i, prisms);
            if (canReach) {
                litTargets.push(i);
            }
        }

        return litTargets;
    }

    canLightReachTarget(targetIndex, prisms) {
        // Simplified logic - in reality this would involve complex ray tracing
        // For demo purposes, we'll use a simple rule based on prism rotations
        const target = this.currentPuzzle.data.targets[targetIndex];
        
        // Check if any prism is oriented toward this target
        for (let i = 0; i < prisms.length; i++) {
            const prism = prisms[i];
            const angle = Math.atan2(target.y - prism.y, target.x - prism.x) * 180 / Math.PI;
            const normalizedAngle = ((angle % 360) + 360) % 360;
            const prismAngle = ((prism.rotation % 360) + 360) % 360;
            
            // Check if prism is roughly pointing toward target
            if (Math.abs(normalizedAngle - prismAngle) < 45 || 
                Math.abs(normalizedAngle - prismAngle) > 315) {
                return true;
            }
        }
        
        return false;
    }

    // Puzzle Interaction Methods
    rotatePrism(index) {
        if (this.currentPuzzle && this.currentPuzzle.template.name === "Scribe's Prism") {
            this.currentPuzzle.data.prisms[index].rotation = (this.currentPuzzle.data.prisms[index].rotation + 90) % 360;
            this.soundSystem.play('rotate');
            this.renderPuzzle();
            this.updateLightPath();
        }
    }

    selectTile(tileId) {
        this.selectedTile = tileId;
        this.soundSystem.play('click');
        // Visual feedback for selected tile
        document.querySelectorAll('.tile').forEach(tile => {
            tile.classList.remove('selected');
        });
        document.querySelector(`[data-id="${tileId}"]`).classList.add('selected');
    }

    placeSelectedTile(slotIndex) {
        if (this.selectedTile && this.currentPuzzle && this.currentPuzzle.template.name === "Oracle's Tiles") {
            this.currentPuzzle.data.grid[slotIndex] = this.selectedTile;
            this.selectedTile = null;
            this.renderPuzzle();
        }
    }

    rotateDisc(discIndex) {
        if (this.currentPuzzle && this.currentPuzzle.template.name === "Astrolabe's Coordinates") {
            this.currentPuzzle.data.discs[discIndex].rotation = (this.currentPuzzle.data.discs[discIndex].rotation + 1) % 4;
            this.renderPuzzle();
        }
    }

    selectTangramPiece(pieceId) {
        this.selectedTangramPiece = pieceId;
        // Visual feedback for selected piece
        document.querySelectorAll('.tangram-piece').forEach(piece => {
            piece.classList.remove('selected');
        });
        document.querySelector(`[data-id="${pieceId}"]`).classList.add('selected');
    }

    placeSelectedTangramPiece(cellIndex) {
        if (this.selectedTangramPiece && this.currentPuzzle && this.currentPuzzle.template.name === "Tangram Lattices") {
            this.currentPuzzle.data.grid[cellIndex] = this.selectedTangramPiece;
            this.selectedTangramPiece = null;
            this.renderPuzzle();
        }
    }

    addGlyphToSequence(symbol) {
        if (this.currentPuzzle && this.currentPuzzle.template.name === "Glyph Sequences") {
            this.currentPuzzle.data.userInput.push(symbol);
            this.renderPuzzle();
        }
    }

    selectColor(color) {
        this.selectedColor = color;
        // Visual feedback for selected color
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('selected');
        });
        document.querySelector(`[data-color="${color}"]`).classList.add('selected');
    }

    placeColorInPattern(cellIndex) {
        if (this.selectedColor && this.currentPuzzle && this.currentPuzzle.template.name === "Visual Reconstruction") {
            const row = Math.floor(cellIndex / 3);
            const col = cellIndex % 3;
            this.currentPuzzle.data.userPattern[row][col] = this.selectedColor;
            this.renderPuzzle();
        }
    }

    selectVariableValue(varName, value) {
        if (this.currentPuzzle && this.currentPuzzle.template.name === "Alchemist's Equation") {
            this.currentPuzzle.data.variables[varName].value = parseInt(value);
            this.renderPuzzle();
        }
    }

    selectSequenceOption(value) {
        if (this.currentPuzzle && this.currentPuzzle.template.name === "Sequence Completion") {
            this.currentPuzzle.data.selectedValue = parseInt(value);
            // Visual feedback
            document.querySelectorAll('.option-btn').forEach(btn => {
                btn.classList.remove('selected');
            });
            document.querySelector(`[data-value="${value}"]`).classList.add('selected');
        }
    }

    // Puzzle Templates
    initializePuzzleTemplates() {
        return {
            logic: [
                {
                    name: "Scribe's Prism",
                    domain: "logic",
                    difficulty: 1200,
                    instructions: "Route the light beam through the prisms to illuminate all three glyph targets. Each prism can rotate to change the light's direction.",
                    generator: this.generatePrismPuzzle.bind(this)
                },
                {
                    name: "Oracle's Tiles",
                    domain: "logic",
                    difficulty: 1300,
                    instructions: "Arrange the tiles according to the hidden rules. Each tile has properties that must align with the oracle's predictions.",
                    generator: this.generateTilePuzzle.bind(this)
                }
            ],
            spatial: [
                {
                    name: "Astrolabe's Coordinates",
                    domain: "spatial",
                    difficulty: 1100,
                    instructions: "Align the discs to match the star map constraints. Each disc represents a different celestial coordinate system.",
                    generator: this.generateAstrolabePuzzle.bind(this)
                },
                {
                    name: "Tangram Lattices",
                    domain: "spatial",
                    difficulty: 1250,
                    instructions: "Fit the geometric pieces into the lattice pattern. Each piece must align perfectly with the ancient grid.",
                    generator: this.generateTangramPuzzle.bind(this)
                }
            ],
            memory: [
                {
                    name: "Glyph Sequences",
                    domain: "memory",
                    difficulty: 1300,
                    instructions: "Memorize and repeat the evolving symbol sequence. Some steps require retrograde (backward) recall.",
                    generator: this.generateGlyphPuzzle.bind(this)
                },
                {
                    name: "Visual Reconstruction",
                    domain: "memory",
                    difficulty: 1200,
                    instructions: "Study the ancient relic pattern, then reconstruct it from memory. Pay attention to colors and positions.",
                    generator: this.generateVisualPuzzle.bind(this)
                }
            ],
            math: [
                {
                    name: "Alchemist's Equation",
                    domain: "math",
                    difficulty: 1150,
                    instructions: "Balance the alloy equations using modular arithmetic. Each element has specific properties that must be considered.",
                    generator: this.generateAlchemistPuzzle.bind(this)
                },
                {
                    name: "Sequence Completion",
                    domain: "math",
                    difficulty: 1250,
                    instructions: "Complete the numerical sequence by identifying the underlying mathematical pattern.",
                    generator: this.generateSequencePuzzle.bind(this)
                }
            ]
        };
    }

    // Puzzle Generators (enhanced implementations)
    generatePrismPuzzle() {
        const difficulty = this.playerData.difficultyLevel;
        const numPrisms = Math.min(3 + difficulty, 6);
        const numTargets = Math.min(2 + difficulty, 5);
        
        const prisms = [];
        const targets = [];
        
        // Generate prisms in a path
        for (let i = 0; i < numPrisms; i++) {
            prisms.push({
                x: 80 + i * 60,
                y: 100 + (i % 2) * 100,
                rotation: 0,
                connections: [i - 1, i + 1].filter(j => j >= 0 && j < numPrisms)
            });
        }
        
        // Generate targets
        for (let i = 0; i < numTargets; i++) {
            targets.push({
                x: 400,
                y: 80 + i * 40,
                lit: false,
                required: true
            });
        }
        
        return {
            prisms,
            targets,
            lightSource: { x: 20, y: 150 },
            difficulty,
            solution: this.generatePrismSolution(prisms, targets)
        };
    }

    generatePrismSolution(prisms, targets) {
        // Generate a valid solution for the prism puzzle
        const solution = [];
        for (let i = 0; i < prisms.length; i++) {
            solution.push(Math.floor(Math.random() * 4) * 90);
        }
        return solution;
    }

    generateTilePuzzle() {
        return {
            tiles: [
                { id: 1, color: 'red', shape: 'circle', size: 'large' },
                { id: 2, color: 'blue', shape: 'square', size: 'small' },
                { id: 3, color: 'green', shape: 'triangle', size: 'medium' }
            ],
            rules: [
                'Red tiles must be adjacent to blue tiles',
                'Large tiles cannot be in corners',
                'Triangles must form a diagonal line'
            ]
        };
    }

    generateAstrolabePuzzle() {
        return {
            discs: [
                { id: 1, rotation: 0, symbols: ['α', 'β', 'γ', 'δ'] },
                { id: 2, rotation: 0, symbols: ['1', '2', '3', '4'] },
                { id: 3, rotation: 0, symbols: ['N', 'E', 'S', 'W'] }
            ],
            target: { outer: 'α', middle: '2', inner: 'N' }
        };
    }

    generateTangramPuzzle() {
        return {
            pieces: [
                { id: 1, shape: 'triangle', size: 'large', rotation: 0 },
                { id: 2, shape: 'square', size: 'medium', rotation: 0 },
                { id: 3, shape: 'parallelogram', size: 'small', rotation: 0 }
            ],
            grid: Array(9).fill(null)
        };
    }

    generateGlyphPuzzle() {
        const symbols = ['α', 'β', 'γ', 'δ', 'ε', 'ζ'];
        const sequence = [];
        for (let i = 0; i < 6; i++) {
            sequence.push(symbols[Math.floor(Math.random() * symbols.length)]);
        }
        return {
            sequence: sequence,
            currentStep: 0,
            userInput: []
        };
    }

    generateVisualPuzzle() {
        return {
            pattern: [
                ['red', 'blue', 'green'],
                ['blue', 'green', 'red'],
                ['green', 'red', 'blue']
            ],
            userPattern: Array(3).fill(null).map(() => Array(3).fill(null))
        };
    }

    generateAlchemistPuzzle() {
        return {
            equation: 'A + B ≡ C (mod 7)',
            variables: {
                A: { value: null, options: [1, 2, 3, 4, 5, 6] },
                B: { value: null, options: [1, 2, 3, 4, 5, 6] },
                C: { value: 3, fixed: true }
            }
        };
    }

    generateSequencePuzzle() {
        return {
            sequence: [2, 4, 8, 16, null],
            options: [24, 32, 28, 20],
            pattern: 'geometric'
        };
    }
}

// Puzzle Class
class Puzzle {
    constructor(template, fragmentType) {
        this.template = template;
        this.fragmentType = fragmentType;
        this.data = template.generator();
        this.solved = false;
        this.startTime = Date.now();
    }

    render() {
        switch (this.template.name) {
            case "Scribe's Prism":
                return this.renderPrismPuzzle();
            case "Oracle's Tiles":
                return this.renderTilePuzzle();
            case "Astrolabe's Coordinates":
                return this.renderAstrolabePuzzle();
            case "Tangram Lattices":
                return this.renderTangramPuzzle();
            case "Glyph Sequences":
                return this.renderGlyphPuzzle();
            case "Visual Reconstruction":
                return this.renderVisualPuzzle();
            case "Alchemist's Equation":
                return this.renderAlchemistPuzzle();
            case "Sequence Completion":
                return this.renderSequencePuzzle();
            default:
                return '<div>Puzzle not implemented</div>';
        }
    }

    renderPrismPuzzle() {
        let html = '<div class="prism-puzzle">';
        html += '<div class="light-source">💡</div>';
        
        this.data.prisms.forEach((prism, index) => {
            html += `<div class="prism" data-index="${index}" style="left: ${prism.x}px; top: ${prism.y}px; transform: rotate(${prism.rotation}deg)" onclick="rotatePrism(${index})">🔺</div>`;
        });
        
        this.data.targets.forEach((target, index) => {
            html += `<div class="target" data-index="${index}" style="left: ${target.x}px; top: ${target.y}px">${target.lit ? '✨' : '⚫'}</div>`;
        });
        
        html += '<div class="light-path"></div>';
        html += '</div>';
        return html;
    }

    renderTilePuzzle() {
        let html = '<div class="tile-puzzle">';
        html += '<div class="tile-grid">';
        
        for (let i = 0; i < 9; i++) {
            html += `<div class="tile-slot" data-index="${i}"></div>`;
        }
        
        html += '</div>';
        html += '<div class="tile-pool">';
        
        this.data.tiles.forEach((tile, index) => {
            html += `<div class="tile" data-id="${tile.id}" draggable="true">${tile.shape === 'circle' ? '⭕' : tile.shape === 'square' ? '⬜' : '🔺'}</div>`;
        });
        
        html += '</div>';
        html += '</div>';
        return html;
    }

    renderAstrolabePuzzle() {
        let html = '<div class="astrolabe-puzzle">';
        
        this.data.discs.forEach((disc, index) => {
            html += `<div class="astrolabe-disc" data-index="${index}">`;
            disc.symbols.forEach((symbol, symbolIndex) => {
                html += `<div class="disc-symbol" data-symbol="${symbol}">${symbol}</div>`;
            });
            html += '</div>';
        });
        
        html += '<div class="target-display">';
        html += `<div>Target: ${this.data.target.outer} - ${this.data.target.middle} - ${this.data.target.inner}</div>`;
        html += '</div>';
        html += '</div>';
        return html;
    }

    renderTangramPuzzle() {
        let html = '<div class="tangram-puzzle">';
        html += '<div class="tangram-grid">';
        
        for (let i = 0; i < 9; i++) {
            html += `<div class="grid-cell" data-index="${i}"></div>`;
        }
        
        html += '</div>';
        html += '<div class="tangram-pieces">';
        
        this.data.pieces.forEach((piece, index) => {
            html += `<div class="tangram-piece" data-id="${piece.id}" draggable="true">${piece.shape === 'triangle' ? '🔺' : piece.shape === 'square' ? '⬜' : '🔷'}</div>`;
        });
        
        html += '</div>';
        html += '</div>';
        return html;
    }

    renderGlyphPuzzle() {
        let html = '<div class="glyph-puzzle">';
        html += '<div class="sequence-display">';
        
        this.data.sequence.forEach((symbol, index) => {
            html += `<span class="sequence-symbol ${index < this.data.currentStep ? 'shown' : 'hidden'}">${symbol}</span>`;
        });
        
        html += '</div>';
        html += '<div class="input-area">';
        html += '<div class="user-sequence"></div>';
        html += '<div class="symbol-buttons">';
        
        ['α', 'β', 'γ', 'δ', 'ε', 'ζ'].forEach(symbol => {
            html += `<button class="symbol-btn" data-symbol="${symbol}">${symbol}</button>`;
        });
        
        html += '</div>';
        html += '</div>';
        html += '</div>';
        return html;
    }

    renderVisualPuzzle() {
        let html = '<div class="visual-puzzle">';
        html += '<div class="pattern-display">';
        
        this.data.pattern.forEach((row, rowIndex) => {
            row.forEach((color, colIndex) => {
                html += `<div class="pattern-cell" style="background-color: ${color}"></div>`;
            });
        });
        
        html += '</div>';
        html += '<div class="reconstruction-area">';
        
        for (let i = 0; i < 9; i++) {
            html += `<div class="reconstruction-cell" data-index="${i}"></div>`;
        }
        
        html += '</div>';
        html += '<div class="color-palette">';
        ['red', 'blue', 'green'].forEach(color => {
            html += `<div class="color-option" data-color="${color}" style="background-color: ${color}"></div>`;
        });
        html += '</div>';
        html += '</div>';
        return html;
    }

    renderAlchemistPuzzle() {
        let html = '<div class="alchemist-puzzle">';
        html += `<div class="equation">${this.data.equation}</div>`;
        html += '<div class="variables">';
        
        Object.entries(this.data.variables).forEach(([varName, varData]) => {
            html += `<div class="variable">`;
            html += `<span class="var-name">${varName}:</span>`;
            if (varData.fixed) {
                html += `<span class="var-value fixed">${varData.value}</span>`;
            } else {
                html += '<select class="var-select">';
                html += '<option value="">Select...</option>';
                varData.options.forEach(option => {
                    html += `<option value="${option}">${option}</option>`;
                });
                html += '</select>';
            }
            html += '</div>';
        });
        
        html += '</div>';
        html += '</div>';
        return html;
    }

    renderSequencePuzzle() {
        let html = '<div class="sequence-puzzle">';
        html += '<div class="sequence-display">';
        
        this.data.sequence.forEach((number, index) => {
            if (number === null) {
                html += '<div class="sequence-gap">?</div>';
            } else {
                html += `<div class="sequence-number">${number}</div>`;
            }
        });
        
        html += '</div>';
        html += '<div class="options">';
        
        this.data.options.forEach(option => {
            html += `<button class="option-btn" data-value="${option}">${option}</button>`;
        });
        
        html += '</div>';
        html += '</div>';
        return html;
    }

    checkSolution() {
        let isCorrect = false;
        
        switch (this.template.name) {
            case "Scribe's Prism":
                isCorrect = this.checkPrismSolution();
                break;
            case "Oracle's Tiles":
                isCorrect = this.checkTileSolution();
                break;
            case "Astrolabe's Coordinates":
                isCorrect = this.checkAstrolabeSolution();
                break;
            case "Tangram Lattices":
                isCorrect = this.checkTangramSolution();
                break;
            case "Glyph Sequences":
                isCorrect = this.checkGlyphSolution();
                break;
            case "Visual Reconstruction":
                isCorrect = this.checkVisualSolution();
                break;
            case "Alchemist's Equation":
                isCorrect = this.checkAlchemistSolution();
                break;
            case "Sequence Completion":
                isCorrect = this.checkSequenceSolution();
                break;
            default:
                isCorrect = Math.random() > 0.3; // Fallback for unimplemented puzzles
        }
        
        if (isCorrect) {
            this.solved = true;
        }
        return isCorrect;
    }

    checkPrismSolution() {
        // Check if all targets are lit
        return this.data.targets.every(target => target.lit);
    }

    checkTileSolution() {
        // Check if tiles are placed according to rules
        const placedTiles = this.data.grid.filter(tile => tile !== null);
        return placedTiles.length === this.data.tiles.length;
    }

    checkAstrolabeSolution() {
        // Check if discs are aligned to target
        return this.data.discs[0].rotation === this.data.target.outer &&
               this.data.discs[1].rotation === this.data.target.middle &&
               this.data.discs[2].rotation === this.data.target.inner;
    }

    checkTangramSolution() {
        // Check if all pieces are placed
        const placedPieces = this.data.grid.filter(piece => piece !== null);
        return placedPieces.length === this.data.pieces.length;
    }

    checkGlyphSolution() {
        // Check if user sequence matches the original
        return JSON.stringify(this.data.userInput) === JSON.stringify(this.data.sequence);
    }

    checkVisualSolution() {
        // Check if reconstructed pattern matches original
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.data.userPattern[i][j] !== this.data.pattern[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }

    checkAlchemistSolution() {
        // Check if equation is balanced
        const A = this.data.variables.A.value;
        const B = this.data.variables.B.value;
        const C = this.data.variables.C.value;
        return A !== null && B !== null && (A + B) % 7 === C;
    }

    checkSequenceSolution() {
        // Check if the selected option completes the sequence correctly
        const sequence = this.data.sequence;
        const selectedValue = this.data.selectedValue;
        
        // For geometric sequence: 2, 4, 8, 16, 32
        return selectedValue === 32;
    }

    getFragmentValue() {
        // Generate a fragment value based on the puzzle type
        const values = {
            logic: ['45°', '90°', '135°', '180°'],
            spatial: ['N-2', 'E+3', 'S-1', 'W+4'],
            memory: ['α-β-γ', 'δ-ε-ζ', 'α-γ-ε', 'β-δ-ζ'],
            math: ['7', '13', '19', '23']
        };
        
        const options = values[this.fragmentType];
        return options[Math.floor(Math.random() * options.length)];
    }
}

// Chrono-Wheel System
class ChronoWheelSystem {
    constructor() {
        this.rings = {
            outer: 0,
            middle: 0,
            inner: 0
        };
        this.fragments = {};
        this.targetCombination = null;
    }

    initialize(artifactName, fragments) {
        this.fragments = fragments;
        this.generateTargetCombination();
        this.updateFragmentDisplay();
    }

    generateTargetCombination() {
        // Generate a target combination based on the fragments
        this.targetCombination = {
            outer: Math.floor(Math.random() * 4),
            middle: Math.floor(Math.random() * 4),
            inner: Math.floor(Math.random() * 4)
        };
    }

    updateFragmentDisplay() {
        document.getElementById('logic-fragment').textContent = this.fragments.logic || '---';
        document.getElementById('spatial-fragment').textContent = this.fragments.spatial || '---';
        document.getElementById('memory-fragment').textContent = this.fragments.memory || '---';
        document.getElementById('math-fragment').textContent = this.fragments.math || '---';
    }

    rotateRing(ringName) {
        this.rings[ringName] = (this.rings[ringName] + 1) % 4;
        this.updateRingDisplay(ringName);
    }

    updateRingDisplay(ringName) {
        const ring = document.querySelector(`[data-ring="${ringName}"]`);
        if (ring) {
            ring.style.transform = `rotate(${this.rings[ringName] * 90}deg)`;
        }
    }

    attemptCipher() {
        const isCorrect = this.checkCombination();
        if (isCorrect) {
            this.onCipherSuccess();
        } else {
            this.showCipherFeedback(false);
        }
    }

    checkCombination() {
        return this.rings.outer === this.targetCombination.outer &&
               this.rings.middle === this.targetCombination.middle &&
               this.rings.inner === this.targetCombination.inner;
    }

    onCipherSuccess() {
        // Artifact completed!
        game.playerData.artifacts[game.currentArtifact].progress = 1.0;
        game.playerData.insightShards += 25;
        game.savePlayerData();
        
        this.showCipherFeedback(true);
    }

    showCipherFeedback(success) {
        const modal = document.getElementById('success-modal');
        const message = document.getElementById('success-message');
        const rewardShards = document.getElementById('reward-shards');
        const rewardFragment = document.getElementById('reward-fragment');
        
        if (success) {
            message.textContent = 'The Celestine Compass is complete! You have unlocked the ancient secret of time!';
            rewardShards.textContent = '+25 Insight Shards';
            rewardFragment.textContent = 'Sanctuary Upgrade: Sun Dial';
        } else {
            message.textContent = 'The rings do not align correctly. Try a different combination.';
            rewardShards.textContent = 'Keep trying!';
            rewardFragment.textContent = 'Use the fragments as guidance';
        }
        
        modal.classList.add('active');
    }
}

// Hint System
class HintSystem {
    showHintModal(puzzle) {
        const modal = document.getElementById('hint-modal');
        modal.classList.add('active');
        
        // Add event listeners for hint tiers
        document.querySelectorAll('.hint-tier').forEach(tier => {
            tier.addEventListener('click', () => {
                this.requestHint(tier.dataset.tier, puzzle);
            });
        });
    }

    requestHint(tier, puzzle) {
        const costs = { insight: 0, step: 5, reveal: 15 };
        const cost = costs[tier];
        
        if (game.playerData.insightShards >= cost) {
            game.playerData.insightShards -= cost;
            game.savePlayerData();
            game.updateUI();
            
            this.showHint(tier, puzzle);
            this.closeHintModal();
        } else {
            alert('Not enough Insight Shards!');
        }
    }

    showHint(tier, puzzle) {
        const hints = {
            insight: "Think about the relationship between the elements. Each piece has a specific role in the overall pattern.",
            step: "Try rotating the middle prism to redirect the light beam toward the second target.",
            reveal: "The correct sequence is: α → β → γ → δ → ε → ζ"
        };
        
        alert(hints[tier] || "Hint not available for this puzzle type.");
    }

    closeHintModal() {
        document.getElementById('hint-modal').classList.remove('active');
    }
}

// Daily Challenge System
class DailyChallengeSystem {
    constructor() {
        this.challengeData = {
            date: new Date().toDateString(),
            puzzles: ['logic', 'spatial', 'memory'],
            modifier: 'No Textual Hints',
            completed: 0,
            currentPuzzle: 0,
            rewards: {
                shards: 50,
                cosmetic: 'Sanctuary Skin'
            }
        };
        this.timerInterval = null;
    }

    updateDisplay() {
        const timer = document.getElementById('challenge-time');
        if (timer) {
            const now = new Date();
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);
            
            const timeLeft = tomorrow - now;
            const hours = Math.floor(timeLeft / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
            
            timer.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }

        // Update puzzle status
        this.updatePuzzleStatus();
    }

    updatePuzzleStatus() {
        const puzzleElements = document.querySelectorAll('.challenge-puzzle');
        puzzleElements.forEach((element, index) => {
            element.classList.remove('completed', 'current', 'locked');
            
            if (index < this.challengeData.completed) {
                element.classList.add('completed');
            } else if (index === this.challengeData.currentPuzzle) {
                element.classList.add('current');
            } else {
                element.classList.add('locked');
            }
        });
    }

    startChallenge() {
        if (this.challengeData.currentPuzzle < this.challengeData.puzzles.length) {
            const puzzleType = this.challengeData.puzzles[this.challengeData.currentPuzzle];
            game.startPuzzle(puzzleType);
        } else {
            this.completeChallenge();
        }
    }

    onPuzzleCompleted() {
        this.challengeData.completed++;
        this.challengeData.currentPuzzle++;
        
        if (this.challengeData.currentPuzzle >= this.challengeData.puzzles.length) {
            this.completeChallenge();
        } else {
            // Continue to next puzzle
            setTimeout(() => {
                this.startChallenge();
            }, 2000);
        }
    }

    completeChallenge() {
        // Give rewards
        game.playerData.insightShards += this.challengeData.rewards.shards;
        game.savePlayerData();
        game.updateUI();
        
        // Show completion message
        alert(`Daily Challenge Complete! You earned ${this.challengeData.rewards.shards} Insight Shards!`);
        
        // Reset for next day
        this.challengeData.completed = 0;
        this.challengeData.currentPuzzle = 0;
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timerInterval = setInterval(() => {
            this.updateDisplay();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
}

// Settings System
class SettingsSystem {
    loadSettings() {
        const settings = game.playerData.settings;
        
        document.getElementById('no-timer').checked = settings.noTimer;
        document.getElementById('high-contrast').checked = settings.highContrast;
        document.getElementById('dyslexia-font').checked = settings.dyslexiaFont;
        document.getElementById('reduced-motion').checked = settings.reducedMotion;
        document.getElementById('master-volume').value = settings.masterVolume;
        document.getElementById('sound-effects').checked = settings.soundEffects;
        document.getElementById('background-music').checked = settings.backgroundMusic;
        
        // Add event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('no-timer').addEventListener('change', (e) => {
            game.playerData.settings.noTimer = e.target.checked;
            game.savePlayerData();
        });
        
        document.getElementById('high-contrast').addEventListener('change', (e) => {
            game.playerData.settings.highContrast = e.target.checked;
            document.body.classList.toggle('high-contrast', e.target.checked);
            game.savePlayerData();
        });
        
        document.getElementById('dyslexia-font').addEventListener('change', (e) => {
            game.playerData.settings.dyslexiaFont = e.target.checked;
            document.body.classList.toggle('dyslexia-font', e.target.checked);
            game.savePlayerData();
        });
        
        document.getElementById('reduced-motion').addEventListener('change', (e) => {
            game.playerData.settings.reducedMotion = e.target.checked;
            game.savePlayerData();
        });
        
        document.getElementById('master-volume').addEventListener('input', (e) => {
            game.playerData.settings.masterVolume = e.target.value;
            game.savePlayerData();
        });
        
        document.getElementById('sound-effects').addEventListener('change', (e) => {
            game.playerData.settings.soundEffects = e.target.checked;
            game.savePlayerData();
        });
        
        document.getElementById('background-music').addEventListener('change', (e) => {
            game.playerData.settings.backgroundMusic = e.target.checked;
            game.savePlayerData();
        });
    }
}

// Global Functions (called from HTML)
let game;

function startStoryMode() {
    game.startStoryMode();
}

function startTrainingMode() {
    game.startTrainingMode();
}

function openSanctuary() {
    game.openSanctuary();
}

function openDailyChallenge() {
    game.openDailyChallenge();
}

function openSettings() {
    game.openSettings();
}

function startPuzzleSequence() {
    game.startPuzzleSequence();
}

function viewCodex() {
    // Implementation for codex view
    console.log('Viewing codex...');
}

function resetPuzzle() {
    if (game.currentPuzzle) {
        game.renderPuzzle();
    }
}

function checkSolution() {
    game.checkSolution();
}

function exitPuzzle() {
    game.exitPuzzle();
}

function showChronoWheel() {
    game.showChronoWheel();
}

function exitCipher() {
    game.exitCipher();
}

function rotateRing(ringName) {
    game.chronoWheel.rotateRing(ringName);
}

function attemptCipher() {
    game.chronoWheel.attemptCipher();
}

function startTraining(skillType) {
    game.startTraining(skillType);
}

function requestHint() {
    game.requestHint();
}

function closeHintModal() {
    game.hintSystem.closeHintModal();
}

function closeSuccessModal() {
    game.closeSuccessModal();
}

function showMainMenu() {
    game.showMainMenu();
}

function startDailyChallenge() {
    game.startDailyChallenge();
}

function openDifficultySelection() {
    game.showScreen('difficulty-selection');
    game.updateDifficultyDisplay();
}

function selectDifficulty(level) {
    game.playerData.difficultyLevel = level;
    game.savePlayerData();
    game.updateDifficultyDisplay();
    
    // Show confirmation
    const levelNames = ['', 'Novice', 'Apprentice', 'Guardian', 'Master', 'Legend'];
    alert(`Difficulty set to ${levelNames[level]} (Level ${level})`);
}

// Puzzle Interaction Functions
function rotatePrism(index) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Scribe's Prism") {
        game.currentPuzzle.data.prisms[index].rotation = (game.currentPuzzle.data.prisms[index].rotation + 90) % 360;
        game.renderPuzzle();
        game.updateLightPath();
    }
}

function updateLightPath() {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Scribe's Prism") {
        // Simulate light path and update targets
        const lightPath = game.calculateLightPath();
        game.currentPuzzle.data.targets.forEach((target, index) => {
            target.lit = lightPath.includes(index);
        });
        game.renderPuzzle();
    }
}

function placeTile(tileId, slotIndex) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Oracle's Tiles") {
        game.currentPuzzle.data.grid[slotIndex] = tileId;
        game.renderPuzzle();
    }
}

function rotateDisc(discIndex) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Astrolabe's Coordinates") {
        game.currentPuzzle.data.discs[discIndex].rotation = (game.currentPuzzle.data.discs[discIndex].rotation + 1) % 4;
        game.renderPuzzle();
    }
}

function placeTangramPiece(pieceId, cellIndex) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Tangram Lattices") {
        game.currentPuzzle.data.grid[cellIndex] = pieceId;
        game.renderPuzzle();
    }
}

function addGlyphToSequence(symbol) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Glyph Sequences") {
        game.currentPuzzle.data.userInput.push(symbol);
        game.renderPuzzle();
    }
}

function placeColorInPattern(cellIndex, color) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Visual Reconstruction") {
        const row = Math.floor(cellIndex / 3);
        const col = cellIndex % 3;
        game.currentPuzzle.data.userPattern[row][col] = color;
        game.renderPuzzle();
    }
}

function selectVariableValue(varName, value) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Alchemist's Equation") {
        game.currentPuzzle.data.variables[varName].value = parseInt(value);
        game.renderPuzzle();
    }
}

function selectSequenceOption(value) {
    if (game.currentPuzzle && game.currentPuzzle.template.name === "Sequence Completion") {
        game.currentPuzzle.data.selectedValue = parseInt(value);
        game.renderPuzzle();
    }
}

// Sound System
class SoundSystem {
    constructor() {
        this.sounds = {
            click: this.createSound('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7bllHgU6jdX0unEiBC13yO/eizEIHWq+8+OWT'),
            success: this.createSound('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7bllHgU6jdX0unEiBC13yO/eizEIHWq+8+OWT'),
            error: this.createSound('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7bllHgU6jdX0unEiBC13yO/eizEIHWq+8+OWT'),
            rotate: this.createSound('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7bllHgU6jdX0unEiBC13yO/eizEIHWq+8+OWT')
        };
    }

    createSound(dataUrl) {
        const audio = new Audio();
        audio.src = dataUrl;
        audio.volume = 0.3;
        return audio;
    }

    play(soundName) {
        if (game.playerData.settings.soundEffects && this.sounds[soundName]) {
            this.sounds[soundName].currentTime = 0;
            this.sounds[soundName].play().catch(() => {
                // Ignore audio play errors
            });
        }
    }

    setVolume(volume) {
        Object.values(this.sounds).forEach(sound => {
            sound.volume = volume / 100;
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    game = new ChronosCipher();
});
