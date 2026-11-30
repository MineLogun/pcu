const pageName = window.location.pathname.split("/").pop();
const answer = document.getElementById('your_answer');
const check_answer = document.getElementById('answer');

const First_answer = "STILLHEART";
const Second_answer = "PAIN";
const Third_answer = "NOTHING";

let fail_Count = 0;

// 1. 쉐이크 애니메이션용 CSS 스타일을 JS에서 동적 주입
const fxStyle = document.createElement('style');
fxStyle.textContent = `
    @keyframes screen-shake {
        0%, 100% { transform: translate(0, 0); }
        15% { transform: translate(-10px, 6px); }
        30% { transform: translate(10px, -6px); }
        45% { transform: translate(-8px, -4px); }
        60% { transform: translate(8px, 4px); }
        75% { transform: translate(-4px, 2px); }
    }
    .shake-active {
        animation: screen-shake 0.35s cubic-bezier(.36,.07,.19,.97) both;
    }
`;
document.head.appendChild(fxStyle);

// 2. 화면 가장자리 붉은 비네팅 오버레이 생성
const vignetteOverlay = document.createElement('div');
vignetteOverlay.style.position = 'fixed';
vignetteOverlay.style.inset = '0';
vignetteOverlay.style.pointerEvents = 'none';
vignetteOverlay.style.zIndex = '9999';
vignetteOverlay.style.opacity = '0';
vignetteOverlay.style.transition = 'opacity 0.25s ease';
vignetteOverlay.style.background = 'radial-gradient(circle, rgba(0,0,0,0) 42%, rgba(180,0,0,0.88) 100%)';
document.body.appendChild(vignetteOverlay);

// 3. 정답 칸(제출 버튼) 바로 아래에 "다시." 문구가 뜰 요소 생성
const retryMsg = document.createElement('p');
retryMsg.id = 'retry-msg';
retryMsg.style.color = '#ff0000';
retryMsg.style.fontFamily = "'IM Fell English', 'Times New Roman', serif";
retryMsg.style.fontWeight = 'bold';
retryMsg.style.marginTop = '16px';
retryMsg.style.textShadow = '0 0 8px rgba(255, 0, 0, 0.6)';
retryMsg.style.transition = 'font-size 0.15s ease';
check_answer.insertAdjacentElement('afterend', retryMsg);

let vignetteTimer = null;

// 오답 처리, 글자 확대, 화면 쉐이크 및 붉은 비네팅 실행 함수
function handleWrongAnswer() {
    fail_Count++;

    // 틀릴 때마다 글자 크기가 22px -> 44px -> 76px 순으로 확대
    const sizes = [22, 44, 76];
    const currentSize = sizes[Math.min(fail_Count - 1, sizes.length - 1)];

    retryMsg.innerText = "다시.";
    retryMsg.style.fontSize = currentSize + "px";

    // 화면 쉐이크 재실행 (연속 오답 시에도 매번 흔들리도록 리플로우 트리거)
    document.body.classList.remove('shake-active');
    void document.body.offsetWidth;
    document.body.classList.add('shake-active');

    // 틀린 횟수에 비례해 붉은 비네팅 강도 상승 (0.45 -> 0.75 -> 1.0)
    const vignetteIntensities = [0.45, 0.75, 1.0];
    vignetteOverlay.style.opacity = vignetteIntensities[Math.min(fail_Count - 1, 2)];

    clearTimeout(vignetteTimer);
    if (fail_Count < 3) {
        // 1~2회 오답 시에는 0.7초 뒤 잔상만 남기고 서서히 가라앉음
        vignetteTimer = setTimeout(() => {
            vignetteOverlay.style.opacity = (fail_Count * 0.15).toString();
        }, 700);
    }

    answer.value = "";
    answer.focus();

    // 3번 틀리면 최고조의 붉은 화면과 거대해진 "다시."를 0.6초 보여준 뒤 FAIL.html로 이동
    if (fail_Count >= 3) {
        check_answer.disabled = true;
        answer.disabled = true;
        setTimeout(() => {
            window.location.href = "FAIL.html";
        }, 600);
    }
}

function verifyAnswer() {
    const userAnswerValue = answer.value.trim().toUpperCase();
    const cleanPageName = pageName.replace('.html', '');

    switch (cleanPageName) {
        case "password1":
            if (userAnswerValue === First_answer) {
                window.location.href = "password2.html";
            } else {
                handleWrongAnswer();
            }
            break;

        case "password2":
            if (userAnswerValue === Second_answer) {
                window.location.href = "password3.html";
            } else {
                handleWrongAnswer();
            }
            break;

        case "password3":
            if (userAnswerValue === Third_answer) {
                window.location.href = "MARENTO.html";
            } else {
                handleWrongAnswer();
            }
            break;
    }
}

check_answer.addEventListener('click', verifyAnswer);

answer.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        verifyAnswer();
    }
});