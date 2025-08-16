class Question {
    constructor(question, cans, ans1, ans2, ans3, ans4) {
        this.question = question;
        this.cans = cans;
        this.ans = [cans, ans1, ans2, ans3, ans4];
    }
}

let curq = -1, totq = 5, qc = 0;

function shuffle(A) {
    let ci = A.length, ri;
    while (ci != 0) {
        ri = Math.floor(Math.random() * ci); ci--;
        [A[ci], A[ri]] = [A[ri], A[ci]];
    } return A;
}

function genAns(correctAnswer, count = 3, options = {}) {
    const {
        allowNegative = true,
        maxDeviation = null,
        strategy = 'mixed'
    } = options;
    
    const wrongAnswers = new Set();
    const correct = Number(correctAnswer);
    
    const deviation = maxDeviation || Math.max(Math.abs(correct) * 0.5, 10);
    
    const strategies = {
        offByOne: () => [correct + 1, correct - 1],
        
        nearby: () => {
            const range = Math.max(Math.abs(correct) * 0.2, 3);
            return [
                Math.round(correct + Math.random() * range + 1),
                Math.round(correct - Math.random() * range - 1)
            ];
        },
        
        operationError: () => {
            if (correct === 0) return [1, -1];
            return [
                Math.round(correct * 2),
                Math.round(correct / 2),
                Math.round(correct * 1.5)
            ];
        },
        
        signError: () => allowNegative ? [-correct] : [Math.abs(correct) + 1],
        
        digitError: () => {
            const str = Math.abs(correct).toString();
            if (str.length < 2) return [correct + 10, correct + 100];
            
            const swapped = str[1] + str[0] + str.slice(2);
            return [correct < 0 ? -parseInt(swapped) : parseInt(swapped)];
        },
        
        random: () => {
            return Array(2).fill().map(() => {
                const offset = (Math.random() - 0.5) * deviation * 2;
                return Math.round(correct + offset);
            });
        }
    };
    
    let attempts = 0;
    while (wrongAnswers.size < count && attempts < 50) {
        let candidates = [];
        
        if (strategy === 'mixed') {
            const strategyNames = Object.keys(strategies);
            const randomStrategy = strategyNames[Math.floor(Math.random() * strategyNames.length)];
            candidates = strategies[randomStrategy]();
        } else if (strategies[strategy]) {
            candidates = strategies[strategy]();
        } else {
            candidates = strategies.random();
        }
        
        candidates.forEach(candidate => {
            if (candidate !== correct && 
                (allowNegative || candidate >= 0) &&
                !wrongAnswers.has(candidate)) {
                wrongAnswers.add(candidate);
            }
        });

        attempts++;
    }
    
    while (wrongAnswers.size < count) {
        const offset = (Math.random() - 0.5) * deviation * 2;
        const candidate = Math.round(correct + offset);
        
        if (candidate !== correct && 
            (allowNegative || candidate >= 0) &&
            !wrongAnswers.has(candidate)) {
            wrongAnswers.add(candidate);
        }
    }
    
    return Array.from(wrongAnswers).slice(0, count);
}

function randint(min,max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

const ops = ['+', '-', '*','*'];
const questions = [];

function cCans(n1,n2,op) {
    switch (op) {
        case '+':
            return n1 + n2;
        case '-':
            return n1 - n2;
        case '*':
            return n1 * n2;
    }
}

function genQ() {
    const op = ops[randint(0,ops.length-1)];
    const n1 = randint(-99,99);
    const n2 = randint(-99,99);
    
    const qtext = `${n1} ${op} ${n2}`
    const cans = cCans(n1,n2,op);
    const [w1,w2,w3,w4] = genAns(cans,4);
    const q = new Question(qtext,cans,w1,w2,w3,w4);
    questions.push(q); curq++;
}

const qtext = document.querySelector('.question-text');
const buttons = document.querySelectorAll('.button-group > button');
const spage = document.querySelector(".summary");
const qpage = document.querySelector(".question");
const stext = document.querySelector(".summary-text");
spage.style.display = "none";


function displayQ() {
    qtext.innerText = questions[curq].question;
    const Ans = shuffle(questions[curq].ans);
    for (let i=0;i<5;i++) {
        buttons[i].innerText = Ans[i];
    }
}
function handleQ() {
    if (curq < totq-1) {
        genQ();
        displayQ();
    } else {
        console.log(qc/totq*100 + '%');
    }
} handleQ();

function checkAns(event) {
    const CCE = event.currentTarget;
    CCE.disabled = true;
    const curr = event.target.innerText;
    const real = questions[curq].cans;
    const isC = curr == real;
    anime({
        targets: CCE,
        backgroundColor: [isC ? "#90ee90" : "#ee9090", "#ffffff"],
        delay: 20,
        duration: 200,
        easing: "easeOutSine",
        complete: () => {
            CCE.disabled = false;
            if (curq == totq-1) {
                spage.style.display = "block";
                qpage.style.display = "none";
                stext.innerText = `You have given ${qc} correct answer${qc==1?"":"s"} out of ${totq}. Accuracy is ${qc*100/totq}%`;
            } else {handleQ();}
        }
    }); if (isC) qc++;
}

for (let i=0;i<5;i++) {
    buttons[i].addEventListener("click",checkAns);
}