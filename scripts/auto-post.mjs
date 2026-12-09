const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "hunet-7212f";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const COLLECTION = "hunet_posts";
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}`;
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";
const POSTS_PER_RUN = 3;

// 짤 이미지를 띄엄띄엄 붙이기 위한 첨부 확률 (0.25 = 약 25%, 한 실행당 최대 1개만 첨부, 본문 전용)
const IMAGE_ATTACH_PROBABILITY = 0.25;

const ALLOWED_CATEGORIES = ["질문", "잡담", "게이트/던전", "길드/랭커", "아티팩트", "정보/위키"];

// 실제 게시글 images 필드에 첨부될 짤 이미지 풀 (총 48종, 본문 전용)
const MEME_IMAGES = [
  {
    key: "cat_shock",
    desc: "동공지진 놀란 고양이 짤 (충격, 경악, 돌발 상황 목격)",
    url: "https://cataas.com/cat/says/%E3%85%87%E3%85%87?fontSize=40&fontColor=white"
  },
  {
    key: "cat_tired",
    desc: "영혼 나간 피곤한 고양이 짤 (야근, 의무 공략 소집, 현타, 체념)",
    url: "https://cataas.com/cat/cute?width=600"
  },
  {
    key: "cat_stare",
    desc: "멍하니 쳐다보는 고양이 짤 (할말하않, 어이없음, 관망)",
    url: "https://cataas.com/cat?width=600"
  },
  {
    key: "cat_angry",
    desc: "잔뜩 뿔난 고양이 짤 (분노, 항의, 억울함, 불만 폭발)",
    url: "https://cataas.com/cat/says/WHY?fontSize=44&fontColor=white"
  },
  {
    key: "cat_curious",
    desc: "호기심 가득 가까이 들이대는 고양이 짤 (떡밥 추적, 궁금증, 엿보기)",
    url: "https://cataas.com/cat/says/HMM?fontSize=44&fontColor=white"
  },
  {
    key: "cat_smug",
    desc: "능청스럽고 여유로운 고양이 짤 (계획대로, 예상 적중, 자랑)",
    url: "https://cataas.com/cat/says/EZ?fontSize=48&fontColor=white"
  },
  {
    key: "cat_sleepy",
    desc: "꾸벅꾸벅 졸린 고양이 짤 (새벽반, 체력 방전, 멍 때림)",
    url: "https://cataas.com/cat/says/ZZZ?fontSize=44&fontColor=white"
  },
  {
    key: "cat_beg",
    desc: "애절하게 쳐다보는 고양이 짤 (제보 요청, 정보 구걸, 부탁)",
    url: "https://cataas.com/cat/says/PLS?fontSize=44&fontColor=white"
  },
  {
    key: "cat_judging",
    desc: "싸늘하게 평가하는 고양이 짤 (헛소리 저격, 팩트 체크, 냉소)",
    url: "https://cataas.com/cat/says/BRUH?fontSize=42&fontColor=white"
  },
  {
    key: "cat_surprised",
    desc: "갑작스러운 전개에 흠칫한 고양이 짤 (예상치 못한 소식, 반전)",
    url: "https://cataas.com/cat/says/HUH?fontSize=46&fontColor=white"
  },
  {
    key: "cat_proud",
    desc: "뿌듯하게 턱 든 고양이 짤 (성과 자랑, 정석 공략, 자부심)",
    url: "https://cataas.com/cat/says/WIN?fontSize=48&fontColor=white"
  },
  {
    key: "cat_crying",
    desc: "눈물 글썽이는 고양이 짤 (손실, 뼈아픈 실수, 눈물 나는 현실)",
    url: "https://cataas.com/cat/says/CRY?fontSize=46&fontColor=white"
  },
  {
    key: "cat_silly",
    desc: "엉뚱하고 바보 같은 고양이 짤 (기행, 허당미, 드립)",
    url: "https://cataas.com/cat/says/DERP?fontSize=42&fontColor=white"
  },
  {
    key: "cat_focused",
    desc: "초집중 모드의 고양이 짤 (분석, 정밀 검토, 긴장 상태)",
    url: "https://cataas.com/cat/says/FOCUS?fontSize=40&fontColor=white"
  },
  {
    key: "dog_happy",
    desc: "해맑은 강아지 짤 (소소한 행복, 득템, 퇴근, 개이득)",
    url: "https://images.dog.ceo/breeds/shiba/shiba-13.jpg"
  },
  {
    key: "dog_confused",
    desc: "고개 갸우뚱 의문 가득 강아지 짤 (이해 불가, 카더라 검증, 질문)",
    url: "https://images.dog.ceo/breeds/retriever-golden/n02099601_3004.jpg"
  },
  {
    key: "dog_dramatic",
    desc: "과장된 억울함·비장함 강아지 짤 (오버 리액션, 하소연, 사건 현장)",
    url: "https://images.dog.ceo/breeds/husky/n02110185_1469.jpg"
  },
  {
    key: "dog_judgmental",
    desc: "냉정하게 째려보는 강아지 짤 (주작 의심, 팩트 폭격, 헛소리 감별)",
    url: "https://images.dog.ceo/breeds/pug/n02110958_13560.jpg"
  },
  {
    key: "dog_excited",
    desc: "신나서 날뛰는 강아지 짤 (흥분, 기대감, 떡밥 대박 예감)",
    url: "https://images.dog.ceo/breeds/corgi-cardigan/n02113186_1030.jpg"
  },
  {
    key: "dog_panicked",
    desc: "당황해서 어쩔 줄 모르는 강아지 짤 (실수, 변수 발생, 급박함)",
    url: "https://images.dog.ceo/breeds/chihuahua/n02085620_3407.jpg"
  },
  {
    key: "dog_chill",
    desc: "무심하고 태평한 강아지 짤 (방관, 신경 끔, 여유 만만)",
    url: "https://images.dog.ceo/breeds/samoyed/n02111889_4470.jpg"
  },
  {
    key: "dog_sad",
    desc: "시무룩해진 강아지 짤 (실망, 탈락, 아쉬움, 기운 빠짐)",
    url: "https://images.dog.ceo/breeds/beagle/n02088364_1822.jpg"
  },
  {
    key: "dog_curious",
    desc: "귀 쫑긋 세운 강아지 짤 (새 소식 탐지, 궁금증 폭발, 주목)",
    url: "https://images.dog.ceo/breeds/pomeranian/n02112018_6729.jpg"
  },
  {
    key: "dog_smug",
    desc: "입꼬리 올라간 여유 강아지 짤 (맞힐 줄 알았음, 능청, 쿨내)",
    url: "https://images.dog.ceo/breeds/akita/n02096177_3820.jpg"
  },
  {
    key: "dog_sleepy",
    desc: "하품하며 졸린 강아지 짤 (피로 누적, 휴식 필요, 나른함)",
    url: "https://images.dog.ceo/breeds/basset/n02088232_2104.jpg"
  },
  {
    key: "dog_annoyed",
    desc: "심기 불편한 강아지 짤 (짜증, 반복 논란, 귀찮음)",
    url: "https://images.dog.ceo/breeds/bulldog-french/n02108915_3492.jpg"
  },
  {
    key: "dog_hopeful",
    desc: "기대 섞인 눈빛의 강아지 짤 (희망 회로, 다음 기회, 응원)",
    url: "https://images.dog.ceo/breeds/labrador/n02099712_4120.jpg"
  },
  {
    key: "dog_derp",
    desc: "혀 내밀고 멍한 강아지 짤 (생각 없음, 딴생각, 허당미)",
    url: "https://images.dog.ceo/breeds/boxer/n02108089_5190.jpg"
  },
  {
    key: "hamster_shock",
    desc: "깜짝 놀란 햄스터 짤 (급발진 전개, 예상 밖 반전)",
    url: "https://cataas.com/cat/says/WHAT?fontSize=42&fontColor=white"
  },
  {
    key: "fox_sly",
    desc: "방긋 웃는 여우 짤 (눈치게임, 처세술, 은근한 비꼼)",
    url: "https://cataas.com/cat/says/NICE?fontSize=42&fontColor=white"
  },
  {
    key: "panda_giveup",
    desc: "툭 쓰러지며 포기한 판다 짤 (현실 자각, 멘탈 붕괴, GG)",
    url: "https://cataas.com/cat/says/GG?fontSize=48&fontColor=white"
  },
  {
    key: "raccoon_scheming",
    desc: "꼼지락거리며 꿍꿍이 속인 너구리 짤 (여론 조작, 뒷공작, 잔머리)",
    url: "https://images.dog.ceo/breeds/beagle/n02088364_11136.jpg"
  },
  {
    key: "owl_wide_eye",
    desc: "눈이 휘둥그레진 올빼미 짤 (밤샘, 충격 사실 확인, 진실 목격)",
    url: "https://images.dog.ceo/breeds/pomeranian/n02112018_4212.jpg"
  },
  {
    key: "otter_cute",
    desc: "손 모으고 얌전한 수달 짤 (부탁, 애원, 질문글, 순한 맛 잡담)",
    url: "https://images.dog.ceo/breeds/bichon-frise/n02107574_1092.jpg"
  },
  {
    key: "capybara_zen",
    desc: "해탈한 카피바라 짤 (초연함, 도파민 관전, 마음의 평화)",
    url: "https://images.dog.ceo/breeds/akita/n02096177_1240.jpg"
  },
  {
    key: "penguin_waddle",
    desc: "뒤뚱뒤뚱 걸어가는 펭귄 짤 (출퇴근길, 이동 중, 일상 썰)",
    url: "https://images.dog.ceo/breeds/dalmatian/n02114367_2148.jpg"
  },
  {
    key: "duck_quack",
    desc: "부리 내밀고 따지는 오리 짤 (반박, 논쟁 참전, 억울 어필)",
    url: "https://images.dog.ceo/breeds/dachshund/n02086546_1234.jpg"
  },
  {
    key: "hedgehog_grumpy",
    desc: "삐죽 나온 고슴도치 짤 (까칠함, 심통, 퉁명스러운 한마디)",
    url: "https://images.dog.ceo/breeds/terrier-yorkshire/n02094433_1318.jpg"
  },
  {
    key: "rabbit_hop",
    desc: "발딱 귀 세운 토끼 짤 (긴급 경보 반응, 빠른 이동, 민첩함)",
    url: "https://images.dog.ceo/breeds/maltese/n02085936_2140.jpg"
  },
  {
    key: "squirrel_nuts",
    desc: "볼 빵빵하게 모은 다람쥐 짤 (정보 수집, 마정석·보상 챙기기, 알뜰함)",
    url: "https://images.dog.ceo/breeds/papillon/n02086910_1802.jpg"
  },
  {
    key: "bear_hug",
    desc: "묵직하게 버티는 곰 짤 (탱커, 든든함, 정석 대응)",
    url: "https://images.dog.ceo/breeds/newfoundland/n02111277_984.jpg"
  },
  {
    key: "koala_clueless",
    desc: "나뭇가지 붙잡고 멍한 코알라 짤 (상황 파악 중, 멍 때림, 무심)",
    url: "https://images.dog.ceo/breeds/shihtzu/n02086240_3012.jpg"
  },
  {
    key: "frog_stare",
    desc: "툭 튀어나온 눈으로 째려보는 개구리 짤 (비판적 시선, 밈 반응, 어이없음)",
    url: "https://images.dog.ceo/breeds/whippet/n02091134_4012.jpg"
  },
  {
    key: "meerkat_alert",
    desc: "두 발로 서서 망보는 미어캣 짤 (현장 감시, 떡밥 대기, 눈치 관찰)",
    url: "https://images.dog.ceo/breeds/kelpie/n02105412_1920.jpg"
  },
  {
    key: "sloth_slow",
    desc: "느릿느릿 매달린 나무늘보 짤 (답답한 행정 처리, 느긋함, 마이페이스)",
    url: "https://images.dog.ceo/breeds/komondor/n02105505_780.jpg"
  },
  {
    key: "alpaca_spit",
    desc: "시치미 떼는 알파카 짤 (발뺌, 모르는 척, 능청스러움)",
    url: "https://images.dog.ceo/breeds/borzoi/n02090622_2560.jpg"
  },
  {
    key: "seal_clap",
    desc: "박수 치며 반기는 물범 짤 (환호, 축하, 사이다 전개)",
    url: "https://images.dog.ceo/breeds/kuvasz/n02104029_1450.jpg"
  },
  {
    key: "ferret_curious",
    desc: "길쭉하게 목 빼고 살피는 족제비 짤 (뒷이야기 궁금, 염탐, 호기심)",
    url: "https://images.dog.ceo/breeds/vizsla/n02100583_3210.jpg"
  }
];

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makeId(prefix = "ai") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 추천 수(likes)에 비례한 목표 총 댓글(대댓글 포함) 수 계산
 * - likes가 적으면 3~6개 수준
 * - likes가 많을수록(예: 100 이상) 18~28개 수준까지 비례 증가
 */
function getTargetCommentCountForLikes(likes) {
  const safeLikes = Math.max(0, Number(likes || 0));
  if (safeLikes < 25) return randInt(3, 6);
  if (safeLikes < 50) return randInt(6, 10);
  if (safeLikes < 80) return randInt(10, 15);
  if (safeLikes < 105) return randInt(14, 21);
  return randInt(18, 28);
}

function planRunMetrics(count) {
  const plans = [];
  for (let i = 0; i < count; i++) {
    const likes = randInt(18, 135);
    const views = randInt(Math.max(320, likes * 12), Math.max(1200, likes * 32));
    const dislikes = randInt(0, Math.min(45, Math.floor(likes * 0.35)));
    const targetComments = getTargetCommentCountForLikes(likes);
    plans.push({ likes, views, dislikes, targetComments });
  }
  return plans;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiJson(promptText, temperature = 0.95, maxRetries = 5) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY 환경변수가 설정되어 있지 않습니다. GitHub Secrets에 추가해 주세요.");
  }

  const retryableStatuses = new Set([429, 500, 502, 503, 504]);
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(GEMINI_API_KEY)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: promptText }]
            }
          ],
          generationConfig: {
            temperature,
            responseMimeType: "application/json"
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          throw new Error("Gemini 응답에서 텍스트를 찾을 수 없습니다.");
        }
        return JSON.parse(rawText);
      }

      const errText = await res.text();
      const err = new Error(`Gemini API 호출 실패: ${res.status} ${errText}`);
      lastError = err;

      if (!retryableStatuses.has(res.status) || attempt === maxRetries) {
        throw err;
      }

      const waitMs = Math.min(15000, 1500 * 2 ** (attempt - 1)) + randInt(0, 500);
      console.warn(`[재시도 ${attempt}/${maxRetries}] Gemini ${res.status} 응답, ${waitMs}ms 후 다시 시도합니다...`);
      await sleep(waitMs);
    } catch (err) {
      lastError = err;
      const isNetworkOrParseRetry =
        err.message?.includes("fetch failed") ||
        err.message?.includes("Gemini 응답에서 텍스트를 찾을 수 없습니다") ||
        err instanceof SyntaxError;

      if (!isNetworkOrParseRetry || attempt === maxRetries) {
        throw err;
      }

      const waitMs = Math.min(15000, 1500 * 2 ** (attempt - 1)) + randInt(0, 500);
      console.warn(`[재시도 ${attempt}/${maxRetries}] 일시적 오류(${err.message}), ${waitMs}ms 후 다시 시도합니다...`);
      await sleep(waitMs);
    }
  }

  throw lastError || new Error("Gemini API 호출에 실패했습니다.");
}

async function fetchExistingTitles(maxPages = 5) {
  const titles = new Set();
  let pageToken = "";
  let pagesFetched = 0;

  while (pagesFetched < maxPages) {
    const params = new URLSearchParams({ pageSize: "300" });
    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const res = await fetch(`${FIRESTORE_URL}?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Firestore 조회 실패: ${res.status} ${await res.text()}`);
    }

    const data = await res.json();
    for (const doc of data.documents || []) {
      const t = doc.fields?.title?.stringValue;
      if (t) titles.add(t.trim());
    }

    pagesFetched++;
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return titles;
}

function buildWorldContext() {
  return `
당신은 한국어 익명 각성자 커뮤니티 'Hunet'의 다양한 유저들을 연기합니다.
모든 글쓴이와 댓글 작성자의 닉네임은 게시판 시스템상 '무명'으로 표시되므로 본문이나 댓글에 닉네임을 따로 적지 마세요.
각 게시글마다 작성자의 실제 직업과 입장(예: 약사, 일반 출퇴근 직장인, 헌터 전문 유튜버, 사회부·이능 담당 기자, 수험생/대학생, 공인 공방 엔지니어, 국립 마나 의료원 간호사, 자영업자, C급 현업 헌터 등)을 설정하여, 그 직업군 특유의 관점·전문 용어·고충·말투가 글과 댓글 반응에 자연스럽게 묻어나게 작성하세요.

[대한민국 헌터 체제 & 세계관 디테일]
- 시대적 배경과 변화: 2011년 3월 '던전 쇼크' 대재앙 이후 15년(A.D.S 15년)이 흐른 대한민국. 초기엔 각성자라는 개념조차 정립되지 않아 공포와 혼란, 무방비 상태가 극심했으나, 지금은 민관군이 함께 움직이는 방어·관리 체계와 헌터 문화가 자리 잡음. 성인 의무 각성 검사와 등급 체계, 각성등록증 기반 신분·활동 관리가 일상이 되었지만, 15년 전 참사의 트라우마와 실종·유가족 문제는 여전히 깊은 그림자를 남기고 있음.
- 핵심 국가·공공·연구·장비 기관:
  * 헌터각성관리부 & 각성검사원: 각성자 등록, 등급 판정, 의무 공략 소집 및 행정 관리를 총괄하는 주무 기관과 현장 검사 인력.
  * AWAKE 통합정보망: 게이트 전조 경보, 지역·등급별 긴급 알림, 의무 공략 불이행자 공시, 주요 공지 및 정보 공유망.
  * 게이트 관제청: 균열 관측, 출현 시간 및 위험도 분석, 대피·출입 통제와 현장 대응 조율.
  * 경찰청 이능보안과 & 제707특수임무단 이능중대: 이능 범죄 수사, 위조 각성등록증·불법 개조 아티팩트·암시장 마정석 단속, 군·특수부대 차원의 고위험 봉쇄 및 초동 진압.
  * 국립 마나 의료원 & 공인 공방: 마나 역류·중독 치료 및 회복 지원, 포션·장비·아티팩트 안전성 인증과 품질 관리.
  * 서울미래대학교 및 부속 대학병원: 각성자 전문 학과·연구와 대학병원의 진료·마나/신체 데이터 축적·동문 네트워크가 결합된 거점.
- 주요 제도·현안과 현장 변수:
  * 의무 공략제: B급 이상 각성자에게 부과되는 국가 차원의 공략 소집 제도. 누적 불이행(3회 불이행 등) 시 각성등록증 효력 정지 및 AWAKE 불이행자 등재로 이어져 활동과 생계에 큰 타격을 줄 수 있으며, 연속 소집으로 인한 현업 헌터의 피로도와 보상·위험도 불균형 논란이 자주 불거짐.
  * 암시장 및 불법 유통: 위조 각성등록증 제작·유통, 안전 검증을 거치지 않은 불법 개조 아티팩트, 미신고 마정석 및 몬스터 부산물 밀반입(항만·국경·온라인 암시장)과 이에 대한 이능보안과·관세청 단속이 끊이지 않음.
  * 게이트·던전 현장 변수: 통신이 두절되는 레드게이트, 기존 패턴과 달라지는 변이 던전, 도심·교통망·해저 등에 갑자기 열리는 돌발 균열과 브레이크 전조 경보, 아광역 마나 흡수 보스 등 매뉴얼을 갱신하게 만드는 실전 변수들.

[주요 S급 인물 & 길드 상세 프로필]
1. 에이키 세츠고로:
   - 외관 특징: 헝클어진 연회색/은회색 장발에 눈가를 완전히 덮는 앞머리를 하고 있으며, 앞머리 아래로 살짝 벌어진 입이나 멍한 표정·침 흘리는 모습 등 나사 빠진 듯한 인상이 특징적임. 어두운 톤의 민소매 터틀넥과 벨트·허벅지 스트랩/파우치 디테일이 있는 카고/조거 팬츠, 레이스업 부츠 차림으로 목격되기도 함.
   - 무소속 S급 프리랜서. 바늘 투척을 주력으로 쓰며 B급 게이트를 12분 만에 정리하는 등 전투 센스가 규격 외라는 평가가 있음.
   - 2025년 봄 이민 온 뒤 서울 돌발 균열 빈도가 잦아진 것과 맞물려 불안·비판 여론이 존재함.
   - <럭키> 능력을 보유하고 있으나, **정확한 발동 조건과 메커니즘은 알려지지 않음**. (커뮤니티에서 뇌피셜·카더라·드립으로 추측하는 수준일 뿐, 발동 조건이 확정된 사실처럼 쓰지 말 것.)
   - 눈을 가리거나 주사위를 굴려 방향을 정하는 기행, 길드·관제청 보고를 대충 넘기고 도박이나 유흥을 기웃거린다는 목격담이 돌음.
   - 한편으론 여동생을 알뜰히 챙기는 찐면모와 의외의 인간미 때문에 호감·옹호와 비난·경계가 극단적으로 갈리는 인물.

2. 에이키 세츠노(瑛木 節乃 / 세츠고로의 여동생):
   - **능력 및 각성 상태: 아직 각성검사를 받지 않았기에 능력이나 각성 여부 자체가 밝혀지지도, 알려지지도 않음.** (커뮤니티 글·댓글에서 능력이나 각성 등급을 단정하거나 지어내지 말 것.)
   - 외관 특징: 17세(2010년 12월 30일생), 144cm, 평균 몸무게의 작고 앳된 체구. 오빠와 같은 연회색/은회색의 헝클어진 머리를 닮았지만 실생활 편의 때문에 짧게 잘랐으며, 눈을 덮는 앞머리에 작게 벌어진 입과 턱 점 디테일이 있음. 넥타이 매듭이 있는 흰색 반팔 셔츠(비대칭으로 넣어 입은 듯한 착장)와 어두운 반바지, 운동화를 착용하고, 덜렁대다 다친 탓에 얼굴(볼)과 팔다리 곳곳에 반창고·붕대와 잔상처가 붙어 있는 모습이 특징적임.
   - 똘망하고 영리하며 눈치 빠르고 생활력이 뛰어난 성격. 한국으로 이민 온 오빠를 혼자 둘 수 없어 함께 넘어와 동거 중이며, 한국어와 한국 헌터 시스템·언론 등을 빠르게 익혀 한국 고등 검정고시를 통과함.
   - 작은 수첩, 펜, 계산기를 늘 챙기며 상황과 수지타산을 계산하고 가계부를 관리함. 오빠가 게이트에 뛰어들 때마다 위치 추적 앱으로 동선을 확인하고, 주변 피해 보상금·민원 처리와 오빠가 남긴 뒷수습, 길드 무소속 프리랜서 오빠의 사실상 매니저 겸 정부·협회 행정 대리인 역할을 도맡아 수행함.
   - 자신을 아껴주는 오빠를 각별히 따르는 '오빠 바보'이며, 용돈으로 장만한 소형 방어구·물품과 오빠가 유흥가 뽑기 기계에서 뽑아준 키링·인형을 가방에 달고 다님. (커뮤니티에서는 세츠고로 주변이나 수습 현장에 반창고 붙인 어린 여동생/대리인이 수첩·계산기 들고 나타난다는 목격담·썰 정도로만 자연스럽게 언급할 것.)

3. 백여울 · 온결(ON:GYEOL):
   - 2024년 창립한 신생 길드 '온결(ON:GYEOL)'의 길드장. 길드 기조는 '서로를 잇다'이며, 전원 귀환과 귀환 확인 문화를 중시함.
   - '연결(CONNECTION)' 능력 및 사슬·링·장갑 세팅 활용. 최대 8명까지 연결할 수 있고 감각·통증 공유나 유대감 등 조건이 있어 호흡과 멘탈 관리가 중요함.
   - 14세 S급 각성 이후 외형이 20세 기준에서도 어린아이처럼 보여 현장에서 얕보이거나 무시당하는 일이 종종 있음.
   - 이별이나 단절에 약하고 속으로 오래 앓는 편이며, 신조어나 인터넷 밈을 엉뚱한 타이밍에 잘못 써서 분위기를 싸하게 만들거나 웃음을 주는 허술함이 있음.
   - 14세 각성 당시 형성된 '미지의 연결'이 십수 년째 끊어지지 않고 이어지고 있다는 헌터위키 떡밥이 유명함.

4. 장이연 · 서울미래대학교 각성자총동문회(SMUAA):
   - 소속 길드 '서울미래대학교 각성자총동문회(Seoul Mirae University Awakened Alumni Association · SMUAA)'의 총동문회장. 본래 서울미래대 출신 각성자 친목·상호부조 동문회로 출발했으나 산업 확대와 동문 진출로 정식 길드로 등록되어 타 길드와 동일한 역할을 수행함.
   - 조직 특징: 서울미래대 소속/출신 정회원 위주의 학연 중심 폐쇄성, 전업 헌터 외 의사·교수·변호사·연구원·기업인 등 전문직·비전업 인력 포괄, 대학 산학협력(각성 능력 원리·마력 운용·게이트 부산물 연구 등), 재학생 장학금·훈련 시설·장비·현장 실습 지원. 외부에선 귀족적·폐쇄적 엘리트 집단으로 보거나 학벌주의·인맥 중심 운영을 비판하기도 하며, 기존엔 전투력 대비 학연 이미지가 강했으나 S급 장이연 추대 이후 전투력과 사회 인프라를 겸비한 견제·동경 대상으로 위상이 상승함(일반 시민은 세련된 집단, 타 길드는 학연 집단, 대학생은 선망·취업 네트워크로 인식).
   - 장이연 개인 및 길드 내 입지: 서울미래대 15년 만의 첫 S급 각성자이자 학생회장·홍보모델. 원칙상 졸업생이 회장을 맡으나 S급 능력·상징성과 모친(서울미래대 미대 교수) 배경, 어릴 때부터 이어진 교내 접점 덕분에 큰 반발 없이 재학생(20세) 신분으로 회장에 추대됨. 중력 조작 및 지진 진원 능력(광역 지형 파괴 리스크 및 대학병원 연구·동문 네트워크 접점)과 성악가 부친·미대 교수 모친 아래 음대 지망생에서 각성 후 진로를 바꾼 이력, 어릴 때 이름 투정 썰이 있음. 자신의 능력엔 자신감이 넘치지만 나이 차가 큰 선배·고문단(어릴 적 알던 모친 동료 교수진 포함) 앞에서의 지휘나 복잡한 이해관계 결정엔 아직 20세 사회초년생으로서 위축되거나 확신이 흔들릴 때가 있어 실무진 조언을 구하며 노력 중이며, "어머니 덕분에 회장이 됐다"는 평가는 가장 듣기 싫어함. 전투 현장과 달리 일상·사석에선 선배·고문단에게 회장님 호칭과 함께 밥·중간고사·출석·귀가 걱정을 듣는 유능하고 귀여운 막내 후배 같은 취급을 받기도 함.

5. 현청하(시리우스) · 성장[星葬]:
   - 444명 고정 정예 대형 길드 '성장[星葬]'의 길드장(별 등급 호칭 '시리우스'). 게이트 붕괴 현장의 시신·유품 수습 및 사후 처리, 사건 종결에 특화됨.
   - 근무 중 본명 대신 별 이름(0~6등성) 호칭을 쓰고 외부 협력에 폐쇄적이며, 퇴근 후엔 사생활에 무관심한 편. 오른눈 검은 붕대와 오드아이, 검은 정장·장치마·베일 차림으로 회자됨.
   - 2021년 12월 1일 각성 폭주 당시 도시 전체가 2011년 대참사 환각으로 덮였던 사건의 당사자이며, 장례지도사 삼촌 밑에서 자라며 2011년 참사로 잃은 어머니의 흔적과 아버지의 행방을 쫓는 배경이 있음.
   - 실리·실력주의 성향이 강하고 오만하며, 작전상 아군 통각 교란 등 환각을 쓰는 냉정함 때문에 두려움·비판과 유품 반환·사건 종결 공로에 대한 평가가 공존함.
`.trim();
}

function buildPrompt(existingTitles, metricPlans) {
  const recentSample = Array.from(existingTitles).slice(-30).join("\n- ");
  const memeGuide = MEME_IMAGES.map((m) => `- "${m.key}": ${m.desc}`).join("\n");
  const planLines = metricPlans
    .map(
      (p, idx) =>
        `- ${idx + 1}번째 글: 예상 추천수 약 ${p.likes}개 → 댓글+대댓글 총 ${p.targetComments}개 분량으로 풍부하게 작성`
    )
    .join("\n");

  return `
${buildWorldContext()}

[작성 규칙 & 미디어 첨부 규칙]
1. posts 배열에 서로 다른 직업·입장의 작성자가 쓴 게시글 ${POSTS_PER_RUN}개를 순서대로(1번째, 2번째, 3번째) 작성하세요.
   - 예시 직업군 조합: 약사/포션 취급자, 일반 직장인(비각성자), 헌터 전문 유튜버, 사회부/이능 담당 기자, 공인 공방 기술자, 대학생/수험생 등 매번 다채롭게 배정할 것.
2. **절대 텍스트로 짤을 묘사하지 마세요:** 본문과 댓글·대댓글 어디에도 \`[짤: ...]\`, \`(대충 ... 하는 짤)\` 같은 텍스트 괄호 표기를 절대 쓰지 마세요.
3. **실제 사진(짤) 첨부 (\`imageKey\`) — 본문 전용 & 띄엄띄엄 사용:**
   - 이미지는 오직 **게시글 본문(\`imageKey\`)에만** 첨부하며, **댓글(\`comments\`)과 대댓글(\`replies\`)에서는 이미지를 절대 사용하지 마세요.** (댓글·대댓글에 이미지 URL이나 이미지 첨부 지시를 넣지 말 것.)
   - 매 글마다 짤을 붙이지 말고, **대부분의 글은 \`""\`로 비워두고**, 리액션 짤이 정말 잘 어울리는 글에만 **드문드문(0~1개 수준)** \`imageKey\`를 선택하세요.
   - 사용 가능한 \`imageKey\` 목록:
${memeGuide}
4. **유튜브 링크 활용:**
   - 생성되는 ${POSTS_PER_RUN}개 게시글 중 **최소 1개 이상**에는 헌터 뉴스·분석 채널·현장 블박/쇼츠 느낌의 가상 유튜브 링크(예: \`https://youtu.be/awake_clip_94x\`)와 함께 영상 내용 요약·코멘트를 자연스럽게 본문에 포함하세요.
5. category는 반드시 다음 중 하나여야 합니다: ${ALLOWED_CATEGORIES.join(", ")}
6. **추천 수 비례 댓글·대댓글 생성:**
   - 각 글의 추천 수에 맞춰 아래 목표 수량대로 최상위 댓글(\`comments\`)과 대댓글(\`replies\`)을 합산해 충분히 작성하세요. (예: 목표가 20개라면 최상위 댓글 12~14개 + 대댓글 6~8개처럼 분배)
   - 추천 수가 높은 인기글일수록 다양한 관점의 유저들이 몰려와 공감·반박·드립·현장 썰·대댓글 티키타카가 이어지는 자연스러운 익명 커뮤니티 분위기를 살리세요.
   - 댓글과 대댓글은 순수 텍스트로만 작성하세요.
${planLines}
7. 게시글 작성자가 직접 답글을 다는 경우 isPostAuthor를 true로 설정하세요.
8. 아래 기존 제목과 중복되지 않게 작성하세요:
- ${recentSample || "(없음)"}

반드시 아래 JSON 스키마 형식으로만 응답하세요:
{
  "posts": [
    {
      "category": "길드/랭커",
      "title": "제목",
      "content": "본문 (텍스트 짤 묘사 금지)",
      "imageKey": "",
      "comments": [
        {
          "isPostAuthor": false,
          "content": "댓글 내용 (텍스트 전용, 이미지 없음)",
          "replies": [
            {
              "isPostAuthor": true,
              "content": "대댓글 내용 (텍스트 전용, 이미지 없음)"
            }
          ]
        }
      ]
    }
  ]
}
`.trim();
}

async function generatePostsWithGemini(existingTitles, metricPlans) {
  const parsed = await callGeminiJson(buildPrompt(existingTitles, metricPlans), 0.95);
  if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
    throw new Error("Gemini 응답의 posts 배열이 비어 있습니다.");
  }
  return parsed.posts;
}

/**
 * 1차 생성 결과의 댓글(대댓글 포함) 개수가 목표치보다 적을 때,
 * 해당 글의 문맥에 맞춰 추가 댓글/대댓글을 Gemini에게 새로 요청합니다.
 */
async function generateExtraCommentsWithGemini(postItem, missingCount, existingCommentTexts) {
  if (missingCount <= 0) return [];

  const sampleComments = existingCommentTexts.slice(-12).join("\n- ");
  const prompt = `
${buildWorldContext()}

아래 게시글의 분위기와 본문 내용, 기존 댓글 흐름에 이어지는 **추가 댓글 및 대댓글**을 새로 작성하세요.
정형화된 복사·붙여넣기 문구가 아니라, 이 게시글의 주제와 등장 인물/기관/직업군 맥락에 딱 맞는 생생한 커뮤니티 반응이어야 합니다.
모든 항목은 순수 텍스트로만 작성하고, 텍스트로 짤을 묘사하거나 이미지 URL을 넣지 마세요.

[대상 게시글]
- 카테고리: ${postItem.category}
- 제목: ${postItem.title}
- 본문:
${postItem.content}

[기존 댓글 일부]
- ${sampleComments || "(없음)"}

[요청 수량]
- 최상위 댓글과 대댓글(\`replies\`)을 합쳐 총 **${missingCount}개**가 되도록 생성하세요. (예: 최상위 댓글 ${Math.max(1, Math.ceil(missingCount * 0.65))}개 내외, 나머지는 대댓글로 배분)

반드시 아래 JSON 스키마 형식으로만 응답하세요:
{
  "extraComments": [
    {
      "isPostAuthor": false,
      "content": "추가 댓글 내용",
      "replies": [
        {
          "isPostAuthor": false,
          "content": "추가 대댓글 내용"
        }
      ]
    }
  ]
}
`.trim();

  const parsed = await callGeminiJson(prompt, 0.95);
  return Array.isArray(parsed.extraComments) ? parsed.extraComments : [];
}

function resolveImageValues(imageKey, state) {
  if (state.attachedInRun) return [];
  if (Math.random() >= IMAGE_ATTACH_PROBABILITY) return [];

  const key = String(imageKey || "").trim();
  const found = key
    ? MEME_IMAGES.find((m) => m.key === key)
    : MEME_IMAGES[randInt(0, MEME_IMAGES.length - 1)];

  if (!found || !found.url) return [];
  state.attachedInRun = true;
  return [{ stringValue: found.url }];
}

function appendCommentThread(rawList, authorToken, commentValues, topLevelIds, usedContents, startTimeMs, maxItems) {
  let cursor = startTimeMs;
  let added = 0;

  for (const c of Array.isArray(rawList) ? rawList : []) {
    if (added >= maxItems) break;
    const cContent = String(c?.content || "").trim();
    if (!cContent || usedContents.has(cContent)) continue;

    const parentId = makeId("c");
    topLevelIds.push(parentId);
    usedContents.add(cContent);

    commentValues.push({
      mapValue: {
        fields: {
          id: { stringValue: parentId },
          parentId: { nullValue: null },
          authorToken: { stringValue: c.isPostAuthor ? authorToken : makeId("ai_user") },
          isPostAuthor: { booleanValue: Boolean(c.isPostAuthor) },
          content: { stringValue: cContent },
          createdAt: { stringValue: new Date(cursor).toISOString() }
        }
      }
    });
    added++;
    cursor += randInt(15, 40) * 1000;

    for (const r of Array.isArray(c?.replies) ? c.replies : []) {
      if (added >= maxItems) break;
      const rContent = String(r?.content || "").trim();
      if (!rContent || usedContents.has(rContent)) continue;

      usedContents.add(rContent);
      commentValues.push({
        mapValue: {
          fields: {
            id: { stringValue: makeId("c") },
            parentId: { stringValue: parentId },
            authorToken: { stringValue: r.isPostAuthor ? authorToken : makeId("ai_user") },
            isPostAuthor: { booleanValue: Boolean(r.isPostAuthor) },
            content: { stringValue: rContent },
            createdAt: { stringValue: new Date(cursor).toISOString() }
          }
        }
      });
      added++;
      cursor += randInt(8, 20) * 1000;
    }
  }

  return { added, nextCursor: cursor };
}

async function buildEnrichedComments(postItem, authorToken, baseTime, targetTotal) {
  const commentValues = [];
  const usedContents = new Set();
  const topLevelIds = [];

  // 1단계: Gemini 본문 생성 시 함께 나온 댓글 + 대댓글 반영
  const firstPass = appendCommentThread(
    postItem.comments,
    authorToken,
    commentValues,
    topLevelIds,
    usedContents,
    baseTime + 30 * 1000,
    targetTotal
  );

  let timeCursor = firstPass.nextCursor;
  const remaining = targetTotal - commentValues.length;

  // 2단계: 추천 수 비례 목표치에 못 미치면 Gemini로 문맥 맞춤 추가 댓글/대댓글 생성
  if (remaining > 0) {
    try {
      const extraList = await generateExtraCommentsWithGemini(
        postItem,
        remaining,
        Array.from(usedContents)
      );
      const secondPass = appendCommentThread(
        extraList,
        authorToken,
        commentValues,
        topLevelIds,
        usedContents,
        timeCursor,
        remaining
      );
      timeCursor = secondPass.nextCursor;
    } catch (err) {
      console.warn(`[경고] 추가 댓글 문맥 생성 실패, 최소 보충으로 대체합니다: ${err.message}`);
    }
  }

  // 3단계: API 호출이 덜 채워졌을 경우에만 안전 폴백으로 남은 개수 채움
  let safetyGuard = 0;
  while (commentValues.length < targetTotal && safetyGuard < 50) {
    safetyGuard++;
    const canAttachToParent = topLevelIds.length > 0 && Math.random() < 0.35;
    const parentId = canAttachToParent ? topLevelIds[randInt(0, topLevelIds.length - 1)] : null;
    const fallbackText = canAttachToParent
      ? `맞는 말이네. 상황 돌아가는 거 보면 더 지켜봐야 할 듯 (${safetyGuard})`
      : `이 글 여론 꽤 모이네. 현장 반응 계속 올라올 듯 (${safetyGuard})`;

    if (usedContents.has(fallbackText)) continue;
    usedContents.add(fallbackText);

    const newId = makeId("c");
    if (!parentId) topLevelIds.push(newId);

    commentValues.push({
      mapValue: {
        fields: {
          id: { stringValue: newId },
          parentId: parentId ? { stringValue: parentId } : { nullValue: null },
          authorToken: { stringValue: makeId("ai_user") },
          isPostAuthor: { booleanValue: false },
          content: { stringValue: fallbackText },
          createdAt: { stringValue: new Date(timeCursor).toISOString() }
        }
      }
    });
    timeCursor += randInt(10, 25) * 1000;
  }

  return commentValues;
}

async function toFirestoreDocument(postItem, publishedIndex, imageState, plan) {
  const category = ALLOWED_CATEGORIES.includes(postItem.category) ? postItem.category : "잡담";
  const title = String(postItem.title || "").trim();
  const content = String(postItem.content || "").trim();
  const authorToken = makeId("ai_author");
  const imageValues = resolveImageValues(postItem.imageKey, imageState);

  const now = Date.now();
  const runStartTime = now - 60 * 60 * 1000;
  const baseTime = runStartTime + publishedIndex * 5 * 60 * 1000;

  const { likes, views, dislikes, targetComments } = plan;
  const commentValues = await buildEnrichedComments(
    { category, title, content, comments: postItem.comments },
    authorToken,
    baseTime,
    targetComments
  );

  const orderTag = String(publishedIndex + 1).padStart(3, "0");

  return {
    title,
    category,
    hasImage: imageValues.length > 0,
    likes,
    commentCount: commentValues.length,
    fields: {
      seedKey: { stringValue: `ai_${now}_seq${orderTag}_${Math.random().toString(36).slice(2, 6)}` },
      category: { stringValue: category },
      title: { stringValue: title },
      content: { stringValue: content },
      images: { arrayValue: { values: imageValues } },
      isNotice: { booleanValue: false },
      authorToken: { stringValue: authorToken },
      createdAt: { stringValue: new Date(baseTime).toISOString() },
      views: { integerValue: String(views) },
      likes: { integerValue: String(likes) },
      dislikes: { integerValue: String(dislikes) },
      comments: { arrayValue: { values: commentValues } }
    }
  };
}

async function main() {
  const existingTitles = await fetchExistingTitles();
  const metricPlans = planRunMetrics(POSTS_PER_RUN);
  const aiPosts = await generatePostsWithGemini(existingTitles, metricPlans);
  const imageState = { attachedInRun: false };

  let published = 0;
  for (let i = 0; i < aiPosts.length && published < POSTS_PER_RUN; i++) {
    const plan = metricPlans[published] || planRunMetrics(1)[0];
    const docData = await toFirestoreDocument(aiPosts[i], published, imageState, plan);
    if (!docData.title || !docData.fields.content.stringValue) continue;

    const res = await fetch(FIRESTORE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: docData.fields })
    });

    if (!res.ok) {
      throw new Error(`Firestore 업로드 실패: ${res.status} ${await res.text()}`);
    }

    existingTitles.add(docData.title);
    published++;
    console.log(
      `[완료] (${published}/${POSTS_PER_RUN}) [${docData.category}] ${docData.title} (추천 ${docData.likes} / 댓글 ${docData.commentCount})${docData.hasImage ? " (본문 이미지 첨부됨)" : ""}`
    );
  }

  console.log(`총 ${published}개 AI 게시글 발행 완료.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
