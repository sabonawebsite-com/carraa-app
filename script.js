document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const themeBtn = document.getElementById('themeBtn');
    const numbersContainer = document.getElementById('numbers');
    const bonusContainer = document.getElementById('bonus');
    const quickPickBtn = document.getElementById('quickPickBtn');
    const generateBtn = document.getElementById('generateBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    const numberGrid = document.getElementById('numberGrid');
    const selectedNumbersDisplay = document.getElementById('selectedNumbers');
    
    const searchTicketInput = document.getElementById('searchTicket');
    
    const winningNumbersDisplay = document.getElementById('winningNumbers');
    const winningBonusDisplay = document.getElementById('winningBonus');
    const checkPrizeBtn = document.getElementById('checkPrizeBtn');
    const resultDisplay = document.getElementById('result');
    
    // Stats Elements
    const totalTicketsEl = document.getElementById('totalTickets');
    const totalWinsEl = document.getElementById('totalWins');
    const totalLossesEl = document.getElementById('totalLosses');
    const jackpotsEl = document.getElementById('jackpots');
    const winRateEl = document.getElementById('winRate');
    
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    
    // Sounds
    const winSound = document.getElementById('winSound');
    const loseSound = document.getElementById('loseSound');

    // --- Application State ---
    const MAX_NUMBERS = 5;
    const REQUIRED_SELECTION = 2;
    
    let userSelectedNumbers = [];
    let currentGeneratedNumbers = [];
    let currentBonusBall = null;
    let winningNumbers = [];
    let winningBonusBall = null;
    
    let history = [];
    let stats = {
        totalTickets: 0,
        totalWins: 0,
        totalLosses: 0,
        jackpots: 0
    };

    // --- Helper Functions ---
    // Generate 'count' unique random numbers between min and max
    function generateRandomNumbers(count, min = 1, max = MAX_NUMBERS) {
        const nums = new Set();
        while (nums.size < count) {
            nums.add(Math.floor(Math.random() * (max - min + 1)) + min);
        }
        return Array.from(nums).sort((a, b) => a - b);
    }

    // Play audio safely
    function playAudio(soundElement) {
        if (soundElement) {
            soundElement.currentTime = 0;
            soundElement.play().catch(err => console.log("Audio play blocked by browser:", err));
        }
    }

    // --- Theme Toggle ---
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        themeBtn.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    });

    // --- Interactive Grid Setup ---
    function initGrid() {
        numberGrid.innerHTML = '';
        for (let i = 1; i <= MAX_NUMBERS; i++) {
            const btn = document.createElement('button');
            btn.classList.add('grid-number');
            btn.textContent = i;
            btn.addEventListener('click', () => handleGridSelection(i, btn));
            numberGrid.appendChild(btn);
        }
    }

    function handleGridSelection(num, element) {
        if (userSelectedNumbers.includes(num)) {
            // Unselect
            userSelectedNumbers = userSelectedNumbers.filter(n => n !== num);
            element.classList.remove('selected');
        } else {
            // Select if under threshold
            if (userSelectedNumbers.length < REQUIRED_SELECTION) {
                userSelectedNumbers.push(num);
                element.classList.add('selected');
            } else {
                alert(`You can only select up to ${REQUIRED_SELECTION} numbers.`);
            }
        }
        userSelectedNumbers.sort((a, b) => a - b);
        updateSelectedNumbersUI();
    }

    function updateSelectedNumbersUI() {
        if (userSelectedNumbers.length === 0) {
            selectedNumbersDisplay.textContent = `Select ${REQUIRED_SELECTION} numbers`;
        } else {
            selectedNumbersDisplay.innerHTML = userSelectedNumbers
                .map(num => `<span class="ball">${num}</span>`)
                .join(' ');
        }
    }

    // Sync manual selection UI with array
    function syncGridUI() {
        const gridButtons = numberGrid.querySelectorAll('.grid-number');
        gridButtons.forEach(btn => {
            const num = parseInt(btn.textContent);
            if (userSelectedNumbers.includes(num)) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
        updateSelectedNumbersUI();
    }

    // --- Generators ---
    // 1. Quick Pick (Auto-selects 6 numbers for the user grid)
    quickPickBtn.addEventListener('click', () => {
        userSelectedNumbers = generateRandomNumbers(REQUIRED_SELECTION);
        syncGridUI();
    });

    // 2. Main Generator Section (Generator Display)
    generateBtn.addEventListener('click', () => {
        currentGeneratedNumbers = generateRandomNumbers(REQUIRED_SELECTION);
        currentBonusBall = generateRandomNumbers(1, 1, 10)[0]; // Bonus ball from 1-10

        // Update UI
        numbersContainer.innerHTML = currentGeneratedNumbers
            .map(num => `<span class="ball">${num}</span>`)
            .join(' ');
        bonusContainer.textContent = currentBonusBall;
    });

    // Reset Generator & Selection
    resetBtn.addEventListener('click', () => {
        userSelectedNumbers = [];
        currentGeneratedNumbers = [];
        currentBonusBall = null;
        
        numbersContainer.innerHTML = '';
        bonusContainer.textContent = '?';
        syncGridUI();
    });

    // --- Check Prize & Draw Winning Numbers ---
    checkPrizeBtn.addEventListener('click', () => {
        // Validation: Must either have picked 6 manual numbers OR generated numbers
        let playerNumbers = userSelectedNumbers.length === REQUIRED_SELECTION 
            ? [...userSelectedNumbers] 
            : [...currentGeneratedNumbers];

        if (playerNumbers.length < REQUIRED_SELECTION) {
            alert(`Please select ${REQUIRED_SELECTION} numbers on the grid OR click "Quick Pick" / "Generate Winning Numbers" first!`);
            return;
        }

        // Draw Official Winning Numbers
        winningNumbers = generateRandomNumbers(REQUIRED_SELECTION);
        winningBonusBall = generateRandomNumbers(1, 1, 10)[0];

        // Display Official Winning Numbers
        winningNumbersDisplay.innerHTML = winningNumbers
            .map(num => `<span class="ball">${num}</span>`)
            .join(' ');
        winningBonusDisplay.textContent = winningBonusBall;

        // Calculate Hits
        const matches = playerNumbers.filter(num => winningNumbers.includes(num));
        const matchCount = matches.length;
        const bonusMatch = (currentBonusBall === winningBonusBall);

        // Determine Win/Loss Status
        let resultText = '';
        let isWin = false;
        let isJackpot = false;

        if (matchCount === 2) {
            resultText = '🎉 JACKPOT! You matched all 2 numbers!';
            isWin = true;
            isJackpot = true;
        } else if (matchCount >= 3) {
            resultText = `🎯 You Win! Matched ${matchCount} numbers!`;
            isWin = true;
        } else if (matchCount === 2 && bonusMatch) {
            resultText = `🥈 Free Ticket Win! Matched 2 numbers + Lucky Ball!`;
            isWin = true;
        } else {
            resultText = `❌ Better luck next time! Matched ${matchCount} number(s).`;
        }

        resultDisplay.textContent = resultText;

        // Play Sound
        if (isWin) {
            playAudio(winSound);
        } else {
            playAudio(loseSound);
        }

        // Update Dashboard Stats
        stats.totalTickets++;
        if (isWin) stats.totalWins++;
        else stats.totalLosses++;
        if (isJackpot) stats.jackpots++;

        updateStatsUI();

        // Add to History
        addHistoryRecord(playerNumbers, matchCount, isWin);
    });

    // --- Statistics UI Update ---
    function updateStatsUI() {
        totalTicketsEl.textContent = stats.totalTickets;
        totalWinsEl.textContent = stats.totalWins;
        totalLossesEl.textContent = stats.totalLosses;
        jackpotsEl.textContent = stats.jackpots;

        const rate = stats.totalTickets > 0 
            ? ((stats.totalWins / stats.totalTickets) * 100).toFixed(1) 
            : 0;
        winRateEl.textContent = `${rate}%`;
    }

    // --- Ticket History ---
    function addHistoryRecord(numbers, matches, isWin) {
        const ticketItem = {
            id: Date.now(),
            numbers: numbers,
            matches: matches,
            isWin: isWin,
            date: new Date().toLocaleTimeString()
        };

        history.unshift(ticketItem); // Add newest first
        renderHistory();
    }

    function renderHistory(filterText = '') {
        if (history.length === 0) {
            historyList.innerHTML = '<p>No tickets yet.</p>';
            return;
        }

        const filtered = history.filter(item => 
            item.numbers.join(', ').includes(filterText)
        );

        if (filtered.length === 0) {
            historyList.innerHTML = '<p>No matching tickets found.</p>';
            return;
        }

        historyList.innerHTML = filtered.map(item => `
            <div class="history-card ${item.isWin ? 'win' : 'loss'}">
                <span><strong>[${item.date}]</strong> Numbers: ${item.numbers.join(', ')}</span>
                <span>Matches: <strong>${item.matches}</strong> - ${item.isWin ? '✅ WIN' : '❌ LOSS'}</span>
            </div>
        `).join('');
    }

    // Clear History Button
    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        renderHistory();
    });

    // Search/Filter History
    searchTicketInput.addEventListener('input', (e) => {
        renderHistory(e.target.value.trim());
    });

    // --- Initialize ---
    initGrid();
});