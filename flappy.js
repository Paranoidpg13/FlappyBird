const container = document.querySelector('.container');
const bird = document.querySelector('.bird');
const cloud = document.querySelector('.cloud');
const coupled = document.querySelector('.coupled');
    const pipes = document.querySelectorAll('.pipe');
const scoreImagesContainer = document.getElementById('scoreImages');

bird.style.transition = 'transform 0.1s linear';

let gravity = 0.3;
let velocity = 0;
let position = 35;

let isGameRunning = false;
let isGameOver = false;

let allPipes = [];
let score = 0;

const gapSize = 20;
const pipeSpeed = 2;
const pipeWidth = 4;

function updateScoreImages(score) {
    // Clear current images
    scoreImagesContainer.innerHTML = '';

    const digits = score.toString().split('');
    digits.forEach(digit => {
        const img = document.createElement('img');
        img.src = `images/${digit}.png`; // Adjust path if needed
        img.classList.add('score-digit');
        scoreImagesContainer.appendChild(img);
    });
}

function createPipe(count) {
    
    for (let i = 0; i < count; i++) {
        let gapPosition = Math.random() * 20 + 20; // Gap position between 20vh and 60vh
        let pipePosition = i * 25;

        const pipeUp = document.createElement('img');
        pipeUp.src = 'images/pipe-green.png';
        pipeUp.classList.add('pipe', 'pipe-up');
        pipeUp.style.top = 0 + 'vh'; // Adjust top position
        pipeUp.style.right = pipePosition + 'vw'; // Space pipes 30vh apart
        pipeUp.style.height = gapPosition + 'vh'; // Set height to gap position 

        const pipeDown = document.createElement('img');
        pipeDown.src = 'images/pipe-green.png';
        pipeDown.classList.add('pipe', 'pipe-down');
        pipeDown.style.right = pipePosition + 'vw'; // Space pipes 30vh apart
        pipeDown.style.height = (100 - gapPosition - gapSize - 25) + 'vh'; // Set height to fill remaining space 



        coupled.appendChild(pipeUp);
        coupled.appendChild(pipeDown);

        allPipes.push([pipeUp, pipeDown]);

    }

}

function movePipes() {
    for (let i = allPipes.length - 1; i >= 0; i--) {
        const [pipeUp, pipeDown] = allPipes[i];

        let currentRight = parseFloat(pipeUp.style.right);
        if (isNaN(currentRight)) currentRight = 0;

        if (currentRight + pipeWidth >= 100) {
            pipeUp.remove();
            pipeDown.remove();
            allPipes.splice(i, 1); // remove from array
        } else {
            let newRight = currentRight + pipeSpeed * 0.1;
            pipeUp.style.right = newRight + 'vw';
            pipeDown.style.right = newRight + 'vw';
        }
    }
}



createPipe(3); // Initial pipes

let pipeSpawnerInterval;

function startSpawningPipes() {
    pipeSpawnerInterval = setInterval(() => {
        createPipe(1); // Create one pipe pair every time
    }, 2000); // Every 2 seconds
}

function stopSpawningPipes() {
    clearInterval(pipeSpawnerInterval);
}

function regCollision() {
    const birdRect = bird.getBoundingClientRect();

    for (let [pipeUp, pipeDown] of allPipes) {
        const pipeUpRect = pipeUp.getBoundingClientRect();
        const pipeDownRect = pipeDown.getBoundingClientRect();

        if (
            birdRect.right > pipeUpRect.left &&
            birdRect.left < pipeUpRect.right &&
            birdRect.top < pipeUpRect.bottom
        ) {
            return true; // Collision with upper pipe
            
        }

        if (
            birdRect.right > pipeDownRect.left &&
            birdRect.left < pipeDownRect.right &&
            birdRect.bottom > pipeDownRect.top
        ) {
            return true; // Collision with lower pipe
        }
    }
    return false;   
}

function incrementScore() {
    score++;
    updateScoreImages(score);
}


container.addEventListener('click', flap);
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        flap();
    }
});
window.addEventListener("load", start);

const flapImages = [
    'images/redbird-downflap.png',
    'images/redbird-midflap.png',
    'images/redbird-upflap.png'
];

let flapIndex = 0;
let flapInterval = null;

function start() {
    if (!isGameRunning) {
       flapInterval = setInterval(() => {
            bird.src = flapImages[flapIndex];
            flapIndex = (flapIndex + 1) % flapImages.length;

        }, 200);
}
}

function flap() {
    if (isGameOver) return;
    if (!isGameRunning) {
        isGameRunning = true;
        gameLoop(); 
        startSpawningPipes();
    }
    velocity = -2;
    console.log('flap');
       
}

function gameLoop() {
    if (isGameRunning && position <= 70) {
        isGameRunning = true;
        velocity += gravity;
        position += velocity;
        bird.style.top = position + 'vh';
        bird.style.transform = `rotate(${Math.min(Math.max(velocity * 10, -90), 90)}deg)`;
        movePipes();

                // ✅ Check if pipes are passed to update score
       for (let [pipeUp, pipeDown] of allPipes) {
         const pipeRight = parseFloat(pipeUp.style.right);
         const pipeLeft = 100 - pipeRight - pipeWidth;

        if (!pipeUp.passed && pipeLeft + pipeWidth < 10) {
            pipeUp.passed = true;
            incrementScore();
            }
        }

        if (regCollision()) {
            gameOver();
            return;
        }
        requestAnimationFrame(gameLoop);
    }
    else {
        gameOver();
    }   
}   

function gameOver() {
    isGameOver = true;
    isGameRunning = false;
    stopSpawningPipes();
    clearInterval(flapInterval);
    bird.src = 'images/redbird-midflap.png'; 
    alert('Game Over! Click the cloud to try again.');
}

cloud.addEventListener('click', () => {
    location.reload();
});