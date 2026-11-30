const canvas = document.getElementById("gameCanvas");
        const ctx = canvas.getContext("2d");
        const tileSize = 40;

        let gameClear = false;
        let readyToClear = false; // [추가] 마지막 대사를 본 후 Space를 누르면 클리어 화면으로 넘어가기 위한 상태 변수
        //이러면 시스템 상 space를 눌렀을 때 자동적으로 UI가 꺼지고 마무리 화면이 보이는 것 같습니다...아마도요.
        let isGameOver = false;
        let questStarted = false;
        let isDialogOpen = false;
        let message = "";
        let gemCount = 0;

        // 0: 길, 1: 벽, 2: 물, 3: 용암, 4: 탈출구
        const map = [
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
            [1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 3, 1],
            [1, 0, 3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 3, 3, 1],
            [1, 0, 0, 0, 1, 0, 0, 0, 2, 3, 1, 0, 0, 0, 0, 1],
            [1, 0, 1, 1, 1, 0, 0, 3, 0, 0, 1, 1, 1, 0, 0, 1],
            [1, 0, 3, 0, 0, 3, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1],
            [1, 0, 0, 2, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1],
            [1, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        ];

        function drawMap() {
            for (let row = 0; row < map.length; row++) {
                for (let col = 0; col < map[row].length; col++) {
                    const tile = map[row][col];
                    if (tile === 0) ctx.fillStyle = "lime";
                    if (tile === 1) ctx.fillStyle = "brown";
                    if (tile === 2) ctx.fillStyle = "#3498db";
                    if (tile === 3) ctx.fillStyle = "red";
                    if (tile === 4) ctx.fillStyle = "black";
                    ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);
                    ctx.strokeStyle = "#777";
                    ctx.strokeRect(col * tileSize, row * tileSize, tileSize, tileSize);
                }
            }
        }

        const player = { x: 80, y: 80, width: 30, height: 30, speed: 4 };

        function drawPlayer() {
            ctx.fillStyle = "red";
            ctx.fillRect(player.x, player.y, player.width, player.height);
            ctx.fillStyle = "white";
            ctx.fillRect(player.x + 6, player.y + 8, 5, 5);
            ctx.fillRect(player.x + 20, player.y + 8, 5, 5);
        }

        const keys = {};

        document.addEventListener("keydown", function (event) {
            keys[event.key] = true;

            if (event.key.startsWith("Arrow") || event.code === "Space") {
                event.preventDefault();
            }
            if (event.repeat) return;

            if (event.code === "Space") interactEscape();

            if (event.key === "r" || event.key === "R") location.reload();
        });
        document.addEventListener("keyup", function (event) {
            keys[event.key] = false;
        });

        function movePlayer() {
            if (isDialogOpen || gameClear || isGameOver) return;

            let nextX = player.x;
            let nextY = player.y;

            if (keys["ArrowLeft"]) nextX -= player.speed;
            if (keys["ArrowRight"]) nextX += player.speed;
            if (keys["ArrowUp"]) nextY -= player.speed;
            if (keys["ArrowDown"]) nextY += player.speed;

            if (!isWall(nextX, player.y)) player.x = nextX;
            if (!isWall(player.x, nextY)) player.y = nextY;
        }

        function isWall(x, y) {
            const left = Math.floor(x / tileSize);
            const right = Math.floor((x + player.width - 1) / tileSize);
            const top = Math.floor(y / tileSize);
            const bottom = Math.floor((y + player.height - 1) / tileSize);

            if (left < 0 || right >= map[0].length || !map[top] || !map[bottom]) return true;

            return map[top][left] === 1
                || map[top][right] === 1
                || map[bottom][left] === 1
                || map[bottom][right] === 1;
        }

        function checkLava() {
            if (gameClear || isGameOver) return;

            const left = Math.floor(player.x / tileSize);
            const right = Math.floor((player.x + player.width - 1) / tileSize);
            const top = Math.floor(player.y / tileSize);
            const bottom = Math.floor((player.y + player.height - 1) / tileSize);

            if (map[top][left] === 3 || map[top][right] === 3 ||
                map[bottom][left] === 3 || map[bottom][right] === 3) {
                isGameOver = true;
            }
        }

        const gems = [
            { x: 140, y: 300, taken: false },
            { x: 340, y: 180, taken: false },
            { x: 580, y: 60, taken: false },
        ];

        function drawInfo() {
            ctx.fillStyle = "white";
            ctx.fillRect(0, 400, 640, 80);
            ctx.fillStyle = "black";
            ctx.font = "14px Arial";
            ctx.fillText("보석: " + gemCount + "/3", 20, 435);

let goal = gemCount === 3 ? "탈출구로 이동해 Space를 눌러라" : "보석을 모두 모아 탈출구로 가라";
if (gameClear) goal = "연명했다, 하루정도. (R키로 재시작)";
if (isGameOver) goal = "타버렸다, 재마저 남지 않았다. (R키로 재시작)";
            ctx.fillText(goal, 170, 435);

            ctx.fillText("방향키 이동 / Space 대화 / R 재시작", 20, 465);
        }
// map 배열에서 4번(탈출구) 타일들의 픽셀 좌표를 자동으로 찾아 반환
function getEscapeTiles() {
    const escapes = [];
    for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
            if (map[row][col] === 4) {
                escapes.push({
                    x: col * tileSize,
                    y: row * tileSize,
                    width: tileSize,
                    height: tileSize
                });
            }
        }
    }
    return escapes;
}

// 플레이어 근처에 4번 타일이 있는지 확인 (해당 타일 객체 반환, 없으면 null)
function getNearEscape() {
    const escapes = getEscapeTiles();
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    for (let esc of escapes) {
        const ex = esc.x + esc.width / 2;
        const ey = esc.y + esc.height / 2;
        const dist = Math.sqrt((px - ex) ** 2 + (py - ey) ** 2);
        if (dist < 65) return esc;
    }
    return null;
}

// 탈출구 근처일 때 해당 타일 위에 "Space" 문구 표시
function drawEscapePrompt() {
    if (gameClear || isGameOver || isDialogOpen) return;
    const nearEsc = getNearEscape();
    if (nearEsc) {
        ctx.fillStyle = "black";
        ctx.font = "bold 14px Arial";
        ctx.fillText("Space", nearEsc.x, nearEsc.y - 8);
    }
}

function interactEscape() {
    if (gameClear || isGameOver) return;

    if (isDialogOpen) {
        isDialogOpen = false;
        if (readyToClear) {
            window.location.href = "https://example.com"; // 이동할 사이트 주소
        }
        return;
    }

    if (!getNearEscape()) return;

    if (gemCount === 3) {
        // 대사 창 없이 Space 누르자마자 곧바로 이동하려면 아래 한 줄만 남기고 나머지 지우세요
        message = "탈출구가 열렸다. 다음 구역으로 이동한다.";
        readyToClear = true;
    } else {
        message = "문이 잠겨있다. 보석이 " + (3 - gemCount) + "개 더 필요하다.";
    }
    isDialogOpen = true;
}

        function showDialog() {
            if (!isDialogOpen) return;
            ctx.fillStyle = "black";
            ctx.fillRect(40, 330, 560, 100);

            ctx.fillStyle = "white";
            ctx.font = "18px Arial";
            ctx.fillText(message, 60, 380);
            ctx.fillText(readyToClear ? "Space: 엔딩 보기" : "Space: 닫기", 60, 410);
        }

        function drawGems() {
            for (let gem of gems) {
                if (gem.taken) continue;
                ctx.fillStyle = "gold";
                ctx.fillRect(gem.x - 10, gem.y - 10, 20, 20);
            }
        }

        // checkGems() 수정: questStarted 조건 제거
function checkGems() {
    if (isDialogOpen || gameClear || isGameOver) return;

    for (let gem of gems) {
        const dx = player.x + player.width / 2 - gem.x;
        const dy = player.y + player.height / 2 - gem.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (!gem.taken && distance < 25) {
            gem.taken = true;
            gemCount++;
        }
    }
}

        function drawGameClear() {
            if (!gameClear) return;
            ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
            ctx.fillRect(0, 0, 640, 400);

            ctx.fillStyle = "green";
            ctx.font = "bold 40px Arial";
            ctx.textAlign = "center";
            ctx.fillText("연명했다..", 320, 190);

            ctx.fillStyle = "white";
            ctx.font = "18px Arial";
            ctx.fillText("다음을 기다리며... (R키로 재시작)", 320, 235);
            ctx.textAlign = "left";
        }

        function gameOver() {
            if (!isGameOver) return;
            ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
            ctx.fillRect(0, 0, 640, 400);

            ctx.fillStyle = "red";
            ctx.font = "bold 40px Arial";
            ctx.textAlign = "center";
            ctx.fillText("사망했다", 320, 190);

            ctx.fillStyle = "white";
            ctx.font = "18px Arial";
            ctx.fillText("무능하군. (R키로 재시작)", 320, 235);
            ctx.textAlign = "left";
            
        }

        function gameLoop() {
movePlayer();
    checkGems();
    checkLava();
    drawMap();
    drawGems();
    drawEscapePrompt(); // 탈출구 위 Space 안내 표시
    drawPlayer();
    drawInfo();
    showDialog();
    drawGameClear();
    gameOver();
    requestAnimationFrame(gameLoop);
        }
        gameLoop();