// DOM Elements
const numbersContainer = document.getElementById("numbers");
const bonusBall = document.getElementById("bonus");
const generateBtn = document.getElementById("generateBtn");
const resetBtn = document.getElementById("resetBtn");

// Generate a random integer between min and max
const randomNumber = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Generate 6 unique numbers
function generateLotteryNumbers() {

    const numbers = [];

    while (numbers.length < 6) {

        const number = randomNumber(1, 49);

        if (!numbers.includes(number)) {
            numbers.push(number);
        }

    }

    numbers.sort((a, b) => a - b);

    displayNumbers(numbers);

    generateBonus(numbers);
}

// Display the lottery numbers
function displayNumbers(numbers) {

    numbersContainer.innerHTML = "";

    numbers.forEach(number => {

        const ball = document.createElement("div");

        ball.className = "ball";

        ball.textContent = number;

        numbersContainer.appendChild(ball);

    });

}

// Generate a bonus number that isn't already in the main numbers
function generateBonus(mainNumbers) {

    let bonus;

    do {

        bonus = randomNumber(1, 49);

    } while (mainNumbers.includes(bonus));

    bonusBall.textContent = bonus;

}

// Reset the UI
function resetLottery() {

    numbersContainer.innerHTML = "";

    bonusBall.textContent = "?";

}

// Event Listeners
generateBtn.addEventListener("click", generateLotteryNumbers);

resetBtn.addEventListener("click", resetLottery);
// =========================
// Manual Ticket
// =========================

const numberGrid = document.getElementById("numberGrid");
const selectedNumbersText = document.getElementById("selectedNumbers");
const quickPickBtn = document.getElementById("quickPickBtn");

let selectedNumbers = [];

// Create numbers 1-49
function createNumberGrid() {

    numberGrid.innerHTML = "";

    for(let i=1;i<=49;i++){

        const ball=document.createElement("div");

        ball.className="number";

        ball.textContent=i;

        ball.addEventListener("click",()=>selectNumber(i,ball));

        numberGrid.appendChild(ball);

    }

}

// Select number
function selectNumber(number,element){

    if(selectedNumbers.includes(number)){

        selectedNumbers=selectedNumbers.filter(n=>n!==number);

        element.classList.remove("selected");

    }

    else{

        if(selectedNumbers.length===6){

            alert("You can only select 6 numbers.");

            return;

        }

        selectedNumbers.push(number);

        element.classList.add("selected");

    }

    selectedNumbers.sort((a,b)=>a-b);

    updateTicket();

}

// Update ticket display
function updateTicket(){

    if(selectedNumbers.length===0){

        selectedNumbersText.textContent="Select 6 numbers";

        return;

    }

    selectedNumbersText.textContent=selectedNumbers.join(" - ");

}

// Quick Pick
function quickPick(){

    selectedNumbers=[];

    document.querySelectorAll(".number").forEach(ball=>{

        ball.classList.remove("selected");

    });

    while(selectedNumbers.length<6){

        const random=randomNumber(1,49);

        if(!selectedNumbers.includes(random)){

            selectedNumbers.push(random);

        }

    }

    selectedNumbers.sort((a,b)=>a-b);

    document.querySelectorAll(".number").forEach(ball=>{

        const value=parseInt(ball.textContent);

        if(selectedNumbers.includes(value)){

            ball.classList.add("selected");

        }

    });

    updateTicket();

}

quickPickBtn.addEventListener("click",quickPick);

createNumberGrid();
const winningNumbersContainer = document.getElementById("winningNumbers");
const winningBonus = document.getElementById("winningBonus");
const checkPrizeBtn = document.getElementById("checkPrizeBtn");
const resultBox = document.getElementById("result");

let winningNumbers = [];
let winningBonusNumber = 0;
function generateWinningNumbers(){

    winningNumbers=[];

    while(winningNumbers.length<6){

        const number=randomNumber(1,49);

        if(!winningNumbers.includes(number)){

            winningNumbers.push(number);

        }

    }

    winningNumbers.sort((a,b)=>a-b);

    displayWinningNumbers();

    generateWinningBonus();

}
function displayWinningNumbers(){

    winningNumbersContainer.innerHTML="";

    winningNumbers.forEach(number=>{

        const ball=document.createElement("div");

        ball.className="ball";

        ball.textContent=number;

        winningNumbersContainer.appendChild(ball);

    });

}
function generateWinningBonus(){

    do{

        winningBonusNumber=randomNumber(1,49);

    }

    while(winningNumbers.includes(winningBonusNumber));

    winningBonus.textContent=winningBonusNumber;

}
function checkPrize(){

    if(selectedNumbers.length!==6){

        alert("Please select 6 numbers first.");

        return;

    }

    if(winningNumbers.length===0){

        alert("Generate winning numbers first.");

        return;

    }

    const matched=selectedNumbers.filter(number=>winningNumbers.includes(number));

    const matchCount=matched.length;

    const bonusMatched=selectedNumbers.includes(winningBonusNumber);

    let prize="";

    if(matchCount===6){

        prize="🎉 JACKPOT";

    }

    else if(matchCount===5 && bonusMatched){

        prize="🥈 Second Prize";

    }

    else if(matchCount===5){

        prize="🥉 Third Prize";

    }

    else if(matchCount===4){

        prize="🏅 Small Prize";

    }

    else if(matchCount===3){

        prize="🎁 Free Ticket";

    }

    else{

        prize="❌ No Prize";

    }

    showResult(matchCount,matched,bonusMatched,prize);

}
function showResult(matches,matchedNumbers,bonusMatched,prize){

    resultBox.classList.remove("win","lose");

    if(matches>=3){

        resultBox.classList.add("win");

    }

    else{

        resultBox.classList.add("lose");

    }

    resultBox.innerHTML=`

        <p><strong>Your Numbers:</strong> ${selectedNumbers.join(", ")}</p>

        <p><strong>Winning Numbers:</strong> ${winningNumbers.join(", ")}</p>

        <p><strong>Matched:</strong> ${matchedNumbers.join(", ") || "None"}</p>

        <p><strong>Bonus Match:</strong> ${bonusMatched ? "Yes" : "No"}</p>

        <h2>${prize}</h2>

    `;

}
generateBtn.addEventListener("click",generateWinningNumbers);

checkPrizeBtn.addEventListener("click",checkPrize);
const historyList=document.getElementById("historyList");
const clearHistoryBtn=document.getElementById("clearHistoryBtn");
function saveTicket(prize){

    const ticket={

        id:Date.now(),

        numbers:[...selectedNumbers],

        winning:[...winningNumbers],

        bonus:winningBonusNumber,

        prize:prize,

        date:new Date().toLocaleString()

    };

    const history=getHistory();

    history.unshift(ticket);

    localStorage.setItem(

        "lotteryHistory",

        JSON.stringify(history)

    );

    renderHistory();

}
function getHistory(){

    return JSON.parse(

        localStorage.getItem("lotteryHistory")

    ) || [];

}
function renderHistory(){

    const history=getHistory();

    if(history.length===0){

        historyList.innerHTML=

        '<p class="empty">No tickets yet.</p>';

        return;

    }

    historyList.innerHTML="";

    history.forEach(ticket=>{

        historyList.innerHTML+=`

        <div class="history-card">

            <h4>${ticket.date}</h4>

            <p><strong>Your Ticket:</strong>

            ${ticket.numbers.join(", ")}</p>

            <p><strong>Winning:</strong>

            ${ticket.winning.join(", ")}</p>

            <p><strong>Bonus:</strong>

            ${ticket.bonus}</p>

            <p><strong>Prize:</strong>

            ${ticket.prize}</p>

        </div>

        `;

    });

}
function clearHistory(){

    if(confirm("Delete all ticket history?")){

        localStorage.removeItem("lotteryHistory");

        renderHistory();

    }

}
showResult(matchCount,matched,bonusMatched,prize);
saveTicket(prize);
clearHistoryBtn.addEventListener(

    "click",

    clearHistory

);
renderHistory();
const totalTickets = document.getElementById("totalTickets");
const totalWins = document.getElementById("totalWins");
const totalLosses = document.getElementById("totalLosses");
const jackpots = document.getElementById("jackpots");
const winRate = document.getElementById("winRate");
function updateStatistics(){

    const history = getHistory();

    const tickets = history.length;

    let wins = 0;
    let losses = 0;
    let jackpotWins = 0;

    history.forEach(ticket=>{

        if(ticket.prize==="❌ No Prize"){

            losses++;

        }else{

            wins++;

        }

        if(ticket.prize==="🎉 JACKPOT"){

            jackpotWins++;

        }

    });

    const rate = tickets===0
        ? 0
        : ((wins/tickets)*100).toFixed(1);

    totalTickets.textContent = tickets;
    totalWins.textContent = wins;
    totalLosses.textContent = losses;
    jackpots.textContent = jackpotWins;
    winRate.textContent = `${rate}%`;

}
renderHistory();
function clearHistory(){

    if(confirm("Delete all history?")){

        localStorage.removeItem("lotteryHistory");

        renderHistory();

        updateStatistics();

    }

}
renderHistory();
updateStatistics();
const themeBtn = document.getElementById("themeBtn");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light Mode";
}

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");

    localStorage.setItem("theme", dark ? "dark" : "light");

    themeBtn.textContent = dark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

});
const searchTicket = document.getElementById("searchTicket");

searchTicket.addEventListener("input", () => {

    const keyword = searchTicket.value.toLowerCase();

    document.querySelectorAll(".history-card").forEach(card => {

        const text = card.textContent.toLowerCase();

        card.style.display = text.includes(keyword)
            ? "block"
            : "none";

    });

});
function celebrateJackpot(){

    for(let i=0;i<100;i++){

        const confetti=document.createElement("div");

        confetti.className="confetti";

        confetti.style.left=Math.random()*100+"vw";

        confetti.style.animationDelay=Math.random()+"s";

        document.body.appendChild(confetti);

        setTimeout(()=>{

            confetti.remove();

        },3000);

    }

}
if(prize==="🎉 JACKPOT"){

    celebrateJackpot();

}
const winSound=document.getElementById("winSound");
const loseSound=document.getElementById("loseSound");

if(matches>=3){

    winSound.play();

}else{

    loseSound.play();

}
function numberStatistics(){

    const frequency = Array(50).fill(0);

    getHistory().forEach(ticket=>{

        ticket.numbers.forEach(number=>{

            frequency[number]++;

        });

    });

    console.table(frequency);

}
function getBallColor(number){

    if(number<=10) return "#f1c40f";

    if(number<=20) return "#3498db";

    if(number<=30) return "#2ecc71";

    if(number<=40) return "#9b59b6";

    return "#e74c3c";

}
ball.style.background = getBallColor(number);