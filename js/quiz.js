/**
 * 100 Multiple-Choice General Knowledge Quiz Bank & 5-Stage HP Recovery Controller
 * (2 fixed opening questions + 3 random questions from 100-question bank)
 */
window.BawiboQuiz = (() => {
  const TOTAL_STEPS = 5;

  const FIXED_QUESTIONS = [
    {
      q: '가위바위보 게임 주최자의 모든 잘못의 책임은 누구에게 있는가요?',
      options: ['전도사님', '임원 선생님', '부장 선생님', '유아부 선생님'],
      answer: 2
    },
    {
      q: '불의를 보면 항상 주먹을 불끈 쥐고, 잘 참는 사람은 누구인가요?',
      options: ['소년 영웅 홍길동', '가위바위보 게임 주최자', '달려라 하니', '어벤져스 중 아이언맨'],
      answer: 1
    }
  ];

  const QUIZ_BANK = [
    // 1~10: 자연 & 동물
    { q: '지구에서 가장 큰 포유류 동물은 무엇일까요?', options: ['아프리카 코끼리', '대왕고래(흰수염고래)', '기린', '하마'], answer: 1 },
    { q: '거미의 다리는 모두 몇 개일까요?', options: ['6개', '8개', '10개', '12개'], answer: 1 },
    { q: '곤충의 다리는 모두 몇 개일까요?', options: ['4개', '6개', '8개', '10개'], answer: 1 },
    { q: '다음 중 하늘을 날지 못하는 새는?', options: ['독수리', '참새', '타조', '제비'], answer: 2 },
    { q: '판다가 가장 좋아하는 주식(먹이)은 무엇일까요?', options: ['대나무', '사과', '당근', '고구마'], answer: 0 },
    { q: '낙타의 혹 속에 주로 저장되어 있는 것은 무엇일까요?', options: ['물', '지방', '모래', '공기'], answer: 1 },
    { q: '문어의 심장은 모두 몇 개일까요?', options: ['1개', '2개', '3개', '4개'], answer: 2 },
    { q: '다음 중 양서류에 속하는 동물은?', options: ['거북이', '개구리', '뱀', '악어'], answer: 1 },
    { q: '세상에서 가장 빠른 육상 동물은 무엇일까요?', options: ['사자', '치타', '말', '타조'], answer: 1 },
    { q: '벌이 꽃에서 꿀을 모을 때 함께 옮겨 주어 열매를 맺게 돕는 것은?', options: ['꽃가루', '나뭇잎', '빗물', '흙'], answer: 0 },

    // 11~20: 우주 & 과학
    { q: '태양계에서 가장 큰 행성은 무엇일까요?', options: ['지구', '화성', '목성', '토성'], answer: 2 },
    { q: '태양에서 가장 가까운 행성은 무엇일까요?', options: ['수성', '금성', '지구', '화성'], answer: 0 },
    { q: '물이 얼음이 되는 온도(어는점)는 섭씨 몇 도일까요?', options: ['0도', '10도', '50도', '100도'], answer: 0 },
    { q: '물이 끓어서 수증기가 되는 온도(끓는점)는 섭씨 몇 도일까요?', options: ['50도', '80도', '100도', '120도'], answer: 2 },
    { q: '지구가 태양 주위를 한 바퀴 도는 데 걸리는 시간은 약 얼마일까요?', options: ['1일', '1주일', '1달', '1년(365일)'], answer: 3 },
    { q: '지구의 유일한 자연 위성은 무엇일까요?', options: ['태양', '달', '화성', '북극성'], answer: 1 },
    { q: '식물이 햇빛을 받아 양분을 만드는 과정을 무엇이라 할까요?', options: ['증산작용', '광합성', '호흡', '발효'], answer: 1 },
    { q: '무지개는 보통 몇 가지 색으로 이루어져 있다고 할까요?', options: ['5가지', '6가지', '7가지', '9가지'], answer: 2 },
    { q: '소리와 빛 중에서 더 빠르게 전달되는 것은 무엇일까요?', options: ['소리', '빛', '둘 다 같다', '날씨에 따라 다르다'], answer: 1 },
    { q: '자석의 같은 극(N극과 N극)을 가까이 대면 어떻게 될까요?', options: ['서로 밀어낸다', '서로 끌어당긴다', '아무 변화가 없다', '자석의 힘이 사라진다'], answer: 0 },

    // 21~30: 한국 지리 & 문화
    { q: '대한민국의 수도는 어디일까요?', options: ['부산', '인천', '서울', '대전'], answer: 2 },
    { q: '한글을 창제하신 조선 시대의 왕은 누구일까요?', options: ['태조', '세종대왕', '정조', '영조'], answer: 1 },
    { q: '대한민국의 국기 이름은 무엇일까요?', options: ['무궁화', '태극기', '애국가', '성조기'], answer: 1 },
    { q: '우리나라의 국화(나라꽃)는 무엇일까요?', options: ['진달래', '개나리', '벚꽃', '무궁화'], answer: 3 },
    { q: '우리나라에서 가장 큰 섬은 어디일까요?', options: ['울릉도', '거제도', '제주도', '강화도'], answer: 2 },
    { q: '한라산이 있는 우리나라의 도시는 어디일까요?', options: ['강원도', '제주도', '경상북도', '전라남도'], answer: 1 },
    { q: '추석에 주로 만들어 먹는 대표적인 전통 음식은?', options: ['떡국', '송편', '만두', '팥죽'], answer: 1 },
    { q: '설날 아침에 한 살을 더 먹으며 주로 먹는 음식은?', options: ['송편', '떡국', '부침개', '냉면'], answer: 1 },
    { q: '우리나라의 화폐 단위는 무엇일까요?', options: ['달러', '엔', '원', '위안'], answer: 2 },
    { q: '임진왜란 때 거북선을 이끌고 나라를 지킨 장군은 누구일까요?', options: ['강감찬', '을지문덕', '이순신', '김유신'], answer: 2 },

    // 31~40: 세계 지리 & 상식
    { q: '세계에서 면적이 가장 넓은 나라는 어디일까요?', options: ['미국', '중국', '러시아', '캐나다'], answer: 2 },
    { q: '에펠탑이 있는 프랑스의 수도는 어디일까요?', options: ['런던', '파리', '로마', '베를린'], answer: 1 },
    { q: '이탈리아의 전통 음식으로 둥글고 넓적한 도우 위에 토핑을 얹어 굽는 음식은?', options: ['초밥', '피자', '타코', '카레'], answer: 1 },
    { q: '피라미드와 스핑크스로 유명한 나라는 어디일까요?', options: ['그리스', '이집트', '인도', '브라질'], answer: 1 },
    { q: '자유의 여신상이 있는 나라는 어디일까요?', options: ['영국', '프랑스', '미국', '호주'], answer: 2 },
    { q: '캥거루와 코알라가 많이 사는 나라는 어디일까요?', options: ['호주', '캐나다', '일본', '스페인'], answer: 0 },
    { q: '세계에서 가장 높은 산의 이름은 무엇일까요?', options: ['백두산', '후지산', '에베레스트산', '알프스산'], answer: 2 },
    { q: '올림픽 기에 그려진 다섯 개의 고리는 무엇을 뜻할까요?', options: ['다섯 개의 계절', '오대양 육대주의 다섯 대륙', '다섯 가지 스포츠', '다섯 명의 선수'], answer: 1 },
    { q: '동계 올림픽과 하계 올림픽은 각각 몇 년마다 열릴까요?', options: ['2년', '3년', '4년', '5년'], answer: 2 },
    { q: '축구 경기에서 한 팀당 경기장에 들어가는 선수 수는 몇 명일까요?', options: ['9명', '10명', '11명', '12명'], answer: 2 },

    // 41~50: 인체 & 건강
    { q: '사람의 몸에서 피를 온몸으로 보내는 펌프 역할을 하는 기관은?', options: ['폐', '위', '심장', '간'], answer: 2 },
    { q: '사람이 숨을 들이마실 때 꼭 필요한 기체는 무엇일까요?', options: ['질소', '산소', '이산화탄소', '헬륨'], answer: 1 },
    { q: '어른의 영구치는 사랑니를 제외하고 보통 몇 개일까요?', options: ['20개', '24개', '28개', '36개'], answer: 2 },
    { q: '뼈를 튼튼하게 하기 위해 우유나 멸치에 많이 들어있는 영양소는?', options: ['비타민 C', '칼슘', '철분', '식이섬유'], answer: 1 },
    { q: '감기를 예방하기 위해 외출 후 가장 먼저 해야 할 위생 습관은?', options: ['손 씻기', '모자 쓰기', 'TV 보기', '낮잠 자기'], answer: 0 },
    { q: '우리 몸에서 음식물을 소화시키는 데 가장 먼저 작용하는 곳은?', options: ['입(치아와 침)', '심장', '폐', '신장'], answer: 0 },
    { q: '햇빛을 쬐면 우리 몸에서 만들어지는 비타민은 무엇일까요?', options: ['비타민 A', '비타민 C', '비타민 D', '비타민 E'], answer: 2 },
    { q: '사람의 정상 체온은 보통 섭씨 몇 도 안팎일까요?', options: ['34.5도', '36.5도', '38.5도', '40.5도'], answer: 1 },
    { q: '손톱과 발톱을 이루는 주된 성분은 무엇일까요?', options: ['칼슘', '단백질(케라틴)', '지방', '탄수화물'], answer: 1 },
    { q: '눈이 나빠지는 것을 막기 위해 어두운 곳에서 하면 안 되는 행동은?', options: ['잠자기', '스마트폰 보기', '눈 감고 쉬기', '음악 듣기'], answer: 1 },

    // 51~60: 수학 & 시간 & 달력
    { q: '1년은 모두 몇 달일까요?', options: ['10달', '12달', '14달', '16달'], answer: 1 },
    { q: '일주일은 모두 며칠일까요?', options: ['5일', '6일', '7일', '8일'], answer: 2 },
    { q: '하루는 모두 몇 시간일까요?', options: ['12시간', '24시간', '36시간', '48시간'], answer: 1 },
    { q: '1시간은 몇 분일까요?', options: ['30분', '50분', '60분', '100분'], answer: 2 },
    { q: '삼각형의 세 각을 모두 더하면 몇 도가 될까요?', options: ['90도', '180도', '270도', '360도'], answer: 1 },
    { q: '사각형의 네 각을 모두 더하면 몇 도가 될까요?', options: ['180도', '270도', '360도', '540도'], answer: 2 },
    { q: '1부터 10까지의 숫자를 모두 더하면 얼마일까요?', options: ['45', '50', '55', '60'], answer: 2 },
    { q: '윤년이 아닌 평년의 2월은 며칠까지 있을까요?', options: ['28일', '29일', '30일', '31일'], answer: 0 },
    { q: '시계의 짧은 바늘이 가리키는 것은 무엇일까요?', options: ['초', '분', '시', '날짜'], answer: 2 },
    { q: '1킬로미터(1km)는 몇 미터(m)일까요?', options: ['10m', '100m', '1,000m', '10,000m'], answer: 2 },

    // 61~70: 생활 & 안전 & 예절
    { q: '횡단보도 신호등에서 건너가도 좋다는 색깔은 무엇일까요?', options: ['빨간색', '노란색', '초록색', '파란 보라색'], answer: 2 },
    { q: '불이 났을 때 신고하는 우리나라의 전화번호는 몇 번일까요?', options: ['112', '114', '119', '120'], answer: 2 },
    { q: '범죄 신고나 경찰의 도움이 필요할 때 거는 전화번호는?', options: ['112', '114', '119', '131'], answer: 0 },
    { q: '엘리베이터가 고장 나거나 불이 났을 때 이용해야 하는 곳은?', options: ['엘리베이터', '계단', '에스컬레이터', '창문'], answer: 1 },
    { q: '자동차에 탈 때 안전을 위해 반드시 매야 하는 것은?', options: ['목도리', '안전벨트', '운동화 끈', '가방 끈'], answer: 1 },
    { q: '어른께 물건을 드리거나 받을 때는 어떻게 하는 것이 바른 예절일까요?', options: ['한 손으로 던진다', '두 손으로 공손히 드린다', '발로 민다', '뒤돌아서 준다'], answer: 1 },
    { q: '도서관에서 지켜야 할 가장 기본적인 예절은?', options: ['크게 노래 부르기', '조용히 하기', '뛰어다니기', '음식 먹기'], answer: 1 },
    { q: '전기를 절약하기 위해 방을 나갈 때 해야 할 행동은?', options: ['창문 다 열기', '전등 끄기', '냉장고 문 열기', '수도꼭지 틀기'], answer: 1 },
    { q: '플라스틱, 캔, 종이 등을 종류별로 나누어 버리는 것을 무엇이라 할까요?', options: ['분리수거', '소각', '매립', '포장'], answer: 0 },
    { q: '비 오는 날 길에서 쓰면 앞이 잘 보이는 투명한 색깔의 우산은?', options: ['검정 우산', '투명 우산', '빨간 우산', '노란 우산'], answer: 1 },

    // 71~80: 성경 & 교양 상식
    { q: '성경에서 하나님이 세상을 창조하신 기간은 며칠이고, 쉬신 날은 몇째 날일까요?', options: ['5일 창조, 6일째 휴식', '6일 창조, 7일째 안식', '7일 창조, 8일째 휴식', '3일 창조, 4일째 휴식'], answer: 1 },
    { q: '큰 홍수 때 하나님 말씀에 순종해 방주를 만든 사람은 누구일까요?', options: ['모세', '노아', '아브라함', '다윗'], answer: 1 },
    { q: '물맷돌로 거인 골리앗을 쓰러뜨린 소년은 누구일까요?', options: ['요셉', '다윗', '솔로몬', '삼손'], answer: 1 },
    { q: '예수님이 태어나신 날을 기념하는 절기는 무엇일까요?', options: ['부활절', '추수감사절', '성탄절(크리스마스)', '어린이날'], answer: 2 },
    { q: '모세가 하나님의 말씀을 받아 백성을 이끌고 건넌 바다는 어디일까요?', options: ['동해', '홍해', '지중해', '서해'], answer: 1 },
    { q: '삼손의 엄청난 힘의 비밀이 숨겨져 있던 곳은 어디였을까요?', options: ['손톱', '머리카락', '신발', '목걸이'], answer: 1 },
    { q: '요나가 큰 물고기 뱃속에서 며칠 동안 지내며 기도했을까요?', options: ['1일', '3일', '7일', '40일'], answer: 1 },
    { q: '예수님께서 보리떡 다섯 개와 물고기 두 마리로 많은 사람을 먹이신 기적을 무엇이라 할까요?', options: ['오병이어 기적', '십계명', '천지창조', '바벨탑'], answer: 0 },
    { q: '성경의 가장 첫 번째 책의 이름은 무엇일까요?', options: ['출애굽기', '시편', '창세기', '마태복음'], answer: 2 },
    { q: '지혜의 왕으로 유명하며 아기 재판 이야기로도 잘 알려진 왕은?', options: ['사울', '솔로몬', '헤롯', '아합'], answer: 1 },

    // 81~90: 음악 & 미술 & 스포츠
    { q: '피아노의 검은 건반과 흰 건반을 연주할 때 보통 몇 옥타브 음계는 도레미파솔라시도 몇 음일까요?', options: ['5음', '6음', '7음(도~시)', '10음'], answer: 2 },
    { q: '빨간색과 노란색을 섞으면 어떤 색이 될까요?', options: ['초록색', '주황색', '보라색', '검정색'], answer: 1 },
    { q: '파란색과 노란색을 섞으면 어떤 색이 될까요?', options: ['초록색', '주황색', '보라색', '갈색'], answer: 0 },
    { q: '빨간색과 파란색을 섞으면 어떤 색이 될까요?', options: ['초록색', '주황색', '보라색', '분홍색'], answer: 2 },
    { q: '농구 경기에서 공을 림(바스켓)에 넣으면 보통 몇 점을 얻나요?', options: ['1점', '2점', '4점', '5점'], answer: 1 },
    { q: '야구에서 투수가 공을 던져 타자가 삼진을 당하려면 스트라이크가 몇 개 필요할까요?', options: ['2개', '3개', '4개', '5개'], answer: 1 },
    { q: '태권도에서 가장 높은 단계의 띠 색깔은 보통 무엇일까요?', options: ['흰띠', '노란띠', '파란띠', '검은띠'], answer: 3 },
    { q: '바이올린은 어떻게 소리 내는 악기일까요?', options: ['입으로 불어서', '활로 줄을 켜서', '손으로 두드려서', '발로 밟아서'], answer: 1 },
    { q: '사물놀이 악기 네 가지에 속하지 않는 것은?', options: ['장구', '북', '징', '피아노'], answer: 3 },
    { q: '하얀 도화지에 모든 색을 다 섞으면 점점 어떤 색에 가까워질까요?', options: ['하얀색', '어두운 검정/갈색', '투명한 색', '하늘색'], answer: 1 },

    // 91~100: 음식 & 계절 & 기타 상식
    { q: '우리나라의 사계절 순서로 올바른 것은?', options: ['봄-여름-가을-겨울', '봄-가을-여름-겨울', '여름-봄-가을-겨울', '겨울-가을-여름-봄'], answer: 0 },
    { q: '사과, 딸기, 토마토 중에서 붉은색 채소/과일이 아닌 것은?', options: ['사과', '딸기', '바나나', '토마토'], answer: 2 },
    { q: '김치를 담글 때 가장 많이 사용하는 주재료 채소는?', options: ['배추', '감자', '옥수수', '시금치'], answer: 0 },
    { q: '두부는 주로 무엇으로 만들까요?', options: ['쌀', '콩', '밀가루', '옥수수'], answer: 1 },
    { q: '가을이 되면 나뭇잎의 색이 빨갛고 노랗게 변하는 현상을 무엇이라 할까요?', options: ['새싹', '단풍', '서리', '안개'], answer: 1 },
    { q: '개나리와 벚꽃이 가장 활짝 피는 계절은 언제일까요?', options: ['봄', '여름', '가을', '겨울'], answer: 0 },
    { q: '눈사람을 만들 수 있고 스키를 타기 좋은 계절은 언제일까요?', options: ['봄', '여름', '가을', '겨울'], answer: 3 },
    { q: '컴퓨터에서 글자를 입력할 때 사용하는 장치는 무엇일까요?', options: ['모니터', '키보드', '스피커', '프린터'], answer: 1 },
    { q: '종이를 자를 때 사용하는 학용품은 무엇일까요?', options: ['풀', '가위', '지우개', '자'], answer: 1 },
    { q: '가위, 바위, 보 게임에서 "바위"를 이기는 손 모양은 무엇일까요?', options: ['가위', '바위', '보', '없다'], answer: 2 }
  ];

  let ui = null;
  let playerId = '';
  let questions = [];
  let currentStep = 0; // 0..4 (5 stages)
  let answered = false;

  function init(uiHelpers) {
    ui = uiHelpers;
  }

  function pickRandomQuestions(count = 3) {
    const indices = Array.from({ length: QUIZ_BANK.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices.slice(0, count).map((idx) => QUIZ_BANK[idx]);
  }

  function start(id) {
    playerId = id;
    questions = [...FIXED_QUESTIONS, ...pickRandomQuestions(3)];
    currentStep = 0;
    answered = false;
    ui.showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    answered = false;
    const item = questions[currentStep];
    const stepEl = document.getElementById('quiz-step-badge');
    const progressEl = document.getElementById('quiz-progress-fill');
    const qTextEl = document.getElementById('quiz-question-text');
    const optionsEl = document.getElementById('quiz-options');
    const feedbackEl = document.getElementById('quiz-feedback');
    const failActionsEl = document.getElementById('quiz-fail-actions');

    stepEl.textContent = `${currentStep + 1}단계 / ${TOTAL_STEPS}단계`;
    progressEl.style.width = `${((currentStep + 1) / TOTAL_STEPS) * 100}%`;
    qTextEl.textContent = item.q;
    feedbackEl.className = 'quiz-feedback hidden';
    feedbackEl.textContent = '';
    failActionsEl.classList.add('hidden');

    optionsEl.innerHTML = '';
    const labels = ['①', '②', '③', '④'];
    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.type = 'button';
      btn.innerHTML = `<span class="quiz-opt-num">${labels[idx]}</span><span class="quiz-opt-text"></span>`;
      btn.querySelector('.quiz-opt-text').textContent = optText;
      btn.addEventListener('click', () => handleAnswer(idx));
      optionsEl.appendChild(btn);
    });
  }

  function handleAnswer(selectedIdx) {
    if (answered) return;
    answered = true;

    const item = questions[currentStep];
    const buttons = document.querySelectorAll('#quiz-options .quiz-option-btn');
    const feedbackEl = document.getElementById('quiz-feedback');
    const failActionsEl = document.getElementById('quiz-fail-actions');

    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === item.answer) {
        btn.classList.add('correct');
      } else if (idx === selectedIdx && selectedIdx !== item.answer) {
        btn.classList.add('wrong');
      }
    });

    if (selectedIdx === item.answer) {
      if (currentStep < TOTAL_STEPS - 1) {
        window.BawiboAudio.quizCorrect();
        feedbackEl.className = 'quiz-feedback success';
        feedbackEl.textContent = `정답입니다! ${currentStep + 2}단계로 넘어갑니다...`;
        setTimeout(() => {
          currentStep += 1;
          renderQuestion();
        }, 850);
      } else {
        // Passed all 5 stages!
        window.BawiboStorage.restoreHp(playerId);
        window.BawiboAudio.hpRestore();
        feedbackEl.className = 'quiz-feedback success';
        feedbackEl.textContent = '5단계 모두 통과! 체력(HP) 5개가 완전히 회복되었습니다!';
        setTimeout(() => {
          ui.toast('퀴즈 5단계 통과! 체력(HP)이 5개로 회복되었습니다!', 'success');
          ui.showScreen('main');
        }, 1200);
      }
    } else {
      window.BawiboAudio.quizWrong();
      feedbackEl.className = 'quiz-feedback error';
      feedbackEl.textContent = `아쉽습니다! 정답은 "${item.options[item.answer]}" 입니다.`;
      failActionsEl.classList.remove('hidden');
    }
  }

  function retryFromStep1() {
    window.BawiboAudio.click();
    start(playerId);
  }

  return {
    init,
    start,
    retryFromStep1
  };
})();
