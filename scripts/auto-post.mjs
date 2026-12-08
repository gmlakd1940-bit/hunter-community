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

/* [옵션1|옵션2|옵션3] 형태의 스핀택스 문구를 매번 다르게 치환 */
function spin(text) {
  return String(text).replace(/\[([^\[\]]+)\]/g, (_, group) => {
    const options = group.split("|");
    return pick(options);
  });
}

/* =========================================================
   1. 주제별 다중 에피소드 & 전용 댓글 풀 (문장 겹침 최소화)
   ========================================================= */
const SUBJECTS = [
  {
    id: "eiki",
    label: "에이키 세츠고로",
    defaultCat: "게이트/던전",
    traitsPos: [
      "[B급 게이트 하나쯤은|중급 균열 정도는] 바늘 몇 개 던져서 [10분 만에|순식간에] 정리하는 전투 센스가 [진짜 괴물급임|말이 안 되는 수준임]",
      "평소엔 나사 빠져 보여도 [여동생 챙기는 거|가족 일에 진심인 거] 보면 완전 무지성 인간은 아니라는 게 느껴짐",
      "영등포나 도심 외곽에서 돌발 균열 터졌을 때 지나가다 [단독으로 끊어준|기습 타격으로 막아준] 전적만큼은 인정해야 함",
      "길드 눈치 안 보고 프리랜서로 뛰니까 오히려 [관료적인 절차 없이|소집 대기 없이] 제일 먼저 현장 튀어나가는 장점도 있음"
    ],
    traitsNeg: [
      "작년 봄 일본에서 넘어온 뒤로 서울 쪽 [돌발 균열 빈도가|게이트 출현 패턴이] 부쩍 잦아진 게 기분 탓이 아닌 것 같음",
      "본인이 [재밌다|신난다]고 느끼면 주변에 사건이 터진다는 [<럭키> 특성|능력 카더라] 때문에 민간인 입장에선 시한폭탄이나 다름없음",
      "관제청 사후 보고도 대충 씹고 [도박장이나 유흥가|번화가] 기웃거리면서 침 흘리고 다닌다는 목격담이 계속 올라옴",
      "어느 길드에도 안 들어가고 통제가 아예 안 되니까 [사고 나면 누가 책임질 건지|뒷수습은 결국 공무원 몫인지] 불만 나오는 게 당연함"
    ],
    traitsWeird: [
      "머리가 비어 있을수록 행운이 터져서 [차에 치여도 생채기 하나 안 난다는|트럭에 부딪혀도 멀쩡하다는] 썰이 위키에 정설처럼 올라와 있음",
      "눈 가리고 [주사위 굴려서|주사위 눈으로] 이동 방향 정한다는데 이게 S급 헌터의 정찰 방식이 맞냐고 ㅋㅋ",
      "전투할 땐 눈빛 돌아가면서 바늘로 급소만 꿰뚫는데 평소엔 [눈 마주치면 부끄러워서 앞머리 내리는|수줍음 타는] 갭이 너무 큼"
    ],
    comments: [
      { stance: "pos", text: "[비추 누르려다 참음 ㅋㅋ|인정할 건 인정해야지] 현장 전투력 하나만큼은 진짜 압도적이긴 함." },
      { stance: "pos", text: "여동생 챙기는 일화 들은 뒤로는 그냥 4차원 괴짜 정도로 보이더라." },
      { stance: "neg", text: "[솔직히|막말로] 서울 게이트 빈도 올라간 거랑 무관하다고 보긴 힘들지 않냐? 관제청도 골머리 앓던데." },
      { stance: "neg", text: "S급이면 최소한의 책임감은 있어야지 도박장에 침 흘리고 다닌다는 게 말이 되냐고;" },
      { stance: "neutral", text: "주사위 굴려서 길 찾는다는 거 [진짜 실화임?|구라 아니었음?] ㅋㅋㅋㅋ 바늘 투척도 그렇고 컨셉 확실하네" },
      { stance: "neutral", text: "눈 마주치면 얼굴 붉히면서 앞머리 내린다는 목격담 보고 뿜었음 ㅋㅋ" }
    ]
  },
  {
    id: "yeoul",
    label: "백여울 · 온결(ON:GYEOL)",
    defaultCat: "길드/랭커",
    traitsPos: [
      "작년 창립한 신생 길드인데도 ['서로를 잇다'|전원 귀환] 기조 하나로 연속 무사고 기록 찍는 게 [진짜 대단함|내실이 엄청 탄탄함]",
      "연결 능력으로 난전 속에서 [고립된 팀원 위치 파악하고 통증·감각까지 분담해 주니까|다인원 보호 라인을 잡아주니까] 현장 생존율이 다름",
      "길드장 본인이 먼저 자기희생을 강요하지 않고 [공과 사를 칼같이|합리적으로] 지휘해서 신입 각성자들이 제일 들어가고 싶어 함",
      "강서구나 중부권 복합 균열 때 [민간인이랑 탐사대 전원 무사히 빼낸|연쇄 브레이크 막아낸] 오더는 베테랑 길드장 그 자체였음"
    ],
    traitsNeg: [
      "14세 S급 각성 이후 외형이 [아직도 열네 살 때 모습 그대로라|어린애처럼 보여서] 초면인 타 길드원들이 은근히 얕보는 경우가 있음",
      "인연이나 관계를 중시하는 성향이라 그런지 [길드원 탈퇴나 이별에 유독 약하고|단절에 민감해서] 속으로 혼자 앓는 편이라는 말이 있음",
      "현장 밖에서 [신조어나 밈을 엉뚱한 타이밍에|유행어를 잘못 배워서] 진지한 자리에 던졌다가 분위기 싸해진 적 있다는 썰이 돌음"
    ],
    traitsWeird: [
      "테크웨어에 루즈삭스 차림으로 사슬·링·장갑 세팅하고 다니는데 전투 들어가면 [분위기가 180도|눈빛이 확] 바뀜",
      "연결 최대 인원이 8명 제한이고 유대감이 약하면 유지가 안 된다는데 평소에 [길드원들 멘탈 케어를|팀워크 훈련을] 얼마나 빡세게 하는 건지 궁금함",
      "14세 각성 당시 생긴 [정체불명의 연결 하나가|미지의 연결이] 십수 년째 아직도 안 끊겼다는 헌터위키 떡밥이 제일 미스터리임"
    ],
    comments: [
      { stance: "pos", text: "[온결은 진짜|다른 건 몰라도 온결은] 귀환 확인 문화랑 팀워크가 너무 좋음." },
      { stance: "pos", text: "실적보다 사람 목숨 먼저 챙기는 길드장이면 길드원 입장에선 충성할 수밖에 없지." },
      { stance: "neg", text: "외모가 어려 보여서 현장에서 무시하려던 사람들 실력 보고 코 다쳤다는 얘기 많더라." },
      { stance: "neutral", text: "뒤풀이에서 밈 드립 잘못 쳤다가 다들 빵 터졌다는 썰 진짜임? ㅋㅋㅋ" },
      { stance: "neutral", text: "14세 때 이어졌다는 그 연결 상대가 누군지 위키에서도 아직 추측만 무성하던데." }
    ]
  },
  {
    id: "jang",
    label: "장이연 · 서울미래대학교",
    defaultCat: "길드/랭커",
    traitsPos: [
      "서울미래대 [15년 만의 첫 S급 각성자|최초 S급]에 학생회장·학교 홍보모델까지 맡고 있는데도 권위 의식이 전혀 없어서 인망이 두터움",
      "중력 조작으로 [거대 물체 투척하고 지진 진원까지 정밀 제어하면서|마수 군락을 통째로 눌러버리면서] 민간인 구역으론 진동 하나 안 넘기는 컨트롤이 예술임",
      "각성 초기엔 본인도 재난급 능력을 무서워했다는데 [대학병원이랑 같이 출력 안정화 연구하면서|피나는 연습으로] 완전히 자기 것으로 만든 게 멋있음",
      "신입생 실전 멘토링이랑 교내 공략단 일정까지 직접 챙기는 거 보면 [성실함 하나는|책임감은] S급 중에서도 원탑급임"
    ],
    traitsNeg: [
      "능력 스케일 자체가 [지진의 진원이 되는 재난급|광역 지형 파괴형]이라 도심 한복판에서 출력 삐끗하면 감당 안 될 리스크가 늘 있음",
      "의학 명문 대학병원이랑 총동문회가 얽혀 있어서 [S급 학생회장 데이터가 연구 대상으로|공략단 행보가 학교 홍보용으로] 너무 소모되는 거 아니냐는 시선도 있음"
    ],
    traitsWeird: [
      "성악가 아버지에 미대 교수 어머니 밑에서 [음대 입시 준비하다가|예체능 가려다가] 입학 직전에 S급 각성해서 각성자 학과로 틀었다는 이력이 레전드임",
      "180cm 넘는 피지컬에 쾌활한 성격인데 어릴 땐 [이름이 여성스럽다고|장미·이연 이름 때문에] 은근히 투정 부렸다는 동창 썰이 있음"
    ],
    comments: [
      { stance: "pos", text: "[미래대 재학생인데|학교 다니는 지인 말 들어보면] 장이연 선배 진짜 성격 좋고 후배들 잘 챙긴대." },
      { stance: "pos", text: "중력이랑 지진 진원 조합은 방어선 구축할 때 진짜 든든함." },
      { stance: "neg", text: "지진파 제어 실패하면 주변 건물 다 날아가는 거라 현장 통제 인원들은 매번 긴장할 듯." },
      { stance: "neutral", text: "음대 가려던 애가 S급 학생회장 된 게 ㄹㅇ 인생 드라마네 ㅋㅋ" },
      { stance: "neutral", text: "미래대 병원 연구진들이 데이터 뽑으려고 눈독 들일 만한 스펙이긴 하지." }
    ]
  },
  {
    id: "cheongha",
    label: "현청하(시리우스) · 성장[星葬]",
    defaultCat: "길드/랭커",
    traitsPos: [
      "444명 고정 정예 체제로 [게이트 붕괴 현장의 시신·유품 수습을|장기 미제 실종자 인도 절차를] 도맡아서 유가족들에게 마지막 흔적을 돌려주는 일만큼은 대체 불가임",
      "장례 전문 기업 연계로 운영돼서 일반 공략 길드들이 꺼리는 [사후 정화랑 유족 응대를|위험 구역 수습을] 가장 체계적으로 끝냄",
      "외부 지원 없이 독자 편성으로 [고위험 변이 던전을 최단 시간 컷 내는|사건 자체를 종결짓는] 실력 하나는 국내 최상위권이 맞음"
    ],
    traitsNeg: [
      "실력주의에 오만한 성향이 너무 강해서 [저등급 헌터를 벌레 보듯 경시하고|약자를 대놓고 무시하고] 합동 작전 때도 말을 안 섞으려 함",
      "환각으로 오감·통각을 조작하는데 [작전 효율을 위해서라면 아군한테까지 환각을 건다는|동료 감각까지 속인다는] 소문 때문에 같이 뛰기 꺼려짐",
      "근무 중 본명 대신 [0등성 시리우스 같은 별 이름만 쓰게 하고|별 등급 호칭을 강제하고] 외부와 선을 긋는 폐쇄적인 문화가 위압적임"
    ],
    traitsWeird: [
      "오른쪽 눈에 검은 붕대 감고 오드아이에 [검은 정장·장치마·베일 차림으로|장례식장 상주 같은 복장으로] 현장 나타나는 비주얼이 한 번 보면 안 잊힘",
      "2021년 12월에 각성 폭주하면서 [도시 전체를 2011년 대참사 환각으로 덮었던|다중 게이트 오인 소동을 일으켰던] 전례가 있어서 정신력 스펙이 규격 외임",
      "장례지도사 삼촌 밑에서 자라며 [2011년 참사로 잃은 어머니 흔적이랑 아버지 행방을|과거의 실종자들을] 쫓아서 길드 이름을 성장이로 지었다는 얘기가 있음"
    ],
    comments: [
      { stance: "pos", text: "[시신 못 찾은 유족 입장에선|유품 수습 건만큼은] 성장 길드가 진짜 큰일 하는 게 맞음." },
      { stance: "neg", text: "솔직히 태도 차갑고 재수없는 건 팩트임. 비즈니스 관계 이상으로 엮이기 싫은 타입." },
      { stance: "neg", text: "아군 통각 교란까지 쓴다는 얘기 듣고 좀 소름 돋았음. 효율도 좋지만 선이 있지." },
      { stance: "neutral", text: "퇴근 후엔 별 이름 안 부르고 사생활에 아예 무관심하다던데 컨셉 확실하네 ㅋㅋ" },
      { stance: "neutral", text: "2021년 환각 사건 때 2011년 기억 투영됐다는 거 위키에서 읽고 소름 돋았음." }
    ]
  },
  {
    id: "korea_system",
    label: "대한민국 헌터 제도 · 기관 · 의무 공략제",
    defaultCat: "정보/위키",
    traitsPos: [
      "2011년 3월 던전 쇼크 이후 15년 만에 [각성관리부·각성검사원·AWAKE 통합정보망까지|민관군 방어 체계를] 이만큼 구축한 건 분명한 성과임",
      "제707특수임무단 이능중대랑 경찰청 이능보안과가 [도심 이능 범죄랑 고위험 봉쇄를|휴전선·산악 게이트를] 24시간 막아줘서 치안이 유지되는 편임",
      "국립 마나 의료원이랑 공인 공방 인증 제도가 자리 잡으면서 [초기보다 마나 중독이나 불량 포션 사고가|무분별한 사설 장비 피해가] 확실히 줄었음"
    ],
    traitsNeg: [
      "B급 이상 고등급 헌터한테 날아오는 [국가 지정 의무 공략제 소집이|연속 차출 영장이] 너무 빡빡해서 현업 헌터들 피로도가 한계치임",
      "의무 공략 3회 불이행하면 [각성등록증 효력 정지되고 AWAKE 불이행자 명단에 박제되는|사실상 활동 정지 먹는] 구조라 반발이 적지 않음",
      "최근 온라인 암시장에 [위조 각성등록증이랑 불법 개조 아티팩트, 미신고 마정석이|저주 각인 무기가] 계속 풀려서 이능보안과 단속이 잦아짐"
    ],
    traitsWeird: [
      "15년 전엔 각성자라는 단어조차 없어서 괴물 취급받았는데 이제는 [성인 의무 각성 검사받고 등급별 연봉 계산하는|등록증으로 신분 증명하는] 시대가 된 게 격세지감임",
      "관세청이랑 이능보안과가 인천항 밀반입 몬스터 부산물 압수하는 뉴스 볼 때마다 [한국 공무원들 적응력 하나는|행정 시스템 돌아가는 속도는] 진짜 빠르다고 느낌"
    ],
    comments: [
      { stance: "pos", text: "15년 전 참사 생각하면 지금 AWAKE 경보망이랑 의료 지원은 진짜 선녀 된 거지." },
      { stance: "neg", text: "의무 공략제 리스크 수당 현실화 안 해주면 고등급 헌터들 다 해외로 빠질 듯." },
      { stance: "neg", text: "암시장 마정석 잘못 먹었다가 마나 역류 온 지인 봤는데 절대 손대지 마라." },
      { stance: "neutral", text: "뉴비들은 각성등록증 갱신 기한이랑 의무 소집 규정부터 꼭 확인하셈." }
    ]
  },
  {
    id: "gate_field",
    label: "게이트 브레이크 · 레드게이트 · 현장 썰",
    defaultCat: "게이트/던전",
    traitsPos: [
      "AWAKE 통합정보망 4.2 패치 이후로 [반경 1km 이내 전조 경보 수신 속도가|도심 균열 대피 안내가] 빨라져서 민간인 피해율이 많이 줄었음",
      "관제청이랑 주요 길드 연합 공략대가 [출현 168시간 임박 게이트를|연쇄 균열 구역을] 교대로 막아주는 덕분에 출퇴근길이 돌아가는 거임"
    ],
    traitsNeg: [
      "외부 통신이 아예 끊기는 [레드게이트나 미발견 돌발 균열이|해저·심산 변이 던전이] 터지면 구조 공략팀 들어가기 전까지 생지옥이 따로 없음",
      "요즘 심연형 보스 몬스터들 [아광역 마나 흡수 패턴 때문에|변이종 출현 빈도 때문에] 기존 헌터위키 공략법 믿고 들어갔다가 전멸 위기 겪는 팀이 늘고 있음"
    ],
    traitsWeird: [
      "강남 테헤란로나 여의도 지하 공동구처럼 [도심 한복판 출근길에 E급·B급 균열이|지하철 환승역 옆에 게이트가] 불쑥 열리는 게 이제는 교통체증 취급받는 게 웃픔",
      "고등급 단독 공략 허가 기준 강화되면서 [2인 이상 서포터·힐러 동행 권고가|사전 정찰 의무화가] 사실상 필수 코스가 됨"
    ],
    comments: [
      { stance: "pos", text: "어제 강변북로 통제됐을 때도 관제청이랑 길드 대응 빨라서 큰 사고 없이 끝났더라." },
      { stance: "neg", text: "레드게이트는 진짜 통신 두절되는 순간 밖에 있는 가족들 피가 마름..." },
      { stance: "neutral", text: "위키 패턴 업데이트 안 보고 들어가는 공대는 이제 거의 자살 행위임." }
    ]
  }
];

/* =========================================================
   2. 4가지 게시글 구조(레이아웃) + 다양한 말투 페르소나
   ========================================================= */
const TITLE_TEMPLATES = {
  pos: [
    "{subject} 요즘 [행보|움직임|실적] 보면 진짜 [믿음직하지 않음?|인정할 수밖에 없네]",
    "다른 건 몰라도 {subject} 이 부분은 [ㄹㅇ 고평가한다|확실히 잘함]",
    "{subject} 덕분에 한시름 놓은 사람 [꽤 많을 듯|적지 않을 듯]",
    "솔직히 {subject} 까는 글도 많지만 [현장 성과는 부정 못 하지|이건 칭찬해야 됨]"
  ],
  neg: [
    "{subject} 이대로 냅둬도 괜찮은 건지 [솔직히 걱정됨|좀 불안하네]",
    "{subject} 관련해서 말 나오는 거 [한두 번이 아니잖아;|이제 슬슬 선 넘은 듯]",
    "솔직히 {subject} 쪽은 [리스크 관리가 너무 안 되는 거 아님?|불만 나올 만함]",
    "{subject} 보고 있으면 [찬반 갈릴 수밖에 없긴 함|답답할 때가 많음]"
  ],
  skeptic: [
    "{subject} [카더라 돌던데|썰 돌던데] 진짜 사실임? 아시는 분",
    "{subject} 관련 소문 어디까지가 팩트고 어디까지가 구라냐",
    "요즘 {subject} 얘기 자꾸 들리는데 [내 착각임?|현장 분위기도 이럼?]"
  ],
  question: [
    "{subject} 관련해서 궁금한 게 있는데 [고수님들|현직 분들] 답변 좀요",
    "{subject} 쪽은 초보나 일반인이 어떻게 접근하는 게 맞음?",
    "{subject} 기준이나 실제 분위기 아시는 분 계신가요?"
  ],
  meme: [
    "{subject} 생각하니까 갑자기 [웃음벨 터져서|뇌절 마려워서] 쓰는 글 ㅋㅋ",
    "{subject} 이거 [실화냐고 ㅋㅋㅋㅋㅋ|컨셉이냐 찐이냐 ㅋㅋ]",
    "오늘도 평화로운 {subject} 구경 중..."
  ]
};

const OPENERS = [
  "[방금 관련 브리핑 보고|퇴근길에 현장 얘기 주워듣고] 생각나서 적음.",
  "며칠 전부터 커뮤랑 현장에서 계속 오르내리는 얘기라 한 번 꺼내봄.",
  "어제오늘 분위기 보니까 다들 생각이 좀 제각각인 것 같아서 남겨봄.",
  "[주변 지인한테 들은 얘기랑|위키·뉴스 보면서 느낀 점] 섞어서 편하게 써봄.",
  "갑자기 생각나서 적는데 사람마다 체감이 꽤 다를 듯함."
];

const CLOSERS = [
  "[여러분 생각은 어떰?|다들 어떻게 봄?] 의견 좀 듣고 싶음.",
  "현장이나 관련 쪽에 있는 사람들 체감도 궁금하네.",
  "너무 한쪽으로만 치우쳐서 안 봤으면 좋겠음.",
  "어쨌든 다들 무사 귀환이 최우선이지.",
  "반박 시 님 말이 맞을 수도 있음 ㅋㅋ"
];

const REPLY_POOL = [
  { isPostAuthor: true, text: "[ㅇㅇ 맞음|그치] 나도 그 부분 때문에 좀 애매하다고 생각했음." },
  { isPostAuthor: true, text: "아 그런 맥락도 있었네. 알려줘서 고맙다." },
  { isPostAuthor: true, text: "내가 말한 건 그런 뜻이 아니라 현장 기준에서 얘기한 거임;" },
  { isPostAuthor: false, text: "[ㅋㅋㅋ 인정|그건 그렇긴 함] 막상 현장 가보면 또 분위기가 다르더라." },
  { isPostAuthor: false, text: "이건 좀 다른 각도로 봐야 할 것 같은데요. 상황 전후 맥락도 같이 봐야죠." },
  { isPostAuthor: false, text: "윗댓 말에 한 표. 소문이랑 실제 체감이 꽤 다름." }
];

function applyPersonaStyle(text, styleType) {
  let out = spin(text);
  if (styleType === "polite") {
    out = out
      .replace(/임\./g, "입니다.")
      .replace(/함\./g, "합니다.")
      .replace(/음\./g, "습니다.")
      .replace(/됨\./g, "됩니다.")
      .replace(/어떰\?/g, "어떠신가요?")
      .replace(/아님\?/g, "아닐까요?")
      .replace(/ㅋ+/g, "")
      .replace(/ㄹㅇ/g, "정말");
  } else if (styleType === "casual_raw") {
    out = out
      .replace(/입니다\./g, "임.")
      .replace(/합니다\./g, "함.")
      .replace(/습니다\./g, "음.");
  }
  return out.replace(/\s+\n/g, "\n").trim();
}

function buildGeneratedPost(index) {
  const subj = pick(SUBJECTS);
  const stanceKeys = ["pos", "neg", "skeptic", "question", "meme"];
  const stance = pick(stanceKeys);
  const styleType = pick(["polite", "casual_raw", "casual_raw", "meme_heavy"]);
  const layoutType = pick(["paragraph", "short_chat", "two_points", "question_style"]);

  let category = subj.defaultCat;
  if (stance === "question") category = "질문";
  else if (stance === "meme" && Math.random() < 0.7) category = "잡담";

  const rawTitle = pick(TITLE_TEMPLATES[stance]).replace(/\{subject\}/g, subj.label);
  const title = applyPersonaStyle(rawTitle, styleType);

  let pool = [];
  if (stance === "pos") pool = [...subj.traitsPos, ...subj.traitsWeird];
  else if (stance === "neg") pool = [...subj.traitsNeg, ...subj.traitsWeird];
  else pool = [...subj.traitsPos, ...subj.traitsNeg, ...subj.traitsWeird];

  const pickedTraits = pickMany(pool, 1, 2).map((t) => applyPersonaStyle(t, styleType));
  const opener = applyPersonaStyle(pick(OPENERS), styleType);
  const closer = applyPersonaStyle(pick(CLOSERS), styleType);

  let body = "";
  if (layoutType === "short_chat") {
    body = `${pickedTraits.join("\n")}\n\n${closer}`;
  } else if (layoutType === "paragraph") {
    body = `${opener}\n${pickedTraits.join(" 그리고 ")}.\n\n${closer}`;
  } else if (layoutType === "two_points") {
    body = `${opener}\n\n${pickedTraits.map((t) => `- ${t}`).join("\n")}\n\n${closer}`;
  } else {
    body = `${opener}\n${pickedTraits[0]}.\n\n혹시 이 부분 정확히 아는 사람 있으면 댓글 좀 부탁함.`;
  }

  if (styleType === "polite" && !body.startsWith("안녕하세요")) {
    body = `안녕하세요. ${body}`;
  }

  const preferredComments = subj.comments.filter((c) =>
    stance === "neg" ? c.stance !== "pos" || Math.random() < 0.4 : true
  );
  const selectedComments = pickMany(preferredComments, 2, 4);

  const comments = [];
  const authorToken = makeId("gen_author");
  const baseTime = Date.now() - (POSTS_PER_RUN - 1 - index) * 85 * 60 * 1000;

  selectedComments.forEach((cObj, cIdx) => {
    const parentId = makeId("c");
    const cStyle = pick(["polite", "casual_raw", "meme_heavy"]);
    const cTime = new Date(baseTime + (cIdx + 1) * 8 * 60 * 1000).toISOString();

    comments.push({
      mapValue: {
        fields: {
          id: { stringValue: parentId },
          parentId: { nullValue: null },
          authorToken: { stringValue: makeId("gen_user") },
          isPostAuthor: { booleanValue: false },
          content: { stringValue: applyPersonaStyle(cObj.text, cStyle) },
          createdAt: { stringValue: cTime }
        }
      }
    });

    if (Math.random() < 0.45) {
      const rObj = pick(REPLY_POOL);
      const rStyle = rObj.isPostAuthor ? styleType : pick(["polite", "casual_raw"]);
      const rTime = new Date(baseTime + (cIdx + 1) * 8 * 60 * 1000 + 3 * 60 * 1000).toISOString();

      comments.push({
        mapValue: {
          fields: {
            id: { stringValue: makeId("c") },
            parentId: { stringValue: parentId },
            authorToken: { stringValue: rObj.isPostAuthor ? authorToken : makeId("gen_user") },
            isPostAuthor: { booleanValue: Boolean(rObj.isPostAuthor) },
            content: { stringValue: applyPersonaStyle(rObj.text, rStyle) },
            createdAt: { stringValue: rTime }
          }
        }
      });
    }
  });

  const views = randInt(280, 3200);
  const likes = stance === "neg" ? randInt(15, 92) : randInt(22, 130);
  const dislikes = stance === "neg" ? randInt(10, 52) : randInt(0, 16);

  return {
    title,
    fields: {
      seedKey: { stringValue: `gen_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}` },
      category: { stringValue: category },
      title: { stringValue: title },
      content: { stringValue: body },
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
  const maxAttempts = POSTS_PER_RUN * 25;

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
