// 면접 질문 목록을 배열로 저장합니다.
const questions = [
  "자기소개를 해주세요.",
  "지원 동기가 무엇인가요?",
  "왜 이 직무에 지원하게 되었나요?",
  "본인의 강점은 무엇이라고 생각하나요?",
  "본인의 약점은 무엇인가요?",
  "협업 경험이 있다면 말씀해 주세요.",
  "갈등이 있었던 경험과 해결 방법을 말씀해 주세요.",
  "실패 경험과 그로부터 배운 점을 말씀해 주세요.",
  "성과를 만든 경험이 있다면 설명해 주세요.",
  "문제 해결 경험을 말씀해 주세요.",
  "입사 후 포부가 있다면 말씀해 주세요.",
  "회사를 선택할 때 가장 중요한 기준은 무엇인가요?",
  "스트레스 관리 방법이 있다면 알려주세요.",
  "리더십 경험이 있다면 말씀해 주세요.",
  "마지막으로 하고 싶은 말이 있다면 해주세요."
];

// DOM 요소를 변수로 저장합니다.
const questionText = document.getElementById("question-text");
const timerElement = document.getElementById("timer");
const timerMessage = document.getElementById("timer-message");
const startButton = document.getElementById("start-button");
const completeButton = document.getElementById("complete-button");
const nextButton = document.getElementById("next-button");
const practiceCountElement = document.getElementById("practice-count");
const reviewList = document.getElementById("review-list");
const mainCard = document.querySelector(".app-card");
const timerBox = document.querySelector(".timer-box");

// 타이머 상태를 관리하는 변수를 만듭니다.
let currentQuestionIndex = -1;
let remainingTime = 60;
let timerRunning = false;
let isPaused = false;
let timerCompleted = false;
let timerId = null;
let practiceCount = 0;
let reviewRecords = [];

// 새로운 질문을 화면에 표시합니다.
function showNextQuestion() {
  let nextIndex;

  if (questions.length <= 1) {
    nextIndex = 0;
  } else {
    do {
      nextIndex = Math.floor(Math.random() * questions.length);
    } while (nextIndex === currentQuestionIndex);
  }

  currentQuestionIndex = nextIndex;
  questionText.textContent = questions[currentQuestionIndex];
}

// 타이머 숫자를 화면에 맞게 표시합니다.
function updateTimerDisplay() {
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;
  timerElement.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  if (remainingTime <= 10) {
    timerElement.classList.add("warning");
  } else {
    timerElement.classList.remove("warning");
  }
}

// 연습 횟수 텍스트를 갱신합니다.
function updatePracticeCount() {
  practiceCountElement.textContent = `오늘 연습한 질문 ${practiceCount}개`;
}

// 완료한 답변 기록을 화면에 표시합니다.
function renderReviewList() {
  if (reviewRecords.length === 0) {
    reviewList.innerHTML = '<p class="review-empty">아직 완료한 기록이 없어요.</p>';
    return;
  }

  reviewList.innerHTML = "";

  reviewRecords.forEach(function (record) {
    const item = document.createElement("div");
    item.className = "review-item";
    item.innerHTML = `<strong>${record.question}</strong><span>${record.usedSeconds}초 소요</span>`;
    reviewList.appendChild(item);
  });
}

// 기록 목록을 보여주거나 숨깁니다.
function toggleReviewList() {
  if (reviewRecords.length === 0) {
    reviewList.innerHTML = '<p class="review-empty">아직 완료한 기록이 없어요.</p>';
  } else {
    renderReviewList();
  }

  reviewList.hidden = !reviewList.hidden;
}

// 시작 버튼의 텍스트와 스타일을 갱신합니다.
function updateStartButton() {
  startButton.classList.remove("active", "paused");

  if (timerRunning) {
    startButton.textContent = "일시정지";
    startButton.classList.add("active");
  } else if (isPaused) {
    startButton.textContent = "계속하기";
    startButton.classList.add("paused");
  } else if (timerCompleted) {
    startButton.textContent = "다시 시작";
  } else {
    startButton.textContent = "답변 시작";
  }
}

// 답변 완료 버튼 상태를 갱신합니다.
function updateCompleteButton() {
  completeButton.disabled = !(timerRunning || isPaused);
}

// 타이머의 시각 효과를 초기화합니다.
function clearTimerVisuals() {
  timerElement.classList.remove("warning", "completed");
  mainCard.classList.remove("completed");
  timerBox.classList.remove("completed");
}

// 타이머를 완전히 멈추고 상태를 초기화합니다.
function resetTimerState(resetTime) {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }

  timerRunning = false;
  isPaused = false;
  timerCompleted = false;

  if (resetTime) {
    remainingTime = 60;
  }

  updateTimerDisplay();
  updateStartButton();
  updateCompleteButton();
  clearTimerVisuals();
}

// 60초 카운트다운을 시작합니다.
function startTimer() {
  if (timerRunning) {
    pauseTimer();
    return;
  }

  if (isPaused) {
    isPaused = false;
    timerRunning = true;
    timerMessage.textContent = "답변을 준비해보세요.";
    updateTimerDisplay();
    updateStartButton();
    updateCompleteButton();
  } else {
    practiceCount = practiceCount + 1;
    updatePracticeCount();
    remainingTime = 60;
    timerCompleted = false;
    timerRunning = true;
    timerMessage.textContent = "답변을 준비해보세요.";
    clearTimerVisuals();
    updateTimerDisplay();
    updateStartButton();
    updateCompleteButton();
  }

  timerId = setInterval(function () {
    remainingTime = remainingTime - 1;
    updateTimerDisplay();

    if (remainingTime <= 0) {
      clearInterval(timerId);
      timerId = null;
      timerRunning = false;
      isPaused = false;
      timerCompleted = false;
      updateStartButton();
      updateCompleteButton();
      timerMessage.textContent = "답변 시간이 종료되었습니다!";
    }
  }, 1000);
}

// 타이머를 일시정지합니다.
function pauseTimer() {
  if (!timerRunning) {
    return;
  }

  clearInterval(timerId);
  timerId = null;
  timerRunning = false;
  isPaused = true;
  timerMessage.textContent = "일시정지되었습니다.";
  updateStartButton();
  updateCompleteButton();
}

// 현재 답변 연습을 끝내고 현재 남은 시간을 유지합니다.
function completeTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }

  const usedSeconds = 60 - remainingTime;
  reviewRecords.push({
    question: questions[currentQuestionIndex],
    usedSeconds: usedSeconds
  });

  timerRunning = false;
  isPaused = false;
  timerCompleted = true;
  timerElement.classList.add("completed");
  mainCard.classList.add("completed");
  timerBox.classList.add("completed");
  timerMessage.textContent = "답변을 완료했습니다!";
  updateTimerDisplay();
  updateStartButton();
  updateCompleteButton();
  renderReviewList();
}

// 다른 질문으로 넘어가면서 기존 타이머를 완전히 종료합니다.
function goToNextQuestion() {
  resetTimerState(true);
  showNextQuestion();
  timerMessage.textContent = "새로운 질문을 확인해보세요.";
}

// 페이지를 열면 첫 질문을 보여줍니다.
showNextQuestion();
updateTimerDisplay();
updatePracticeCount();
renderReviewList();
updateStartButton();
updateCompleteButton();

// 버튼 클릭 이벤트를 연결합니다.
startButton.addEventListener("click", startTimer);
completeButton.addEventListener("click", completeTimer);
nextButton.addEventListener("click", goToNextQuestion);
practiceCountElement.addEventListener("click", toggleReviewList);
