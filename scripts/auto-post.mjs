const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "hunet-7212f";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const COLLECTION = "hunet_posts";
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}`;
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const POSTS_PER_RUN = 3;

const ALLOWED_CATEGORIES = ["질문", "잡담", "게이트/던전", "길드/랭커", "아티팩트", "정보/위키"];

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makeId(prefix = "ai") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function fetchExistingTitles() {
  const res = await fetch(`${FIRESTORE_URL}?pageSize=300`);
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

function buildPrompt(existingTitles) {
  const recentSample = Array.from(existingTitles).slice(-25).join("\n- ");

  return `
당신은 'Hunet'이라는 한국어 익명 헌터 커뮤니티의 활기차고 현실적인 유저들을 연기해 게시글 ${POSTS_PER_RUN}개를 작성합니다.
모든 글쓴이와 댓글 작성자는 '무명'이며, 실제 온라인 커뮤니티처럼 정중한 존댓말 유저, 날것의 반말/음슴체 유저, 인터넷 밈·드립 유저, 현장·제도 불만 유저, 분석형 유저가 뒤섞여 있어야 합니다.

[세계관 설정]
- 시대 배경: 2011년 3월 '던전 쇼크' 이후 15년(A.D.S 15년)이 흐른 대한민국. 각성관리부, 각성검사원, AWAKE 통합정보망, 게이트 관제청, 경찰청 이능보안과, 제707특수임무단 이능중대, 국립 마나 의료원, 공인 공방 등이 존재함. B급 이상 의무 공략제(3회 불이행 시 각성등록증 효력 정지·AWAKE 불이행자 등재)와 위조 등록증·불법 개조 아티팩트·암시장 마정석 단속이 이슈임.
- 에이키 세츠고로: 무소속 S급 프리랜서. <럭키> 능력과 바늘 투척 무기 사용. 2025년 봄 이민 온 뒤 서울 돌발 균열 빈도 증가와 연관 있다는 우려/비판 시선과, B급 게이트 12분 컷·여동생 챙기는 의외의 면모·도박/유흥 기행·주사위/눈 가림 썰 등 긍정/부정/기행이 엇갈림.
- 백여울 · 온결(ON:GYEOL): 2024년 창립 신생 길드 길드장. 14세 S급 각성 이후 외형이 20세인데도 어려 보임. '연결(CONNECTION)' 능력 및 사슬·링·장갑 세팅(최대 8명 연결). '서로를 잇다' 기조와 전원 귀환·귀환 확인 문화로 호평받지만, 외모로 얕보이거나 이별/단절에 약하고 신조어·밈을 엉뚱하게 쓰는 허술함, 14세 각성 당시 미지의 연결이 끊어지지 않은 떡밥 등이 있음.
- 장이연 · 서울미래대학교: 서울미래대 15년 만의 첫 S급 각성자이자 학생회장·홍보모델. 중력 조작 및 지진 진원 능력. 권위 없이 친근하고 성악가 아버지·미대 교수 어머니 밑에서 음대 지망생이었다가 입학 직전 각성한 이력이 있음. 재난급 지진 출력 리스크와 대학병원 의학 연구 구도 등이 언급됨.
- 현청하(시리우스) · 성장[星葬]: 444명 고정 정예 대형 길드 길드장(0등성 시리우스). 시신·유품 수습 및 사후 처리 특화. 근무 중 본명 대신 별 이름(0~6등성) 호칭, 오른눈 검은 붕대와 오드아이·검은 정장/장치마/베일 비주얼, 2021년 12월 도시 전체 2011년 환각 사건 이력. 실력주의·오만함·아군 통각 교란 등 환각 활용에 대한 경계와 유품 반환·사건 종결에 대한 평가가 공존함.

[작성 규칙]
1. 카테고리는 반드시 다음 중 하나만 선택: ${ALLOWED_CATEGORIES.join(", ")}
2. 게시글마다 3~6개의 댓글을 달고, 그중 1~3개에는 부모 댓글 내용에 직접 호응·반박·질문·드립으로 맞물리는 대댓글(replies)을 달아주세요. 대댓글이 뜬금없지 않게 앞 댓글 맥락을 정확히 이어가세요.
3. 글쓴이가 직접 답글을 다는 경우 isPostAuthor를 true로 설정하세요.
4. 아래 기존 제목들과 겹치지 않게 새로운 제목과 에피소드를 만드세요:
- ${recentSample || "(없음)"}

반드시 아래 JSON 스키마 형식으로만 응답하세요:
{
  "posts": [
    {
      "category": "길드/랭커",
      "title": "제목",
      "content": "본문",
      "comments": [
        {
          "isPostAuthor": false,
          "content": "댓글 내용",
          "replies": [
            {
              "isPostAuthor": true,
              "content": "대댓글 내용"
            }
          ]
        }
      ]
    }
  ]
}
`.trim();
}

async function generatePostsWithGemini(existingTitles) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY 환경변수가 설정되어 있지 않습니다. GitHub Secrets에 추가해 주세요.");
  }

  const res = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(GEMINI_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: buildPrompt(existingTitles) }]
        }
      ],
      generationConfig: {
        temperature: 0.95,
        responseMimeType: "application/json"
      }
    })
  });

  if (!res.ok) {
    throw new Error(`Gemini API 호출 실패: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini 응답에서 텍스트를 찾을 수 없습니다.");
  }

  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
    throw new Error("Gemini 응답의 posts 배열이 비어 있습니다.");
  }

  return parsed.posts;
}

function toFirestoreDocument(postItem, index) {
  const category = ALLOWED_CATEGORIES.includes(postItem.category) ? postItem.category : "잡담";
  const title = String(postItem.title || "").trim();
  const content = String(postItem.content || "").trim();
  const authorToken = makeId("ai_author");
  const baseTime = Date.now() - (POSTS_PER_RUN - 1 - index) * 80 * 60 * 1000;

  const commentValues = [];
  (Array.isArray(postItem.comments) ? postItem.comments : []).forEach((c, cIdx) => {
    const cContent = String(c?.content || "").trim();
    if (!cContent) return;

    const parentId = makeId("c");
    const cTime = new Date(baseTime + (cIdx + 1) * 9 * 60 * 1000).toISOString();

    commentValues.push({
      mapValue: {
        fields: {
          id: { stringValue: parentId },
          parentId: { nullValue: null },
          authorToken: { stringValue: c.isPostAuthor ? authorToken : makeId("ai_user") },
          isPostAuthor: { booleanValue: Boolean(c.isPostAuthor) },
          content: { stringValue: cContent },
          createdAt: { stringValue: cTime }
        }
      }
    });

    (Array.isArray(c?.replies) ? c.replies : []).forEach((r, rIdx) => {
      const rContent = String(r?.content || "").trim();
      if (!rContent) return;

      const rTime = new Date(baseTime + (cIdx + 1) * 9 * 60 * 1000 + (rIdx + 1) * 3 * 60 * 1000).toISOString();
      commentValues.push({
        mapValue: {
          fields: {
            id: { stringValue: makeId("c") },
            parentId: { stringValue: parentId },
            authorToken: { stringValue: r.isPostAuthor ? authorToken : makeId("ai_user") },
            isPostAuthor: { booleanValue: Boolean(r.isPostAuthor) },
            content: { stringValue: rContent },
            createdAt: { stringValue: rTime }
          }
        }
      });
    });
  });

  const views = randInt(320, 3400);
  const likes = randInt(18, 135);
  const dislikes = randInt(0, 45);

  return {
    title,
    category,
    fields: {
      seedKey: { stringValue: `ai_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}` },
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
      comments: { arrayValue: { values: commentValues } }
    }
  };
}

async function main() {
  const existingTitles = await fetchExistingTitles();
  const aiPosts = await generatePostsWithGemini(existingTitles);

  let published = 0;
  for (let i = 0; i < aiPosts.length && published < POSTS_PER_RUN; i++) {
    const docData = toFirestoreDocument(aiPosts[i], published);
    if (!docData.title || !docData.fields.content.stringValue) continue;
    if (existingTitles.has(docData.title)) continue;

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
    console.log(`[완료] (${published}/${POSTS_PER_RUN}) [${docData.category}] ${docData.title}`);
  }

  console.log(`총 ${published}개 AI 게시글 발행 완료.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
