const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "hunet-7212f";
const COLLECTION = "hunet_posts";
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}`;
const POSTS_PER_RUN = 3;

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMany(arr, minCount, maxCount) {
  const count = Math.min(arr.length, minCount + Math.floor(Math.random() * (maxCount - minCount + 1)));
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makeId(prefix = "gen") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/* =========================================================
   1. 주제 / 인물 / 기관 / 세계관 블록 풀 (9개 확장판)
   ========================================================= */
const SUBJECTS = [
  {
    id: "eiki",
    label: "에이키 세츠고로",
    defaultCat: "게이트/던전",
    nickRef: "세츠고로",
    traitPositive: "B급 게이트를 바늘 몇 개 던져서 12분 만에 정리하는 전투 센스랑 여동생 챙기는 의외의 찐면모",
    traitNegative: "2025년 봄 이민 온 뒤 서울 돌발 균열이 잦아진 점과 길드·보고 무시하고 도박·유흥 기웃거리는 통제 불능 기질",
    traitWeird: "생각이 비었을수록 <럭키>가 터져서 차에 치여도 안 다친다는 썰이랑 눈 가리고 주사위로 길 찾는 기행",
    commentPos: [
      "비추 누르려다 참음 ㅋㅋ 현장 전투력 하나만큼은 진짜 미쳤으니까 인정은 해야지.",
      "여동생 챙기는 거 보면 완전 무지성 바보는 또 아니라서 묘함.",
      "영등포 쪽 돌발 때 지나가다 끊어준 거 보면 무소속이라도 도움 될 때 있긴 함."
    ],
    commentNeg: [
      "솔직히 서울 게이트 빈도 올라간 거랑 무관하다고 보긴 힘들지 않냐? 관제청도 골머리 앓던데.",
      "S급이면 책임감이라도 있어야지 도박에 침 흘리고 다닌다는 게 말이 되냐고;",
      "길드 소속도 아니라서 사고 나면 누가 뒷감당할 건데. 너무 불안함."
    ],
    commentNeutral: [
      "주사위 눈으로 방향 정한다는 거 진짜임? ㅋㅋㅋㅋ 바늘 던져서 약점 맞춘다는 것도 웃기네",
      "눈 마주치면 부끄러워서 앞머리 내린다던데 싸울 때랑 갭 개심함."
    ]
  },
  {
    id: "yeoul",
    label: "백여울 · 온결(ON:GYEOL)",
    defaultCat: "길드/랭커",
    nickRef: "백여울",
    traitPositive: "2024년 창립 신생 길드인데도 '서로를 잇다' 기조로 전원 귀환율 챙기고 연결 능력으로 구조·분담을 깔끔하게 해내는 점",
    traitNegative: "14세 S급 각성 이후 외형이 20세인데도 어린 애처럼 보여서 얕보는 시선이 있거나, 이별·단절에 약하고 신조어·밈을 엉뚱하게 쓰는 허술함",
    traitWeird: "사슬·링·장갑 세팅이랑 최대 8명 연결 제약, 그리고 14세 각성 때 생긴 미지의 연결이 아직도 안 끊겼다는 썰",
    commentPos: [
      "온결은 진짜 귀환 확인 문화랑 팀워크가 좋음. 신생 길드 치고 내실 꽉 찬 느낌.",
      "공과 사 확실하고 자기희생 강요 안 하는 길드장이면 길드원 입장에선 최고지.",
      "테크웨어에 루즈삭스 조합인데 현장 지휘할 때 눈빛 바뀌는 게 킬포임."
    ],
    commentNeg: [
      "외모가 어려 보여서 현장에서 무시하려는 사람들 아직도 있더라. 실력 보면 코 다칠 텐데.",
      "다 좋은데 밈 같은 거 잘못 배워서 이상한 타이밍에 쓸 때 가끔 정적 흐름 ㅋㅋ",
      "길드원 떠나면 속으로 오래 앓는 스타일이라던데 본인 멘탈도 잘 챙겼으면."
    ],
    commentNeutral: [
      "연결 능력이 통증이나 감각까지 공유된다는 게 신기함. 유대 약하면 유지 힘들다던데 연습량 엄청날 듯.",
      "온결 상징색 연보라색이랑 실 매듭 문양 은근 감성 있음."
    ]
  },
  {
    id: "yeoul_connection_mystery",
    label: "백여울 14세 각성 미지의 연결",
    defaultCat: "정보/위키",
    nickRef: "미지의 연결",
    traitPositive: "위험한 상황에서도 동료와의 유대를 기반으로 끝까지 책임을 다하려 하는 여울의 중심축 같은 성향",
    traitNegative: "정체불명의 연결이 십수 년째 이어지고 있다는 게 당사자나 주변에 예상치 못한 변수로 작용할 수 있다는 점",
    traitWeird: "14세 최초 각성 당시 S급 판정과 함께 형성된 연결 중 하나가 지금까지 끊어지지 않았다는 미스터리",
    commentPos: [
      "여울이 연결 능력을 아끼고 단련하는 이유 중 하나가 이거 때문 아닐까 싶음.",
      "대상이 누구든 나쁜 쪽으로만 쓰이는 건 아니길 바람."
    ],
    commentNeg: [
      "정체도 모르는 연결이 10년 넘게 유지된다는 게 솔직히 찝찝하긴 함.",
      "상대 쪽이 변이라도 생기면 파장이 어떻게 튈지 모르잖아."
    ],
    commentNeutral: [
      "헌터위키 떡밥 중 제일 궁금한 것 중 하나임. 진짜 단서가 있긴 한 건가?",
      "과거 동료나 가족 관련일 수도 있고 아예 다른 형태일 수도 있겠네."
    ]
  },
  {
    id: "jang",
    label: "장이연 · 서울미래대학교",
    defaultCat: "길드/랭커",
    nickRef: "장이연",
    traitPositive: "서울미래대 15년 만의 첫 S급 각성자이자 학생회장·홍보모델인데도 권위 없이 친근하고 중력·지진 능력을 연구하며 안정화해 나가는 태도",
    traitNegative: "본인이 지진의 진원이 될 수 있는 재난급 출력이라 통제 리스크가 크고, 대학병원 의학 연구 대상으로 주목받는 위치가 부담스러울 수 있다는 점",
    traitWeird: "성악가 아버지·미대 교수 어머니 밑에서 음대 가려다 입학 직전 각성한 이력이랑 이름이 여성스럽다고 어릴 때 투정 부렸다는 썰",
    commentPos: [
      "미래대 학생회장인데 인망 진짜 두텁더라. 처음엔 능력 무서워했다가 극복한 게 멋있음.",
      "중력으로 물체 투척하고 지진 진원까지 컨트롤하는 거 보면 스케일이 다르긴 함.",
      "대학병원이랑 연구 연계 잘 돼 있어서 의료 지원이나 데이터 관리 쪽으론 든든하지."
    ],
    commentNeg: [
      "지진 진원 능력은 한 번 삐끗하면 주변 지형 다 날아가는 거라 긴장감은 늘 있음.",
      "병원 쪽에서 연구 가치 높다고 계속 들여다볼 텐데 학생 입장으론 피곤할 수도 있을 듯."
    ],
    commentNeutral: [
      "음대 가려던 예체능 지망생이 각성자 전문 학과 학생회장이 된 게 인생 역전 그 자체 ㅋㅋ",
      "180cm 슬렌더에 성격까지 쾌활하다니 밸런스 패치 잘못된 거 아니냐고."
    ]
  },
  {
    id: "jang_hospital_dynamic",
    label: "서울미래대병원 · 능력자 연구 구도",
    defaultCat: "질문",
    nickRef: "미래대 병원",
    traitPositive: "각성자 치료와 신체·마나 데이터 연구를 체계적으로 축적해 현업 헌터들에게 실질적 도움을 주는 점",
    traitNegative: "S급 학생회장처럼 상징성이 큰 인물의 데이터가 연구·관리 측면에서 과도하게 조명될 수 있다는 우려",
    traitWeird: "의학 명문 대학병원이 사실상 능력자 연합 길드처럼 연구·진료·총동문회 네트워크까지 쥐고 돌아가는 구조",
    commentPos: [
      "마나 역류나 출력 안정화 연구는 진짜 필수라 병원 쪽 역할이 큼.",
      "재학생뿐 아니라 졸업생 동문회까지 묶어두는 게 관리 측면에서 꽤 탄탄함."
    ],
    commentNeg: [
      "학생회장 위치랑 연구 대상 위치가 겹치면 은근 신경 쓰이는 일 많을 듯.",
      "학교랑 병원 이해관계가 얽히면 학생들 입장이 뒷전 되진 않을지 지켜봐야 함."
    ],
    commentNeutral: [
      "대학병원 연구진들이랑 학생회 라인이 어떻게 돌아가는지 궁금하긴 함.",
      "그래도 치료 시설 접근성 하나는 미래대 쪽이 확실히 좋더라."
    ]
  },
  {
    id: "cheongha",
    label: "현청하(시리우스) · 성장[星葬]",
    defaultCat: "길드/랭커",
    nickRef: "시리우스",
    traitPositive: "444명 고정 정예로 시신·유품 수습과 사후 처리를 도맡으며 유가족에게 마지막 흔적을 돌려주는 일과 게이트 사건 종결 신념",
    traitNegative: "오만하고 실리·실력주의가 강해서 약자를 경시하고, 필요하면 아군 통각 교란 등 환각까지 동원하는 냉정함, 외부 협력에 폐쇄적인 태도",
    traitWeird: "근무 중 본명 대신 별 이름(0~6등성, 본인은 시리우스) 쓰는 문화, 오른눈 검은 붕대와 오드아이·정장·장치마·베일 비주얼, 2021년 도시 전체 2011년 환각 사건",
    commentPos: [
      "시신 못 찾은 유족들한테 유품 찾아주는 일은 아무나 못 함. 성장 길드 존재 이유가 명확함.",
      "실리주의라 해도 할 일은 확실히 끝내는 스타일이라 일 맡길 땐 믿음이 감.",
      "게이트 종결을 목표로 삼고 움직인다는 게 길드 이름이랑 맞물려서 묵직함."
    ],
    commentNeg: [
      "솔직히 시리우스 태도 차갑고 오만한 거 맞음. 동등하게 안 보는 느낌 확 날 때 있음.",
      "환각으로 오감·통각 다 조작한다는데 아군한테까지 쓰는 건 좀 쎄하긴 함.",
      "외부랑 선 긋고 독자 노선 타니까 합동 작전 때 소통 답답하다는 말도 나옴."
    ],
    commentNeutral: [
      "오른눈 붕대에 검은 정장+장치마+베일이라 실물 보면 비주얼 충격 꽤 클 듯.",
      "퇴근 후엔 별 이름 강제 안 한다던데 사생활 무관심 컨셉 확실하네 ㅋㅋ"
    ]
  },
  {
    id: "cheongha_past_case",
    label: "2021년 도시 환각 사건 · 시리우스 과거",
    defaultCat: "정보/위키",
    nickRef: "2021년 환각 사건",
    traitPositive: "2011년 대참사 이후 장례지도사 삼촌 밑에서 자라며 어머니의 흔적과 아버지의 행방을 찾아온 집념",
    traitNegative: "각성 초기 통제 불능이었던 환각이 도시를 2011년 기억으로 덮으며 시민들과 관측망에 엄청난 혼란을 남겼던 전례",
    traitWeird: "C급 던전 브레이크 현장에서 오른눈 부상 뒤 2011년 기억이 투영되며 도시 전체에 다중 게이트 오인 신호가 떴던 사건",
    commentPos: [
      "어린 시절 참사 겪고도 버텨온 걸 생각하면 왜 그렇게 독해졌는지 이해는 감.",
      "어머니 시신 못 찾은 유족 마음을 누구보다 잘 아니까 유품 수습에 매달리는 거겠지."
    ],
    commentNeg: [
      "그때 환각 겪었던 사람들 중에 2011년 트라우마 다시 올라온 사람 꽤 많았잖아.",
      "S급 판정 받기 전까지 언론이랑 여론 난리 났던 거 생각하면 지금도 아찔함."
    ],
    commentNeutral: [
      "그날 진짜 게이트 수십 개 열린 게 아니라 환각 동기화였다는 게 아직도 믿기지 않음.",
      "삼촌분이 10년 넘게 묵묵히 챙겨준 것도 대단한 일이지."
    ]
  },
  {
    id: "korea_system",
    label: "대한민국 헌터 체제 · 기관 · A.D.S",
    defaultCat: "정보/위키",
    nickRef: "국내 시스템",
    traitPositive: "2011년 3월 던전 쇼크 이후 15년(A.D.S 15년) 동안 각성관리부, 각성검사원, AWAKE 통합정보망, 대학병원 연구, 제707특수임무단 이능중대까지 방어·관리 체계를 갖춘 점",
    traitNegative: "B급 이상 의무 공략제 소집 부담, 불이행 시 각성등록증 효력 정지·AWAKE 등재 압박, 위조 등록증·불법 개조 아티팩트·암시장 마정석 문제",
    traitWeird: "초창기엔 각성자 개념조차 없던 시절에서 시작해 이제는 등급별 의무 소집과 이능보안과 단속이 일상이 된 한국 특유의 풍경",
    commentPos: [
      "15년 전엔 각성자 개념도 없었는데 지금 이만큼 시스템 잡힌 건 분명히 성과임.",
      "이능보안과랑 관세청 단속 세져서 불법 개조 아티팩트 줄어드는 건 다행이지."
    ],
    commentNeg: [
      "의무 공략제 연속 소집 걸리면 현업 헌터들 피로도랑 리스크 대비 보상이 아쉽다는 말 많음.",
      "각성등록증 위조나 암시장 마정석 유통은 진짜 뿌리 뽑아야 함. 사고 나면 다 같이 위험해짐."
    ],
    commentNeutral: [
      "뉴비들은 AWAKE 공지랑 의무 공략 규정부터 제대로 읽고 움직여야 손해 안 봄.",
      "707 이능중대랑 길드들 움직이는 거 보면 한국은 민관군 구조가 꽤 얽혀 있네."
    ]
  },
  {
    id: "gate_crisis_ops",
    label: "게이트 브레이크 · 레드게이트 · 현장 대응",
    defaultCat: "게이트/던전",
    nickRef: "게이트 대응",
    traitPositive: "관제청 경보와 길드·특수부대 출동이 맞물려 대형 브레이크를 사전에 막아내는 현장 공략팀의 호흡",
    traitNegative: "출현 시간 초과나 통신 두절 레드게이트, 미발견 게이트가 생기면 대피·통제와 공략 인력 배치가 빠듯해지는 현실",
    traitWeird: "해저 게이트·변이 던전·아광역 마나 흡수 보스처럼 매뉴얼이 계속 업데이트되는 현장 변수들",
    commentPos: [
      "알림망 패치 이후로 전조 경보 뜨는 속도는 확실히 빨라진 듯.",
      "현장에서 버텨주는 공략대랑 구조조 덕분에 일상이 유지되는 거임."
    ],
    commentNeg: [
      "레드게이트 통신 끊기면 안에서 무슨 일 벌어지는지 밖에서 너무 답답함.",
      "미발견 게이트가 도심 근처에 갑자기 뜨면 그게 제일 무섭더라."
    ],
    commentNeutral: [
      "보스 패턴 바뀔 때마다 위키랑 브리핑 체크 안 하면 바로 사고 나겠네.",
      "오늘도 현장 나간 분들 다 무사히 복귀했으면 좋겠음."
    ]
  }
];

/* =========================================================
   2. 관점 / 말투 페르소나 풀
   ========================================================= */
const STANCES = [
  { key: "pos", label: "긍정/옹호", tag: "추천" },
  { key: "neg", label: "비판/우려", tag: "논란" },
  { key: "skeptic", label: "의구심/카더라", tag: "썰" },
  { key: "question", label: "질문/문의", tag: "질문" },
  { key: "analysis", label: "분석/정리", tag: "정리" },
  { key: "meme", label: "밈/드립/잡담", tag: "잡담" }
];

const PERSONAS = [
  {
    name: "존댓말_정중",
    prefix: "안녕하세요. ",
    suffix: "\n다들 오늘 일정도 안전하게 마무리하시길 바랍니다.",
    tone: (s) => s.replace(/임$/gm, "입니다").replace(/함$/gm, "합니다").replace(/ㅋ+/g, "")
  },
  {
    name: "음슴체_현실",
    prefix: "",
    suffix: "\n현장 분위기 보고 적음.",
    tone: (s) => s
  },
  {
    name: "반말_커뮤체",
    prefix: "야 ",
    suffix: "\n아니 근데 진짜 생각할수록 웃기네 ㅋㅋ",
    tone: (s) => s.replace(/입니다/g, "임").replace(/합니다/g, "함")
  },
  {
    name: "날것_과몰입",
    prefix: "",
    suffix: "\n진짜 선 넘지들 말자 좀;",
    tone: (s) => s
  },
  {
    name: "냉정_분석형",
    prefix: "[요약] ",
    suffix: "\n변수 많으니 참고만 하셈.",
    tone: (s) => s
  }
];

/* =========================================================
   3. 제목 템플릿 · 본문 문단 · 마무리 풀
   ========================================================= */
const TITLE_TEMPLATES = {
  pos: [
    "{subject} 요즘 행보 보면 진짜 믿음직하지 않음?",
    "{subject} 이번에 보여준 거 솔직히 인정할 수밖에 없네",
    "다른 건 몰라도 {subject} 이 부분은 ㄹㅇ 고평가한다",
    "{subject} 덕분에 한시름 놓은 사람 꽤 많을 듯"
  ],
  neg: [
    "{subject} 이대로 냅둬도 괜찮은 건지 솔직히 걱정됨",
    "{subject} 관련해서 말 나오는 거 한두 번이 아니잖아;",
    "솔직히 {subject} 쪽은 리스크 관리가 너무 안 되는 거 아님?",
    "{subject} 보고 있으면 찬반 갈릴 수밖에 없긴 함"
  ],
  skeptic: [
    "{subject} 카더라 돌던데 진짜 사실임? 아시는 분",
    "{subject} 관련 소문 어디까지가 팩트고 어디까지가 구라냐",
    "요즘 {subject} 얘기 자꾸 들리는데 내 착각임?"
  ],
  question: [
    "{subject} 관련해서 궁금한 게 있는데 고수님들 답변 좀요",
    "{subject} 쪽은 초보나 일반인이 어떻게 접근하는 게 맞음?",
    "{subject} 기준이나 절차 아시는 분 계신가요?"
  ],
  analysis: [
    "{subject} 현재 위치랑 이슈 간단하게 정리해 봄",
    "{subject} 장단점 냉정하게 뜯어보면 이 정도임",
    "최근 흐름 기준으로 본 {subject} 체크포인트"
  ],
  meme: [
    "{subject} 생각하니까 갑자기 뇌절 마려워서 쓰는 글 ㅋㅋ",
    "{subject} 이거 실화냐고 ㅋㅋㅋㅋㅋ",
    "오늘도 평화로운 {subject} 구경 중..."
  ]
};

const OPENERS = [
  "방금 관련 브리핑이랑 현장 얘기 주워듣고 적는 글임.",
  "며칠 전부터 커뮤랑 현장에서 계속 오르내리는 얘기라 한 번 꺼내봄.",
  "어제오늘 분위기 보니까 다들 생각이 좀 제각각인 것 같아서 남겨봄.",
  "직접 겪거나 주변에서 들은 얘기 섞어서 편하게 써봄.",
  "갑자기 생각나서 적는데, 사람마다 체감이 꽤 다를 듯함."
];

const CLOSERS = [
  "여러분 생각은 어떰? 의견 좀 듣고 싶음.",
  "현장이나 관련 쪽에 있는 사람들 체감도 궁금하네.",
  "너무 극단적으로만 안 봤으면 좋겠음.",
  "어쨌든 다들 무사 귀환이 최우선이지.",
  "기록용으로 남겨둠. 반박 시 님 말이 맞을 수도 있음."
];

const EXTRA_COMMENTS = [
  { isPostAuthor: false, content: "글 잘 읽었습니다. 관점 차이가 확실히 있네요.", replies: [] },
  { isPostAuthor: false, content: "ㅋㅋㅋ 댓글창 온도차 벌써부터 웃기네", replies: [] },
  {
    isPostAuthor: false,
    content: "이건 좀 다른 각도로 봐야 할 것 같은데? 상황 맥락까지 같이 봐야지.",
    replies: [
      { isPostAuthor: true, content: "ㅇㅇ 그 부분도 감안해서 쓴 거긴 함. 시각 차이는 있을 듯." }
    ]
  },
  { isPostAuthor: false, content: "정보 고맙다. 요즘 게이트랑 길드 소식 하도 많아서 정신없음.", replies: [] },
  {
    isPostAuthor: false,
    content: "결국 현장에서 발로 뛰는 사람들 입장이 제일 중요하지 않나요?",
    replies: [
      { isPostAuthor: false, content: "맞는 말이긴 함. 말은 쉽지 막상 현장 가면 다름." }
    ]
  }
];

function buildGeneratedPost(index) {
  const subj = pick(SUBJECTS);
  const stance = pick(STANCES);
  const persona = pick(PERSONAS);

  let category = subj.defaultCat;
  if (stance.key === "question") category = "질문";
  else if (stance.key === "meme" && Math.random() < 0.65) category = "잡담";
  else if (stance.key === "analysis" && Math.random() < 0.5) category = "정보/위키";

  const titleTpl = pick(TITLE_TEMPLATES[stance.key]);
  const rawTitle = titleTpl.replace(/\{subject\}/g, subj.label);
  const title = persona.tone(rawTitle).trim();

  const points = [];
  if (stance.key === "pos") {
    points.push(subj.traitPositive);
    points.push(subj.traitWeird);
  } else if (stance.key === "neg" || stance.key === "skeptic") {
    points.push(subj.traitNegative);
    points.push(subj.traitWeird);
  } else {
    points.push(subj.traitPositive);
    points.push(subj.traitNegative);
    points.push(subj.traitWeird);
  }

  const bodyLines = [
    pick(OPENERS),
    "",
    ...points.map((p, idx) => `${idx + 1}. ${p}`),
    "",
    pick(CLOSERS)
  ];

  const content = persona.tone(`${persona.prefix}${bodyLines.join("\n")}${persona.suffix}`).trim();

  const commentPool = [
    ...(stance.key === "neg" ? subj.commentNeg : subj.commentPos),
    ...subj.commentNeutral
  ];
  const chosenLines = pickMany(commentPool, 2, 4);

  const comments = [];
  const authorToken = makeId("gen_author");
  const baseTime = Date.now() - (POSTS_PER_RUN - 1 - index) * 80 * 60 * 1000;

  chosenLines.forEach((line, cIdx) => {
    const parentId = makeId("c");
    const cTime = new Date(baseTime + (cIdx + 1) * 9 * 60 * 1000).toISOString();
    comments.push({
      mapValue: {
        fields: {
          id: { stringValue: parentId },
          parentId: { nullValue: null },
          authorToken: { stringValue: makeId("gen_user") },
          isPostAuthor: { booleanValue: false },
          content: { stringValue: persona.tone(line) },
          createdAt: { stringValue: cTime }
        }
      }
    });

    if (Math.random() < 0.45) {
      const replyObj = pick(EXTRA_COMMENTS);
      const rTime = new Date(baseTime + (cIdx + 1) * 9 * 60 * 1000 + 4 * 60 * 1000).toISOString();
      comments.push({
        mapValue: {
          fields: {
            id: { stringValue: makeId("c") },
            parentId: { stringValue: parentId },
            authorToken: { stringValue: replyObj.isPostAuthor ? authorToken : makeId("gen_user") },
            isPostAuthor: { booleanValue: Boolean(replyObj.isPostAuthor) },
            content: { stringValue: persona.tone(replyObj.content) },
            createdAt: { stringValue: rTime }
          }
        }
      });
    }
  });

  const views = randInt(320, 3400);
  const likes = stance.key === "neg" ? randInt(18, 95) : randInt(25, 135);
  const dislikes = stance.key === "neg" ? randInt(12, 55) : randInt(0, 18);

  return {
    title,
    fields: {
      seedKey: { stringValue: `gen_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}` },
      category: { stringValue: category },
      title: { stringValue: title },
      content: { stringValue: content },
      images: { arrayValue: { values: [] } },
      isNotice: { booleanValue: false },
      authorToken: { stringValue: authorToken },
      createdAt: { stringValue: new Date(baseTime).toISOString() },
      views: { integerValue: String(views) },
      likes: { integerValue: String(likes) },
      dislikes: { integerValue: String(dislikes) },
      comments: { arrayValue: { values: comments } }
    }
  };
}

async function fetchExistingTitles() {
  const res = await fetch(`${BASE_URL}?pageSize=300`);
  if (!res.ok) {
    throw new Error(`Firestore 조회 실패: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const titles = new Set();
  for (const doc of data.documents || []) {
    const t = doc.fields?.title?.stringValue;
    if (t) titles.add(t.trim());
  }
  return titles;
}

async function main() {
  const existingTitles = await fetchExistingTitles();
  let published = 0;
  let attempts = 0;
  const maxAttempts = POSTS_PER_RUN * 20;

  while (published < POSTS_PER_RUN && attempts < maxAttempts) {
    attempts++;
    const candidate = buildGeneratedPost(published);
    if (existingTitles.has(candidate.title)) {
      continue;
    }

    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: candidate.fields })
    });

    if (!res.ok) {
      throw new Error(`게시글 업로드 실패: ${res.status} ${await res.text()}`);
    }

    existingTitles.add(candidate.title);
    published++;
    console.log(`[완료] (${published}/${POSTS_PER_RUN}) [${candidate.fields.category.stringValue}] ${candidate.title}`);
  }

  console.log(`총 ${published}개 신규 게시글 발행 완료.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
