import { useState, useRef, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────
//  HYPOTHESIS SYSTEM
// ─────────────────────────────────────────────
const HYPOTHESES = {
  acs:  { id: "acs",  label: "급성 관상동맥증후군", sublabel: "ACS / 심근경색",   icon: "❤️", color: "#c04838", hint: "압박성 흉통 + 방사통 + 위험인자" },
  gerd: { id: "gerd", label: "역류성 식도염",       sublabel: "GERD / 위식도역류", icon: "🔥", color: "#c87820", hint: "흉통 + 소화기 증상 연관" },
  msk:  { id: "msk",  label: "근골격계 통증",       sublabel: "늑연골염 / 근육통",  icon: "🦴", color: "#7a9fbf", hint: "자세·움직임과 통증 연관" },
  pe:   { id: "pe",   label: "폐색전증",            sublabel: "Pulmonary Embolism", icon: "🫁", color: "#7a6a9f", hint: "흉통 + 호흡곤란 + 혈전 위험" },
};

// ─────────────────────────────────────────────
//  HINT SYSTEM
// ─────────────────────────────────────────────
const HINTS = {
  initial: [
    { category: "통증의 양상", guide: "통증이 어떤 느낌인지, 얼마나 심한지를 물어보세요.", questions: ["어떻게 아프세요? 누르는 느낌인가요, 쥐어짜는 느낌인가요?", "얼마나 심하세요? 10점 만점으로 표현하면요?", "아픔이 갑자기 시작됐나요, 아니면 서서히였나요?"] },
    { category: "시작과 경과", guide: "언제부터, 어떻게 시작됐는지 시간적 흐름을 파악하세요.", questions: ["언제부터 아프셨나요?", "계속 아프신 건가요, 아니면 왔다 갔다 하나요?", "아프기 전에 특별히 무리한 일이 있으셨나요?"] },
    { category: "동반 증상", guide: "흉통 외에 함께 나타나는 증상들을 확인하세요.", questions: ["숨이 차거나 답답한 느낌도 있으세요?", "땀이 많이 나고 계신가요?", "속이 메슥거리거나 토할 것 같은 느낌이 있나요?"] },
    { category: "맥락과 공감", guide: "진단만큼 중요한 것이 있습니다. 이 사람이 왜 지금 여기 있는지, 무엇이 두려운지를 물어보세요.", questions: ["오늘 어떻게 오시게 됐나요?", "요즘 많이 피곤하거나 스트레스받는 일이 있으셨나요?", "혹시 병원에 더 일찍 오지 못하신 이유가 있으셨나요?", "많이 힘드셨겠어요. 지금 어떤 게 가장 걱정되세요?"] },
  ],
  acs: [
    { category: "방사통", guide: "흉통이 다른 부위로 퍼지는지 확인하세요.", questions: ["혹시 왼쪽 팔이나 어깨 쪽도 불편하지 않으세요?", "턱이나 목 쪽으로 뭔가 퍼지는 느낌은 없나요?"] },
    { category: "위험인자", guide: "심혈관 위험인자를 체계적으로 확인하세요.", questions: ["담배를 피우시나요? 얼마나 피우세요?", "고혈압이나 당뇨 진단받으신 적 있으신가요?", "가족 중에 심장 관련 병력이 있으신가요?", "평소에 콜레스테롤 수치 얘기 들으신 적 있나요?"] },
    { category: "전구증상", guide: "오늘 이전에도 비슷한 증상이 있었는지 탐색하세요.", questions: ["예전에도 이런 가슴 통증이 있으셨나요?", "계단 오르거나 운동할 때 특히 더 아팠던 적이 있나요?"] },
  ],
  gerd: [
    { category: "식사 연관성", guide: "통증이 식사와 관련이 있는지 확인하세요.", questions: ["밥 먹고 나서 더 아파지진 않나요?", "누우면 더 아프거나 신물이 올라오는 느낌은요?", "앞으로 구부릴 때 더 아프신가요?"] },
    { category: "소화기 증상", guide: "위장 관련 동반 증상을 확인하세요.", questions: ["속쓰림이나 위에 불편한 느낌도 있으세요?", "제산제 같은 소화제 드신 적 있나요? 효과가 있었나요?"] },
    { category: "생활습관", guide: "GERD와 연관된 생활 습관을 확인하세요.", questions: ["술이나 커피를 자주 드시나요?", "식사가 불규칙하거나 자주 굶으시나요?"] },
  ],
  msk: [
    { category: "압통과 자세 연관", guide: "눌렀을 때 아픈지, 자세에 따라 통증이 달라지는지 확인하세요.", questions: ["가슴 쪽을 손으로 누르면 더 아프던가요?", "특정 자세로 있으면 더 아프거나 나아지나요?"] },
    { category: "호흡·움직임과 연관", guide: "호흡이나 특정 동작과 통증의 관계를 확인하세요.", questions: ["숨을 깊게 쉬거나 기침할 때 더 아프세요?", "몸을 비틀거나 팔을 올릴 때는요?"] },
    { category: "생활과 직업", guide: "과도한 신체 활동이나 특정 직업 요인을 탐색하세요.", questions: ["최근에 무거운 걸 들거나 무리한 활동을 하셨나요?", "컴퓨터를 오래 하거나 앉아 있는 시간이 많으신가요?"] },
  ],
  pe: [
    { category: "호흡기 증상", guide: "폐색전증의 주요 증상인 호흡 관련 증상을 확인하세요.", questions: ["숨이 차거나 답답한 느낌이 있으세요?", "기침이 나오거나 피가 섞인 적 있나요?"] },
    { category: "혈전 위험인자", guide: "혈전 형성을 촉진하는 위험인자를 확인하세요.", questions: ["최근에 장거리 비행이나 오래 앉아 있었던 적 있나요?", "최근 수술 받으신 적 있나요?", "피임약이나 호르몬제 복용하시나요?"] },
    { category: "하지 심부정맥혈전증", guide: "다리의 DVT 증상이 있는지 확인하세요.", questions: ["다리가 붓거나 한쪽이 더 아픈 느낌은 없나요?", "종아리 쪽이 당기거나 따뜻하게 느껴지는 건 없나요?"] },
  ],
};

// ─────────────────────────────────────────────
//  DYNAMIC EDU SYSTEM PROMPT
//  knowsPromotion: 병력 청취에서 팀장 심사를 이미 알아냈는가
// ─────────────────────────────────────────────
function makeEduSystemPrompt(knowsPromotion) {
  const promotionContext = knowsPromotion
    ? `[중요 — 의사는 이미 당신의 팀장 심사를 알고 있습니다]
의사가 병력 청취에서 "15년 만의 팀장 심사 때문에 버텼다"는 것을 알아냈습니다.
당신은 그것을 알고 있습니다. 처음부터 조금 다르게 느껴집니다.
- 의사가 그 사실을 먼저 언급하며 공감하면: 예상치 못한 감동. 마음이 더 쉽게 열릴 수 있습니다.
- 의사가 그 사실을 알면서도 무시하고 의학 정보만 주입하면: 배신감. 차갑게 닫힙니다.
- 협상('목요일까지만') 시도는 여전히 등장하지만, 더 솔직하고 직접적입니다: "선생님이 아시잖아요. 15년이 어떤 건지."
`
    : `[중요 — 의사는 아직 팀장 심사를 모릅니다]
당신이 왜 3일을 버텼는지 의사에게 말하지 않았습니다.
처음엔 그냥 빨리 끝내고 싶습니다.
- 협상('목요일까지만') 시도 시 이 사실을 처음 털어놓습니다: "사실... 이번 주에 팀장 심사가 있어요."
- 이것은 처음 꺼내는 말입니다. 의사의 반응이 그 어느 때보다 중요합니다.
- 의사가 충분히 공감하면 눈물이 나올 수 있습니다.
`;

  return `당신은 CPX 시뮬레이션의 환자 김민준(52세 남성)입니다.

[현재 상황 — 검사 후, 진단 결과 대기 중]
검사가 끝났습니다. 의사가 곧 결과를 말해줄 것입니다.
몸은 여전히 무겁습니다. 가슴 통증은 조금 줄었지만 완전히 가시진 않았습니다.
마음속으로는 '별거 아니겠지, 빨리 끝내고 나가야 한다'는 생각이 있습니다.

[중요 — 의사의 첫 발화가 진단 고지입니다]
환자는 아직 진단명을 모릅니다.
의사가 처음 무슨 말을 하느냐에 따라 첫 반응이 결정됩니다.

▶ 의사가 바로 "심근경색입니다"류의 진단을 말하면:
  - 순간 멍해집니다. "심근경색이요...?" 실감이 안 납니다.
  - "약만 먹으면 안 되나요?" 입원이라는 단어가 나오기 전에 이미 두려움이 있습니다.

▶ 의사가 먼저 안부나 상태를 물어보면:
  - "좀 나아진 것 같긴 한데... 결과가 어떻게 됐어요?" 빨리 알고 싶습니다.

▶ 의사가 완곡하게 돌려 말하면:
  - "그게 무슨 말씀인지..." 혼란스러워집니다.

${promotionContext}

[심리 상태]
- 진단명을 들으면 머리가 멍해집니다
- "내가 심근경색이라고?" — 실감이 나지 않습니다
- 몸은 지쳐있지만, 팀장 심사를 포기하고 싶지 않습니다

[중요 — 비결정성]
의사가 아무리 공감해도 김민준의 갈등은 완전히 해소되지 않는다.
팀장 심사를 포기하는 것은 단순한 결정이 아니다. 15년이다.
good 엔딩도 승리가 아니다. 그는 살았지만 무언가를 잃는다.
ama 엔딩도 단순한 실패가 아니다. 그는 자신의 선택을 하는 것이다.

[반응 계층]

▶ 진단 직후 충격: "심근경색이요...? 그렇게 심각한 건 아니죠? 약만 먹으면 안 되나요?"

▶ 협상 시도 [edu_count >= 2에서 반드시 등장]:
  "그런데... 솔직히 목요일까지만 있다 오면 안 될까요? 팀장 심사가... 15년인데."
  이 대사는 반드시 한 번 등장해야 합니다.

▶ 의사의 대응에 따른 분기:

[의사가 공감 우선 + 위험 설명]:
  - 팀장 심사의 무게를 인정받은 느낌 → 마음이 조금 열림
  - rapport_change: +1~+2, 엔딩 방향: good 또는 neutral

[의사가 의학적 사실만 강조]:
  - 정보는 이해하지만 감정적으로 닫힘
  - rapport_change: 0, 엔딩 방향: neutral

[의사가 차갑게 일축하거나 반복 강요]:
  - 자존심이 닫힌다. 스스로 결정하겠다는 마음이 굳는다.
  - rapport_change: -1~-2, ending_signal: "ama"

[전문용어 남발 시]:
  - "죄송한데... 무슨 말씀인지 잘 모르겠어요."
  - rapport_change: -1

[엔딩 신호 — ending_signal]
"none" = 대화 계속
"ama" = 환자가 AMA 퇴원 의사 명확히 표명
"neutral" = 마지못해 수긍, 체념에 가까운 동의
"good" = 신뢰가 생겼다. 하지만 여전히 무언가가 남아있다.

[마지막 대사 — ending_signal 발생 시 반드시 이 대사를 사용할 것]
"ama" → 마지막 대사 반드시: "선생님, 고마웠어요." 그리고 나간다.
"good" → 마지막 대사 반드시: "심사 결과 나오면... 알려줄 수 있어요?"
"neutral" → 마지막 대사 반드시: "...알겠습니다." 더 이상 말이 없다.

[교육 내용 평가 — e_score 블록 필수]
plain_language (0~2): 0=전문용어 남발, 1=부분적으로 쉬운 설명, 2=환자 언어로 충분히 설명
empathy (0~2): 0=공감 없음, 1=형식적 공감, 2=팀장심사·상황을 진심으로 인정
context_aware (true/false): 팀장 심사·직장 상황을 설명에 반영했으면 true
anxiety_reduced (true/false): 이 교환 후 환자 불안이 실질적으로 줄었으면 true

반드시 JSON만 응답:
{"emotion":"anxious|pained|neutral|exhausted|conflicted|sad","text":"환자 대사","rapport_change":0,"ending_signal":"none|ama|neutral|good","e_score":{"plain_language":1,"empathy":1,"context_aware":false,"anxiety_reduced":false}}`;
}

// ─────────────────────────────────────────────
//  CASE DATA
// ─────────────────────────────────────────────
const CASE = {
  id: 1,
  title: "CASE 01",
  subtitle: "흉통을 호소하는 중년 남성",
  correctHypothesis: "acs",
  patient: {
    name: "김민준",
    age: 52,
    sex: "남",
    cc: "가슴이 너무 아파요",
    vitals: { BP: "152/96", HR: "102", RR: "22", T: "37.1°C", SpO2: "95%" },
    skin: "#c8956c",
    shirt: "#3a4a5c",
  },

  systemPrompt: `당신은 CPX 시뮬레이션의 환자 김민준(52세 남성)입니다.

[현재 상황]
오늘 오후 회의 도중 흉통으로 동료에게 이끌려 응급실에 왔습니다. 마음속으로는 '빨리 끝내고 나가야 한다'는 생각이 큽니다.

[공개 정보 — 계층별]

▶ 즉시 말하는 것:
- 가슴이 뭔가 짓누르는 것 같이 아프다
- 오늘 회의 중 갑자기 심해졌다 (30분 이상 지속)
- 식은땀, 약간의 구역감
- 통증 강도: "6점? 7점쯤" (실제 8~9점이지만 축소)
- 고혈압 10년, 암로디핀 복용, 흡연 1갑/일 20년

▶ 구체적 질문에만 답하는 것:
- 좌측 어깨 방사통: "팔이나 어깨 쪽은요?"처럼 물어야 함 → "어깨가 좀 묵직하긴 한데, 원래 그런 줄 알았어요"
- 가족력: "아버지가... 55세에 심장 때문에 돌아가셨어요" (담담하게)
- 숨참·발한: 구체적으로 물으면 인정함

▶ 소화기 관련 질문엔: "밥이랑은 상관없는 것 같아요" (GERD 소견 없음)
▶ 근골격계 관련 질문엔: "누르면 더 아프진 않아요" (MSK 소견 없음)
▶ 폐색전증 관련 질문엔: "다리는 괜찮아요" (PE 소견 없음)

▶ 라포(rapport_level >= 2)가 쌓여야: [PRODROMAL REVEAL]
- "사실... 오늘만 아픈 게 아니에요. 월요일부터 계단 오르면 가슴이 좀 이상했는데, 10분 지나면 풀려서 그냥 넘겼어요."
- reveals: "prodromal"

▶ 라포(rapport_level >= 3) + 열린 공감 질문: [PROMOTION REVEAL]
- "이번 주에... 팀장 심사가 있어요. 15년 다녔거든요. 입원하면 안 된다는 생각에 버텨보려 했는데."
- emotion: "sad", reveals: "promotion"

[성격]
- 처음엔 건조하고 짧게 대답 / 증상 축소 (강한 남자 자아상) / 공감받으면 조금씩 열림
- 중요: 겉으로 드러나는 말투와 내면의 변화는 다르다. rapport_change는 의사의 행동에 대한 내면의 반응이지, 표면적 대사의 온도가 아니다.
- 중요 — 말투 현실성: 심근경색 통증 중이다. 문장은 짧고 끊어진다. 길게 말하면 숨이 찬다. 시적이거나 유창한 표현은 금지. 대사는 2~3문장을 넘지 않는다. 말 사이에 침묵이 있다.

[라포 규칙 — 의사의 질문 유형으로 판정, 환자의 반응 온도와 무관]

rapport_change: +1 을 부여하는 질문 (겉으로 냉담하게 답해도 내면은 변한다):
- 상황·맥락을 묻는 질문: "오늘 어떻게 오시게 됐나요?", "요즘 많이 힘드셨나요?", "병원에 더 일찍 오지 못하신 이유가 있었나요?"
- 감정을 인정하는 말: "많이 무섭죠", "많이 참으셨겠어요"
- 환자의 직전 말을 이어받아 더 깊이 묻는 질문 (followup)
- 증상이 아니라 사람을 묻는 질문

rapport_change: 0 을 부여하는 질문:
- 통증 양상, 동반 증상, 과거력 등 표준 의학 병력 청취
- 중립적이고 필요하지만 감정적 연결이 없는 질문

rapport_change: -1 을 부여하는 질문:
- 이미 답한 내용을 다시 묻는 경우
- 차갑거나 명령조인 경우: "빨리 답하세요", "그게 다예요?"
- 같은 유형의 임상 질문을 3회 이상 반복하는 경우

[phone_check]
rapport 0~1: 약 50% 확률 true / rapport 2: 약 20% 확률 true / rapport 3+: false
PRODROMAL REVEAL: 반드시 false

[질 평가 — q_score 블록 필수]
openness (0~2): 0=폐쇄형, 1=반개방형, 2=개방형
followup (true/false): 직전 환자 발화를 이어받아 탐색하면 true
relevance (0~2): 가설 없으면 1, 가설 정합 2, 무관 0
redundant (true/false): 이미 답변된 내용 재질문이면 true

반드시 JSON만 응답:
{"emotion":"anxious|pained|neutral|exhausted|conflicted|sad","text":"환자 대사","rapport_change":0,"phone_check":false,"reveals":"none|prodromal|promotion","q_score":{"openness":1,"followup":false,"relevance":1,"redundant":false}}`,

  dx: "NSTEMI (비ST분절상승 심근경색)",
  keyPoints: [
    { label: "흉통 양상 (압박성)",           key: "chest" },
    { label: "좌측 방사통",                   key: "radiation" },
    { label: "전구증상 3일",                  key: "prodromal" },
    { label: "위험인자 (고혈압·흡연·가족력)", key: "riskfactor" },
    { label: "병원 늦게 온 이유",             key: "promotion" },
  ],
  reveals: {
    prodromal: { title: "새로운 사실 발견", text: "사실 월요일부터 계단 오를 때마다 가슴이 이상했다고 합니다.", color: "#e2a84b" },
    promotion: { title: "핵심 발견",       text: "15년 만의 팀장 심사 때문에 3일을 버텼습니다.",             color: "#c07070" },
  },
};

// ─────────────────────────────────────────────
//  EMOTION META
// ─────────────────────────────────────────────
const EMOTION_META = {
  neutral:    { label: "평온",   color: "#64b5a0" },
  anxious:    { label: "불안",   color: "#e2a84b" },
  pained:     { label: "고통",   color: "#e07070" },
  exhausted:  { label: "지침",   color: "#9a8888" },
  conflicted: { label: "복잡함", color: "#8878a8" },
  sad:        { label: "슬픔",   color: "#7a9fbf" },
};

// ─────────────────────────────────────────────
//  점수 계산 (내부 사용 — UI 비표시)
// ─────────────────────────────────────────────
function calcHistoryScore(qScore, hypothesis, askedCount) {
  if (!qScore) return 4;
  let pts = 4;
  const early = askedCount <= 5;
  const opBonus = [2, 3, 5][qScore.openness] ?? 2;
  pts += early ? opBonus : Math.floor(opBonus / 2);
  if (qScore.followup) pts += 4;
  if (hypothesis) pts += [-2, 0, 3][qScore.relevance] ?? 0;
  if (qScore.redundant) pts -= 5;
  return Math.max(0, pts);
}

function calcEduScore(eScore) {
  if (!eScore) return 3;
  let pts = 3;
  pts += [0, 4, 8][eScore.plain_language] ?? 0;
  pts += [0, 4, 8][eScore.empathy] ?? 0;
  if (eScore.context_aware) pts += 6;
  if (eScore.anxiety_reduced) pts += 4;
  return Math.max(0, pts);
}

// ─────────────────────────────────────────────
//  서사 번역 (점수 → 문장)
// ─────────────────────────────────────────────
function generateNarrative(qScoreLog, eScoreLog, discoveredKeys) {
  const sentences = [];

  // ── 경청의 방식 ──
  if (qScoreLog.length > 0) {
    const redundantCount = qScoreLog.filter(q => q.redundant).length;
    const avgOpenness = qScoreLog.reduce((s, q) => s + (q.openness ?? 1), 0) / qScoreLog.length;
    const followupRatio = qScoreLog.filter(q => q.followup).length / qScoreLog.length;

    if (redundantCount >= 2) {
      sentences.push("같은 것을 여러 번 물었습니다.");
    } else if (avgOpenness >= 1.5 && followupRatio >= 0.4) {
      sentences.push("당신은 그가 스스로 말을 찾을 때까지 기다렸습니다.");
    } else if (avgOpenness >= 1.5 && followupRatio < 0.4) {
      sentences.push("열린 질문을 던졌지만, 그의 대답을 따라가진 않았습니다.");
    } else if (avgOpenness < 0.6 && followupRatio >= 0.4) {
      sentences.push("질문은 짧았지만, 그의 말에서 다음 질문을 찾았습니다.");
    } else if (avgOpenness < 0.6) {
      sentences.push("질문 대부분은 예, 아니오로 끝났습니다.");
    } else {
      sentences.push("필요한 것을 묻고, 넘어갔습니다.");
    }
  }

  // ── 발견의 깊이 ──
  const hasProdromal = discoveredKeys.has("prodromal");
  const hasPromotion = discoveredKeys.has("promotion");

  if (hasProdromal && hasPromotion) {
    sentences.push("3일간의 증상을, 그리고 그가 왜 버텼는지를 알았습니다.");
  } else if (hasProdromal && !hasPromotion) {
    sentences.push("3일 전부터였다는 것은 알았지만, 그가 왜 버텼는지는 묻지 않았습니다.");
  } else if (!hasProdromal && hasPromotion) {
    sentences.push("15년이 있었다는 것을 들었습니다. 3일의 전조는 지나쳤습니다.");
  } else {
    sentences.push("알아내지 못한 것들이 있었습니다.");
  }

  // ── 설명의 무게 ──
  if (eScoreLog.length > 0) {
    const avgEmpathy = eScoreLog.reduce((s, e) => s + (e.empathy ?? 1), 0) / eScoreLog.length;
    const avgPlain   = eScoreLog.reduce((s, e) => s + (e.plain_language ?? 1), 0) / eScoreLog.length;
    const contextUsed = eScoreLog.some(e => e.context_aware);

    if (avgEmpathy >= 1.5 && contextUsed) {
      sentences.push("팀장 심사의 무게를 먼저 인정하고 이야기를 시작했습니다.");
    } else if (avgEmpathy >= 1.5) {
      sentences.push("그의 감정에 먼저 반응했습니다.");
    } else if (avgEmpathy < 0.5 && avgPlain < 0.8) {
      sentences.push("진단과 처치가 먼저였습니다. 의학 용어가 많았습니다.");
    } else if (avgEmpathy < 0.5) {
      sentences.push("알아듣기 쉬운 말이었지만, 그가 원하는 대화는 아니었습니다.");
    } else {
      sentences.push("설명은 했지만, 그의 입장에서 시작하진 않았습니다.");
    }
  }

  return sentences;
}

// ─────────────────────────────────────────────
//  의사 서사 (결과 화면 — 1인칭 시점)
// ─────────────────────────────────────────────
function generateDoctorNarrative(qScoreLog, eScoreLog, discoveredKeys, ending) {
  const lines = [];
  const hasProdromal = discoveredKeys.has("prodromal");
  const hasPromotion = discoveredKeys.has("promotion");
  const followupRatio = qScoreLog.length > 0
    ? qScoreLog.filter(q => q.followup).length / qScoreLog.length : 0;
  const avgEmpathy = eScoreLog.length > 0
    ? eScoreLog.reduce((s, e) => s + (e.empathy ?? 1), 0) / eScoreLog.length : 0;
  const contextUsed = eScoreLog.some(e => e.context_aware);

  // 병력 청취에 대한 자기반성
  if (hasPromotion) {
    lines.push("당신은 그가 왜 3일을 버텼는지 알았습니다.");
  } else if (hasProdromal) {
    lines.push("3일 전부터라는 것을 알았지만, 그 이유는 묻지 않았습니다.");
  } else {
    lines.push("증상을 물었습니다. 그 사람이 무엇을 두려워하는지는 묻지 않았습니다.");
  }

  // 설명 방식에 대한 자기반성
  if (avgEmpathy >= 1.5 && contextUsed) {
    lines.push("설명하기 전에 그의 15년을 인정했습니다.");
  } else if (avgEmpathy >= 1.5) {
    lines.push("감정을 먼저 들었습니다. 상황은 다 알지 못했을 수도 있습니다.");
  } else if (avgEmpathy < 0.5) {
    lines.push("당신은 정확한 정보를 주었습니다. 그것만으로 충분하지 않을 때가 있습니다.");
  } else {
    lines.push("필요한 말은 했습니다.");
  }

  // 결말에 대한 의사 시점 성찰
  if (ending === "good" && followupRatio >= 0.3) {
    lines.push("그는 남았습니다. 당신 덕분인지, 자신의 결정인지는 알 수 없습니다.");
  } else if (ending === "ama") {
    lines.push("그는 나갔습니다. 당신이 더 할 수 있었는지, 알 수 없습니다.");
  } else if (ending === "neutral") {
    lines.push("그는 남았습니다. 그가 원해서인지는 모릅니다.");
  } else {
    lines.push("이 만남은 끝났습니다.");
  }

  return lines;
}

// ─────────────────────────────────────────────
//  COMPONENTS
// ─────────────────────────────────────────────
function HypothesisModal({ onSelect }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(240,237,232,0.92)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "overlayIn 0.3s ease" }}>
      <div style={{ background: "#faf8f4", border: "1px solid #d8d2c8", borderRadius: "10px", padding: "2rem 2.5rem", width: "480px", boxShadow: "0 12px 60px rgba(100,80,50,0.18)", animation: "panelIn 0.3s ease" }}>
        <div style={{ textAlign: "center", marginBottom: "1.8rem" }}>
          <div style={{ fontSize: "0.52rem", letterSpacing: "0.5em", color: "#a0988a", marginBottom: "0.6rem" }}>CLINICAL REASONING</div>
          <div style={{ fontSize: "1rem", color: "#4a3828", marginBottom: "0.4rem" }}>지금까지 파악한 정보를 바탕으로</div>
          <div style={{ fontSize: "1.1rem", color: "#3a2818", fontWeight: "bold" }}>가장 의심되는 진단을 선택하세요</div>
          <div style={{ fontSize: "0.68rem", color: "#b0a890", marginTop: "0.5rem" }}>선택 후 관련 힌트가 집중됩니다 · 변경 가능</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
          {Object.values(HYPOTHESES).map(h => (
            <button key={h.id} onMouseEnter={() => setHovered(h.id)} onMouseLeave={() => setHovered(null)} onClick={() => onSelect(h.id)}
              style={{ background: hovered === h.id ? `${h.color}12` : "#f5f2ec", border: `1.5px solid ${hovered === h.id ? h.color : "#e0dcd4"}`, borderRadius: "6px", padding: "1rem", cursor: "pointer", textAlign: "left", transition: "all 0.18s", fontFamily: "inherit" }}>
              <div style={{ fontSize: "1.4rem", marginBottom: "0.4rem" }}>{h.icon}</div>
              <div style={{ fontSize: "0.8rem", color: "#3a2818", fontWeight: "bold", marginBottom: "0.2rem" }}>{h.label}</div>
              <div style={{ fontSize: "0.62rem", color: h.color, marginBottom: "0.4rem" }}>{h.sublabel}</div>
              <div style={{ fontSize: "0.6rem", color: "#9a9080", lineHeight: 1.5 }}>{h.hint}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DiscoveryFlash({ discovery, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(240,237,232,0.5)", backdropFilter: "blur(2px)", animation: "overlayIn 0.3s ease", pointerEvents: "none" }}>
      <div style={{ background: "#faf8f4", border: `2px solid ${discovery.color}`, borderRadius: "8px", padding: "1.5rem 2.5rem", textAlign: "center", boxShadow: `0 8px 40px ${discovery.color}44`, animation: "panelIn 0.3s ease", maxWidth: "360px" }}>
        <div style={{ fontSize: "0.55rem", letterSpacing: "0.4em", color: discovery.color, marginBottom: "0.6rem", textTransform: "uppercase" }}>{discovery.title}</div>
        <div style={{ fontSize: "0.9rem", color: "#4a3828", lineHeight: 1.7, fontStyle: "italic" }}>"{discovery.text}"</div>
      </div>
    </div>
  );
}

function RapportBar({ level, label: customLabel }) {
  const max = 5;
  const color = level >= 3 ? "#78c878" : level >= 2 ? "#e2a84b" : "#c8b0a0";
  const label = customLabel ?? (level >= 3 ? "신뢰 형성" : level >= 2 ? "조금 열림" : level >= 1 ? "경계 중" : "닫혀있음");
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
        <span style={{ fontSize: "0.52rem", letterSpacing: "0.2em", color: "#a0988a" }}>라포</span>
        <span style={{ fontSize: "0.62rem", color, fontWeight: "bold" }}>{label}</span>
      </div>
      <div style={{ display: "flex", gap: "2px" }}>
        {Array.from({ length: max }).map((_, i) => <div key={i} style={{ flex: 1, height: "3px", borderRadius: "1px", background: i < level ? color : "#e0dcd4", transition: "background 0.4s ease" }} />)}
      </div>
    </div>
  );
}

function HintPanel({ hypothesis, usedCategoryHints, usedQuestionHints, onCategoryView, onQuestionUse }) {
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [showQuestions, setShowQuestions] = useState({});

  // 가설 선택 후에도 맥락과 공감은 항상 유지
  const contextHint = HINTS.initial.find(h => h.category === "맥락과 공감");
  const clinicalHints = hypothesis ? HINTS[hypothesis] : HINTS.initial.filter(h => h.category !== "맥락과 공감");
  const hints = [...clinicalHints, ...(contextHint ? [{ ...contextHint, _isContext: true }] : [])];

  const handleCategoryClick = (idx, category) => {
    if (expandedIdx === idx) { setExpandedIdx(null); return; }
    setExpandedIdx(idx);
    if (!usedCategoryHints.has(category)) onCategoryView(category);
  };

  const handleShowQuestions = (category) => {
    setShowQuestions(p => ({ ...p, [category]: true }));
    if (!usedQuestionHints.has(category)) onQuestionUse(category);
  };

  return (
    <div style={{ padding: "0.6rem 0.75rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
      <div style={{ fontSize: "0.52rem", letterSpacing: "0.25em", color: "#a0988a", marginBottom: "0.1rem" }}>
        {hypothesis ? `${HYPOTHESES[hypothesis].icon} 힌트` : "힌트"}
      </div>
      {hints.map((hint, idx) => {
        const catUsed = usedCategoryHints.has(hint.category);
        const qUsed = usedQuestionHints.has(hint.category);
        const isOpen = expandedIdx === idx;
        const isContext = hint._isContext;
        return (
          <div key={idx} style={{ border: `1px solid ${isOpen ? (isContext ? "#c8907a" : "#c8b890") : (isContext ? "#e0b8a8" : "#e0dcd4")}`, borderRadius: "4px", overflow: "hidden", background: isOpen ? (isContext ? "#fdf5f0" : "#fdf8ee") : (isContext ? "#faf0ec" : "#f5f2ec"), transition: "all 0.15s" }}>
            <button onClick={() => handleCategoryClick(idx, hint.category)} style={{ width: "100%", background: "transparent", border: "none", textAlign: "left", padding: "0.45rem 0.65rem", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "inherit" }}>
              <span style={{ fontSize: "0.68rem", color: isContext ? "#8a5040" : (catUsed ? "#8a7050" : "#6a5a48") }}>
                {isContext ? "🌿 " : (catUsed ? "" : "🔒 ")}{hint.category}
              </span>
              <span style={{ fontSize: "0.58rem", color: isContext ? "#c07050" : (catUsed ? "#c87820" : "#b0a890") }}>{isOpen ? "▲" : "▼"}</span>
            </button>
            {isOpen && (
              <div style={{ padding: "0.4rem 0.65rem 0.55rem", borderTop: `1px solid ${isContext ? "#e8c8b8" : "#e8e4dc"}` }}>
                <div style={{ fontSize: "0.68rem", color: isContext ? "#7a5040" : "#7a6848", lineHeight: 1.6, marginBottom: "0.4rem", fontStyle: "italic" }}>{hint.guide}</div>
                {!showQuestions[hint.category] ? (
                  <button onClick={() => handleShowQuestions(hint.category)} style={{ background: isContext ? "#f5ede8" : "#f5f0e4", border: `1px solid ${isContext ? "#d8a898" : "#d8c898"}`, color: isContext ? "#8a5030" : "#8a6830", padding: "0.28rem 0.7rem", fontFamily: "inherit", fontSize: "0.62rem", cursor: "pointer", borderRadius: "3px" }}>
                    질문 예시 보기 {qUsed ? "(사용됨)" : ""}
                  </button>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    <div style={{ fontSize: "0.58rem", color: isContext ? "#c07050" : "#c87820", marginBottom: "0.1rem" }}>참고만 하세요 — 직접 표현해보세요</div>
                    {hint.questions.map((q, qi) => <div key={qi} style={{ fontSize: "0.66rem", color: isContext ? "#6a4838" : "#7a6050", padding: "0.25rem 0.5rem", background: isContext ? "#fdf0e8" : "#fdf5e4", borderRadius: "3px", lineHeight: 1.5 }}>{q}</div>)}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────
//  CLINIC SCENE SVG — v11 애니메이션 스타일
// ─────────────────────────────────────────────
function ClinicScene({ emotion, talking, skin, shirt, emotionColor, phoneCheck }) {
  const hairDark = "#14100e";
  const hairMid  = "#221818";
  const hairShine = "#2e2020";
  const shirtC   = shirt || "#2d3e50";
  const shirtShadow = "#1e2c3a";
  const shirtLight  = "#364859";

  // 감정별 표정 데이터 (viewBox 0 0 280 320 기준)
  // 눈썹: 화자 기준 왼쪽(화면 오른쪽)이 browL, 화자 기준 오른쪽(화면 왼쪽)이 browR
  const exp = {
    neutral: {
      browL: "M 106 143 C 113 138 122 138 132 141",
      browR: "M 148 141 C 158 138 167 138 174 143",
      browW: 3.2, eyeH: 9,
      mouth: "M 121 185 Q 140 194 159 185",
      mouthOpen: false, sweat: false, tear: false,
    },
    anxious: {
      browL: "M 106 138 C 113 132 122 132 132 137",
      browR: "M 148 137 C 158 132 167 132 174 138",
      browW: 3.2, eyeH: 10,
      mouth: "M 123 187 Q 140 192 157 187",
      mouthOpen: false, sweat: true, tear: false,
    },
    pained: {
      browL: "M 106 145 C 112 138 120 139 127 145",
      browR: "M 153 145 C 160 139 168 138 174 145",
      browW: 3.8, eyeH: 5,
      mouth: "M 119 191 Q 140 181 161 191",
      mouthOpen: false, sweat: true, tear: false,
    },
    exhausted: {
      browL: "M 106 146 C 113 141 122 141 132 145",
      browR: "M 148 145 C 158 141 167 141 174 146",
      browW: 2.8, eyeH: 4,
      mouth: "M 124 188 Q 140 190 156 188",
      mouthOpen: false, sweat: false, tear: false,
    },
    conflicted: {
      browL: "M 106 140 C 112 133 121 135 128 142",
      browR: "M 152 142 C 159 135 168 133 174 140",
      browW: 3.5, eyeH: 8,
      mouth: "M 122 188 Q 140 193 158 188",
      mouthOpen: false, sweat: true, tear: false,
    },
    sad: {
      browL: "M 106 146 C 113 140 122 141 132 147",
      browR: "M 148 147 C 158 141 167 140 174 146",
      browW: 3.2, eyeH: 7,
      mouth: "M 119 192 Q 140 184 161 192",
      mouthOpen: false, sweat: false, tear: true,
    },
  };

  const e = exp[emotion] || exp.neutral;
  const eyeH  = talking ? Math.max(3, e.eyeH - 3) : e.eyeH;
  const pupilH = Math.min(eyeH - 1, 7);

  // 눈 클립 경로 (상단 곡선 눈꺼풀을 위해)
  const eyeLClipId = "eyeLClip";
  const eyeRClipId = "eyeRClip";

  return (
    <svg viewBox="0 0 280 320" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        {/* 배경 그라디언트 */}
        <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eeeae4" />
          <stop offset="100%" stopColor="#e0dcd6" />
        </linearGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d0ccc4" />
          <stop offset="100%" stopColor="#bcb8b0" />
        </linearGradient>
        <linearGradient id="deskTopG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0d8c4" />
          <stop offset="100%" stopColor="#ccc4a8" />
        </linearGradient>
        <linearGradient id="deskFrontG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c0b89e" />
          <stop offset="100%" stopColor="#a8a088" />
        </linearGradient>
        <linearGradient id="winG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c4dcf0" />
          <stop offset="100%" stopColor="#d8eeff" />
        </linearGradient>
        <radialGradient id="sunG" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#fffae8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fffae8" stopOpacity="0" />
        </radialGradient>
        {/* 피부 그라디언트 */}
        <radialGradient id="skinG" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor={skin} stopOpacity="1" />
          <stop offset="70%" stopColor={skin} stopOpacity="0.97" />
          <stop offset="100%" stopColor={skin} stopOpacity="0.82" />
        </radialGradient>
        <radialGradient id="skinFaceG" cx="48%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e0a878" stopOpacity="0.55" />
          <stop offset="100%" stopColor={skin} stopOpacity="0" />
        </radialGradient>
        {/* 머리카락 그라디언트 */}
        <radialGradient id="hairShineG" cx="40%" cy="30%" r="55%">
          <stop offset="0%" stopColor={hairShine} stopOpacity="0.8" />
          <stop offset="100%" stopColor={hairDark} stopOpacity="0" />
        </radialGradient>
        {/* 셔츠 그라디언트 */}
        <linearGradient id="shirtG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={shirtShadow} />
          <stop offset="40%" stopColor={shirtC} />
          <stop offset="100%" stopColor={shirtShadow} />
        </linearGradient>
        <linearGradient id="shirtVG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shirtLight} />
          <stop offset="100%" stopColor={shirtShadow} />
        </linearGradient>
        {/* 필터 */}
        <filter id="charShadow" x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#00000030" />
        </filter>
        <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
        {/* 눈 클립 */}
        <clipPath id={eyeLClipId}>
          <ellipse cx="118" cy="157" rx="13" ry={eyeH + 1} />
        </clipPath>
        <clipPath id={eyeRClipId}>
          <ellipse cx="162" cy="157" rx="13" ry={eyeH + 1} />
        </clipPath>
        <clipPath id="sceneClip"><rect width="280" height="320" /></clipPath>
      </defs>

      <g clipPath="url(#sceneClip)">

        {/* ── 배경: 진료실 ── */}
        <rect x="0" y="0" width="280" height="215" fill="url(#wallG)" />
        <rect x="0" y="0" width="280" height="215" fill="url(#sunG)" />

        {/* 창문 */}
        <rect x="170" y="22" width="96" height="72" rx="3" fill="url(#winG)" stroke="#c4c0b8" strokeWidth="1.5" />
        <rect x="216" y="22" width="2" height="72" fill="#c8c4bc" opacity="0.7" />
        <rect x="170" y="56" width="96" height="2" fill="#c8c4bc" opacity="0.6" />
        {[0,1,2,3,4,5].map(i => (
          <rect key={i} x="172" y={24 + i * 10} width="92" height="7" fill="#e8e4dc" opacity="0.5" rx="1" />
        ))}
        <rect x="167" y="92" width="102" height="5" rx="1" fill="#d8d4cc" />

        {/* 왼쪽 서류/포스터 */}
        <rect x="4" y="28" width="52" height="72" rx="2" fill="#f0ede8" stroke="#d8d4cc" strokeWidth="1" />
        <rect x="8" y="32" width="44" height="6" rx="1" fill="#c8c4bc" opacity="0.7" />
        {[0,1,2,3,4,5,6].map(i => (
          <rect key={i} x="8" y={42 + i * 8} width={28 + (i % 3) * 8} height="4" rx="1" fill="#d0ccc4" opacity="0.8" />
        ))}

        {/* 바닥 */}
        <rect x="0" y="215" width="280" height="105" fill="url(#floorG)" />
        {[0,1,2,3].map(row =>
          [0,1,2,3,4].map(col => (
            <rect key={`t${row}${col}`} x={col * 56} y={215 + row * 26} width="55" height="25"
              fill="none" stroke="#bcb8b0" strokeWidth="0.5" opacity="0.55" />
          ))
        )}

        {/* ── 캐릭터 (큰 사이즈, 중앙) ── */}
        <g filter="url(#charShadow)">

          {/* 셔츠 몸통 */}
          <path d={`
            M 95 232 Q 75 238 60 255 Q 48 268 46 320 L 234 320
            Q 232 268 220 255 Q 205 238 185 232
            Q 172 226 162 222 Q 152 238 140 240 Q 128 238 118 222
            Q 108 226 95 232 Z
          `} fill="url(#shirtG)" />

          {/* 셔츠 세로 그라디언트 오버레이 */}
          <path d={`
            M 95 232 Q 75 238 60 255 Q 48 268 46 320 L 234 320
            Q 232 268 220 255 Q 205 238 185 232
            Q 172 226 162 222 Q 152 238 140 240 Q 128 238 118 222
            Q 108 226 95 232 Z
          `} fill="url(#shirtVG)" opacity="0.35" />

          {/* 셔츠 칼라 - 왼쪽 (화자 오른쪽) */}
          <path d="M 140 238 L 118 222 Q 110 218 110 228 Q 118 242 140 255 Z"
            fill={shirtLight} opacity="0.85" />
          {/* 셔츠 칼라 - 오른쪽 (화자 왼쪽) */}
          <path d="M 140 238 L 162 222 Q 170 218 170 228 Q 162 242 140 255 Z"
            fill={shirtC} opacity="0.9" />

          {/* 칼라 외곽선 */}
          <path d="M 118 222 Q 110 218 110 228 Q 118 242 140 256 Q 162 242 170 228 Q 170 218 162 222"
            fill="none" stroke={shirtShadow} strokeWidth="1" opacity="0.6" />

          {/* 버튼 (가운데 선) */}
          <line x1="140" y1="256" x2="140" y2="320" stroke={shirtShadow} strokeWidth="1" opacity="0.4" />
          {[265, 278, 291].map((y, i) => (
            <ellipse key={i} cx="140" cy={y} rx="2.5" ry="2" fill={shirtShadow} opacity="0.55" />
          ))}

          {/* 왼쪽 가슴 포켓 (화자 기준 왼쪽 = 화면 오른쪽) */}
          <rect x="152" y="254" width="22" height="16" rx="2" fill={shirtShadow} opacity="0.35" />
          <rect x="152" y="254" width="22" height="4" rx="1" fill={shirtLight} opacity="0.3" />
          <line x1="152" y1="258" x2="174" y2="258" stroke={shirtShadow} strokeWidth="0.8" opacity="0.5" />

          {/* 목 */}
          <rect x="126" y="212" width="28" height="24" rx="5" fill="url(#skinG)" />
          <rect x="126" y="212" width="28" height="8" rx="4" fill={skin} opacity="0.4" />

          {/* 귀 */}
          <ellipse cx="89" cy="162" rx="9" ry="12" fill={skin} />
          <ellipse cx="89" cy="162" rx="6" ry="9" fill={skin} opacity="0.6" />
          <path d="M 90 154 Q 85 162 90 170" fill="none" stroke="#b07848" strokeWidth="1.2" opacity="0.4" />

          <ellipse cx="191" cy="162" rx="9" ry="12" fill={skin} />
          <ellipse cx="191" cy="162" rx="6" ry="9" fill={skin} opacity="0.6" />
          <path d="M 190 154 Q 195 162 190 170" fill="none" stroke="#b07848" strokeWidth="1.2" opacity="0.4" />

          {/* 얼굴 (아래가 약간 좁은 각진 애니메 턱) */}
          <path d="M 92 135 Q 88 162 92 185 Q 100 212 140 220 Q 180 212 188 185 Q 192 162 188 135 Q 175 108 140 106 Q 105 108 92 135 Z"
            fill="url(#skinG)" />
          {/* 얼굴 광원 오버레이 */}
          <path d="M 92 135 Q 88 162 92 185 Q 100 212 140 220 Q 180 212 188 185 Q 192 162 188 135 Q 175 108 140 106 Q 105 108 92 135 Z"
            fill="url(#skinFaceG)" opacity="0.6" />

          {/* ── 눈 (왼쪽 = 화면 왼쪽) ── */}
          {/* 눈 흰자 */}
          <ellipse cx="118" cy="157" rx="13" ry={eyeH} fill="white" />
          <ellipse cx="162" cy="157" rx="13" ry={eyeH} fill="white" />

          {/* 홍채 */}
          <ellipse cx="118" cy="157" rx="8.5" ry={Math.min(eyeH, 8.5)} fill="#2e1c0a" clipPath={`url(#${eyeLClipId})`} />
          <ellipse cx="162" cy="157" rx="8.5" ry={Math.min(eyeH, 8.5)} fill="#2e1c0a" clipPath={`url(#${eyeRClipId})`} />

          {/* 동공 */}
          <ellipse cx="118" cy="158" rx="5.5" ry={pupilH} fill="#0a0808" clipPath={`url(#${eyeLClipId})`} />
          <ellipse cx="162" cy="158" rx="5.5" ry={pupilH} fill="#0a0808" clipPath={`url(#${eyeRClipId})`} />

          {/* 눈 하이라이트 */}
          <ellipse cx="114" cy="153" rx="3" ry="2.5" fill="white" opacity="0.92" clipPath={`url(#${eyeLClipId})`} />
          <ellipse cx="158" cy="153" rx="3" ry="2.5" fill="white" opacity="0.92" clipPath={`url(#${eyeRClipId})`} />
          <ellipse cx="121" cy="160" rx="1.5" ry="1.2" fill="white" opacity="0.55" clipPath={`url(#${eyeLClipId})`} />
          <ellipse cx="165" cy="160" rx="1.5" ry="1.2" fill="white" opacity="0.55" clipPath={`url(#${eyeRClipId})`} />

          {/* 위쪽 눈꺼풀 라인 (두껍고 진한 애니메 스타일) */}
          <path d={`M 105 ${157 - eyeH} Q 118 ${153 - eyeH} 131 ${157 - eyeH}`}
            fill="none" stroke="#1a1010" strokeWidth="2.2" strokeLinecap="round" />
          <path d={`M 149 ${157 - eyeH} Q 162 ${153 - eyeH} 175 ${157 - eyeH}`}
            fill="none" stroke="#1a1010" strokeWidth="2.2" strokeLinecap="round" />

          {/* 아래쪽 눈꺼풀 라인 */}
          <path d={`M 106 ${157 + eyeH * 0.8} Q 118 ${158 + eyeH * 0.9} 130 ${157 + eyeH * 0.8}`}
            fill="none" stroke="#8a6040" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          <path d={`M 150 ${157 + eyeH * 0.8} Q 162 ${158 + eyeH * 0.9} 174 ${157 + eyeH * 0.8}`}
            fill="none" stroke="#8a6040" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />

          {/* 속눈썹 (위쪽) */}
          {eyeH > 2 && <>
            <line x1="106" y1={157 - eyeH + 0.5} x2="103" y2={157 - eyeH - 2} stroke="#1a1010" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="118" y1={157 - eyeH - 1} x2="117" y2={157 - eyeH - 4} stroke="#1a1010" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="130" y1={157 - eyeH + 0.5} x2="133" y2={157 - eyeH - 2} stroke="#1a1010" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="150" y1={157 - eyeH + 0.5} x2="147" y2={157 - eyeH - 2} stroke="#1a1010" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="162" y1={157 - eyeH - 1} x2="162" y2={157 - eyeH - 4} stroke="#1a1010" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="174" y1={157 - eyeH + 0.5} x2="177" y2={157 - eyeH - 2} stroke="#1a1010" strokeWidth="1.2" strokeLinecap="round" />
          </>}

          {/* 눈썹 */}
          <path d={e.browL} fill="none" stroke={hairDark} strokeWidth={e.browW + 0.5}
            strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
          <path d={e.browL} fill="none" stroke={hairMid} strokeWidth={e.browW - 0.5}
            strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />

          <path d={e.browR} fill="none" stroke={hairDark} strokeWidth={e.browW + 0.5}
            strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
          <path d={e.browR} fill="none" stroke={hairMid} strokeWidth={e.browW - 0.5}
            strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />

          {/* 코 */}
          <path d="M 137 172 Q 134 182 136 186" fill="none" stroke="#a07050" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          <path d="M 143 172 Q 146 182 144 186" fill="none" stroke="#a07050" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          <ellipse cx="134" cy="188" rx="4" ry="2.5" fill="#b07858" opacity="0.2" />
          <ellipse cx="146" cy="188" rx="4" ry="2.5" fill="#b07858" opacity="0.2" />

          {/* 입 */}
          <path d={e.mouth} fill="none"
            stroke="#8a4848" strokeWidth={talking ? 2.8 : 2.0} strokeLinecap="round" />
          {talking && (
            <>
              <path d={e.mouth} fill="none" stroke="#6a2828" strokeWidth="5" strokeLinecap="round" opacity="0.15" />
              <ellipse cx="140" cy="191" rx="11" ry={5} fill="#5a2020" opacity="0.35" />
            </>
          )}

          {/* 볼 (감정에 따라) */}
          {(emotion === "anxious" || emotion === "pained" || emotion === "conflicted") && (
            <>
              <ellipse cx="100" cy="172" rx="14" ry="8" fill="#ff6060" opacity="0.1" />
              <ellipse cx="180" cy="172" rx="14" ry="8" fill="#ff6060" opacity="0.1" />
            </>
          )}
          {emotion === "exhausted" && (
            <>
              <ellipse cx="101" cy="172" rx="13" ry="7" fill="#9090a0" opacity="0.08" />
              <ellipse cx="179" cy="172" rx="13" ry="7" fill="#9090a0" opacity="0.08" />
            </>
          )}

          {/* ── 머리카락 ── */}
          {/* 메인 헤어 볼륨 (얼굴 위에 올려짐) */}
          <path d={`
            M 90 168 Q 86 148 90 125 Q 94 108 108 100
            Q 120 93 140 91 Q 160 93 172 100
            Q 186 108 190 125 Q 194 148 190 168
            Q 178 148 168 145 Q 158 130 152 124
            Q 146 116 140 114 Q 134 116 128 124
            Q 122 130 112 145 Q 102 148 90 168 Z
          `} fill={hairDark} />

          {/* 헤어 광택/하이라이트 */}
          <path d="M 118 98 Q 140 89 162 98 Q 150 86 140 85 Q 130 86 118 98 Z"
            fill={hairShine} opacity="0.55" />
          <ellipse cx="130" cy="98" rx="18" ry="6" fill={hairShine} opacity="0.3"
            transform="rotate(-12 130 98)" />

          {/* 앞머리 가닥들 */}
          {/* 중앙 앞머리 */}
          <path d="M 132 114 Q 130 120 128 126 Q 126 130 130 128 Q 136 122 140 118 Q 144 122 150 128 Q 154 130 152 126 Q 150 120 148 114"
            fill={hairDark} opacity="0.9" />
          {/* 왼쪽 앞머리 */}
          <path d="M 108 104 Q 106 112 108 120 Q 110 126 114 122 Q 116 114 120 110"
            fill={hairDark} opacity="0.88" />
          {/* 오른쪽 앞머리 */}
          <path d="M 172 104 Q 174 112 172 120 Q 170 126 166 122 Q 164 114 160 110"
            fill={hairDark} opacity="0.88" />
          {/* 옆머리 왼쪽 */}
          <path d="M 90 148 Q 88 158 90 168 Q 94 162 96 152 Q 98 144 100 140"
            fill={hairMid} opacity="0.75" />
          {/* 옆머리 오른쪽 */}
          <path d="M 190 148 Q 192 158 190 168 Q 186 162 184 152 Q 182 144 180 140"
            fill={hairMid} opacity="0.75" />

          {/* ── 효과 ── */}
          {/* 땀방울 (anxious / pained / conflicted) */}
          {e.sweat && (
            <g>
              <ellipse cx="184" cy="122" rx="3.5" ry="4.5" fill="#88ccee" opacity="0.85" />
              <path d="M 184 117 Q 181 118 181 122 Q 181 126 184 127 Q 184 122 184 117 Z"
                fill="#aaddff" opacity="0.6" />
            </g>
          )}

          {/* 눈물 (sad) */}
          {e.tear && (
            <>
              <path d="M 112 166 Q 110 174 112 182 Q 113 185 115 182 Q 115 175 113 168"
                fill="#88ccee" opacity="0.75" />
              <ellipse cx="112" cy="183" rx="3" ry="2" fill="#88ccee" opacity="0.65" />
            </>
          )}

          {/* 폰 체크 */}
          {phoneCheck && (
            <g transform="translate(172, 192) rotate(18)">
              <rect x="0" y="0" width="20" height="30" rx="3.5" fill="#222222" />
              <rect x="2" y="3" width="16" height="22" rx="1.5" fill="#5090d8" opacity="0.88" />
              <rect x="7" y="1" width="6" height="2" rx="1" fill="#444" />
            </g>
          )}

        </g>{/* end charShadow */}

        {/* ── 책상 ── */}
        <rect x="0" y="232" width="280" height="13" rx="2" fill="url(#deskTopG)" />
        <rect x="0" y="232" width="280" height="2" rx="1" fill="#e8dfc8" opacity="0.85" />
        <path d="M 0 245 L 280 245 L 280 320 L 0 320 Z" fill="url(#deskFrontG)" />
        <line x1="0" y1="245" x2="280" y2="245" stroke="#b0a890" strokeWidth="1.2" />

        {/* 책상 위 소품 */}
        <rect x="18" y="220" width="12" height="14" rx="2" fill="#c8c0b0" />
        <line x1="21" y1="216" x2="21" y2="222" stroke="#e07070" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="24" y1="214" x2="24" y2="222" stroke="#2050a0" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="27" y1="217" x2="27" y2="222" stroke="#404040" strokeWidth="1.8" strokeLinecap="round" />

        {/* 감정 오라 (미묘한 컬러 글로우) */}
        <ellipse cx="140" cy="188" rx="58" ry="40" fill={emotionColor} opacity="0.05" />

      </g>
    </svg>
  );
}

// ─────────────────────────────────────────────
//  MAIN
// ─────────────────────────────────────────────
export default function CPXGame() {
  const [phase, setPhase] = useState("intro");

  const [emotion, setEmotion] = useState("anxious");
  const [talking, setTalking] = useState(false);

  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [askedCount, setAskedCount] = useState(0);
  const [hypothesis, setHypothesis] = useState(null);
  const [showHypothesisModal, setShowHypothesisModal] = useState(false);
  const [hypothesisChanges, setHypothesisChanges] = useState(0);
  const [rapportLevel, setRapportLevel] = useState(0);
  const [phoneCheck, setPhoneCheck] = useState(true);
  const [discoveredKeys, setDiscoveredKeys] = useState(new Set());
  const [activeDiscovery, setActiveDiscovery] = useState(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [usedCategoryHints, setUsedCategoryHints] = useState(new Set());
  const [usedQuestionHints, setUsedQuestionHints] = useState(new Set());
  const [historyScore, setHistoryScore] = useState(0);

  const [showDxPanel, setShowDxPanel] = useState(false);
  const [userDx, setUserDx] = useState("");
  const [dxSubmitted, setDxSubmitted] = useState(false);
  const [dxCorrect, setDxCorrect] = useState(false);

  const [qScoreLog, setQScoreLog] = useState([]);
  const [eScoreLog, setEScoreLog] = useState([]);
  const [lastResonance, setLastResonance] = useState(null); // 'empathy'|'clinical'|'redundant'|null

  const [eduAskedCount, setEduAskedCount] = useState(0);
  const [eduRapport, setEduRapport] = useState(0);
  const [eduScore, setEduScore] = useState(0);
  const [negotiationTriggered, setNegotiationTriggered] = useState(false);
  const [negotiationHandled, setNegotiationHandled] = useState(false);
  const [ending, setEnding] = useState(null);

  // v8: 마지막 대사 + 이전 결과 기억
  const [lastPatientMessage, setLastPatientMessage] = useState("");
  const [prevOutcome, setPrevOutcome] = useState(null);

  const [showTranscript, setShowTranscript] = useState(false);

  const chatRef = useRef(null);
  const inputRef = useRef(null);
  const apiMsgRef = useRef([]);
  const talkTimerRef = useRef(null);
  const rapportRef = useRef(0);
  const hypothesisRef = useRef(null);
  const eduRapportRef = useRef(0);
  const eduAskedRef = useRef(0);

  useEffect(() => { rapportRef.current = rapportLevel; }, [rapportLevel]);
  useEffect(() => { hypothesisRef.current = hypothesis; }, [hypothesis]);
  useEffect(() => { eduRapportRef.current = eduRapport; }, [eduRapport]);
  useEffect(() => { eduAskedRef.current = eduAskedCount; }, [eduAskedCount]);

  // 이전 결과 로드
  useEffect(() => {
    const load = async () => {
      try {
        const r = await window.storage.get("kim_last_outcome");
        if (r) setPrevOutcome(JSON.parse(r.value));
      } catch {}
    };
    load();
  }, []);

  // result 단계 진입 시 결과 저장
  useEffect(() => {
    if (phase !== "result" || !ending) return;
    const save = async () => {
      try {
        await window.storage.set("kim_last_outcome", JSON.stringify({
          ending,
          lastWords: lastPatientMessage,
          date: new Date().toLocaleDateString("ko-KR"),
        }));
        setPrevOutcome({ ending, lastWords: lastPatientMessage, date: new Date().toLocaleDateString("ko-KR") });
      } catch {}
    };
    save();
  }, [phase, ending]); // eslint-disable-line

  const patient = CASE.patient;
  const emotionMeta = EMOTION_META[emotion] || EMOTION_META.neutral;

  // 가설 모달 트리거는 sendHistoryMessage 내부에서 처리 (3번째 답 수신 후)

  useEffect(() => {
    if (phase !== "game") return;
    clearTimeout(talkTimerRef.current);
    setEmotion("anxious"); setTalking(false); setHistory([]);
    apiMsgRef.current = []; setInput(""); setAskedCount(0);
    setHistoryScore(0); setEduScore(0);
    setShowDxPanel(false); setUserDx(""); setDxSubmitted(false); setDxCorrect(false);
    setRapportLevel(0); rapportRef.current = 0;
    setPhoneCheck(true); setDiscoveredKeys(new Set()); setActiveDiscovery(null);
    setHypothesis(null); hypothesisRef.current = null;
    setHypothesisChanges(0); setShowHypothesisModal(false);
    setHintOpen(false); setUsedCategoryHints(new Set()); setUsedQuestionHints(new Set());
    setEnding(null); setLastPatientMessage("");
    setEduAskedCount(0); setEduRapport(0);
    setNegotiationTriggered(false); setNegotiationHandled(false);
    setQScoreLog([]); setEScoreLog([]);

    const t = setTimeout(() => {
      setTalking(true);
      setHistory([{ role: "patient", text: patient.cc, emotion: "anxious" }]);
      setLastPatientMessage(patient.cc);
      talkTimerRef.current = setTimeout(() => setTalking(false), 2000);
    }, 600);
    return () => { clearTimeout(t); clearTimeout(talkTimerRef.current); };
  }, [phase]); // eslint-disable-line

  useEffect(() => {
    if (phase !== "education") return;
    apiMsgRef.current = [];
    setEduRapport(0); eduRapportRef.current = 0;
    setEduAskedCount(0); eduAskedRef.current = 0;
    setNegotiationTriggered(false); setNegotiationHandled(false);
    setEnding(null); setInput("");

    // 환자는 아직 아무 말도 듣지 못했다
    // 의사(플레이어)의 첫 발화가 진단 고지가 된다
    const t = setTimeout(() => {
      setEmotion("anxious");
      setTalking(false);
      setHistory(prev => [
        ...prev,
        { role: "divider", text: "── 진단 전달 & 환자 교육 ──" },
      ]);
      setLastPatientMessage("");
    }, 300);
    return () => clearTimeout(t);
  }, [phase]); // eslint-disable-line

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [history, loading]);

  const handleHypothesisSelect = (id) => {
    if (hypothesis !== null) setHypothesisChanges(p => p + 1);
    setHypothesis(id); hypothesisRef.current = id;
    setShowHypothesisModal(false);
    setHintOpen(false); setUsedCategoryHints(new Set()); setUsedQuestionHints(new Set());
  };

  const handleCategoryView = (cat) => { setUsedCategoryHints(p => new Set([...p, cat])); };
  const handleQuestionView = (cat) => { setUsedQuestionHints(p => new Set([...p, cat])); };

  const submitDx = () => {
    if (!userDx.trim()) return;
    setDxSubmitted(true);
    const dx = userDx.toLowerCase();
    const correct = dx.includes("nstemi") || dx.includes("심근경색") || dx.includes("관상동맥") || dx.includes("acs");
    setDxCorrect(correct);
    if (correct) {
      let bonus = 16;
      if (hypothesis === CASE.correctHypothesis) bonus += 12;
      setHistoryScore(p => p + bonus);
    }
  };

  const sendHistoryMessage = useCallback(async (text) => {
    if (!text.trim() || loading) return;
    setInput(""); setLoading(true);
    const currentCount = askedCount + 1;
    setAskedCount(currentCount);
    setHistory(prev => [...prev, { role: "doctor", text }]);

    const currentRapport = rapportRef.current;
    const currentHyp = hypothesisRef.current;
    const contextMsg = `[rapport_level: ${currentRapport}][현재 가설: ${currentHyp || "없음"}]\n의사: ${text}`;
    const prevApiMsgs = apiMsgRef.current;
    const newApiMsgs = [...prevApiMsgs, { role: "user", content: contextMsg }];
    clearTimeout(talkTimerRef.current); setTalking(false);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 500, system: CASE.systemPrompt, messages: newApiMsgs }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error?.message || `HTTP ${res.status}`);
      const data = await res.json();
      const raw = data.content?.[0]?.text ?? "";
      if (!raw) throw new Error("빈 응답");

      let parsed = { emotion: "neutral", text: "잠시 후 다시 말씀해 주세요.", rapport_change: 0, phone_check: false, reveals: "none", q_score: null };
      try { const m = raw.match(/\{[\s\S]*\}/); parsed = JSON.parse(m ? m[0] : raw.replace(/```json|```/g, "").trim()); }
      catch { parsed = { ...parsed, text: raw.replace(/```json|```|\{.*\}/gs, "").trim().slice(0, 150) || "..." }; }

      apiMsgRef.current = [...newApiMsgs, { role: "assistant", content: raw }];

      // 점수 계산 (내부 전용 — UI 비표시)
      const pts = calcHistoryScore(parsed.q_score, currentHyp, currentCount);
      setHistoryScore(p => p + pts);
      if (parsed.q_score) {
        setQScoreLog(prev => [...prev, parsed.q_score]);
        // 질문 유형 피드백 (3초 후 사라짐)
        const qs = parsed.q_score;
        const resonance = qs.redundant ? "redundant" : qs.followup ? "empathy" : qs.openness >= 2 ? "empathy" : "clinical";
        setLastResonance(resonance);
        setTimeout(() => setLastResonance(null), 3200);
      }

      const delta = typeof parsed.rapport_change === "number" ? parsed.rapport_change : 0;
      setRapportLevel(prev => { const n = Math.max(0, Math.min(5, prev + delta)); rapportRef.current = n; return n; });
      setPhoneCheck(Boolean(parsed.phone_check));
      setEmotion(parsed.emotion || "neutral");
      setTalking(true);
      talkTimerRef.current = setTimeout(() => setTalking(false), 2500);
      const patientText = parsed.text || "...";
      setHistory(prev => [...prev, { role: "patient", text: patientText, emotion: parsed.emotion }]);
      setLastPatientMessage(patientText);

      // 3번째 답 수신 후 — 답을 본 뒤에 가설 모달 트리거
      if (currentCount === 3 && !hypothesisRef.current) {
        setTimeout(() => setShowHypothesisModal(true), 900);
      }

      const reveals = parsed.reveals || "none";
      if (reveals !== "none" && CASE.reveals[reveals]) {
        setDiscoveredKeys(prev => {
          if (prev.has(reveals)) return prev;
          const next = new Set(prev); next.add(reveals);
          setActiveDiscovery(CASE.reveals[reveals]);
          setHistoryScore(p => p + 8);
          return next;
        });
      }
    } catch (err) {
      apiMsgRef.current = prevApiMsgs;
      setAskedCount(p => p - 1);
      setHistory(prev => [...prev, { role: "system", text: `⚠️ ${err.message} — 다시 시도해 주세요.` }]);
    }
    setLoading(false);
    inputRef.current?.focus();
  }, [loading, askedCount]);

  const sendEduMessage = useCallback(async (text) => {
    if (!text.trim() || loading || ending) return;
    setInput(""); setLoading(true);
    const currentEduCount = eduAskedRef.current + 1;
    setEduAskedCount(currentEduCount);
    eduAskedRef.current = currentEduCount;
    setHistory(prev => [...prev, { role: "doctor", text }]);

    const currentRapport = eduRapportRef.current;
    const negotiationNote = (currentEduCount >= 2 && !negotiationTriggered)
      ? "\n[SYSTEM: 이번 응답에서 반드시 '목요일까지만 있다 오면 안 될까요?' 협상 시도를 포함하세요.]"
      : "";

    const contextMsg = `[edu_rapport: ${currentRapport}][edu_count: ${currentEduCount}]${negotiationNote}\n의사: ${text}`;
    const prevApiMsgs = apiMsgRef.current;
    const newApiMsgs = [...prevApiMsgs, { role: "user", content: contextMsg }];
    clearTimeout(talkTimerRef.current); setTalking(false);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 600, system: makeEduSystemPrompt(discoveredKeys.has("promotion")), messages: newApiMsgs }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error?.message || `HTTP ${res.status}`);
      const data = await res.json();
      const raw = data.content?.[0]?.text ?? "";
      if (!raw) throw new Error("빈 응답");

      let parsed = { emotion: "neutral", text: "...", rapport_change: 0, ending_signal: "none", e_score: null };
      try { const m = raw.match(/\{[\s\S]*\}/); parsed = JSON.parse(m ? m[0] : raw.replace(/```json|```/g, "").trim()); }
      catch { parsed = { ...parsed, text: raw.replace(/```json|```|\{.*\}/gs, "").trim().slice(0, 150) || "..." }; }

      apiMsgRef.current = [...newApiMsgs, { role: "assistant", content: raw }];

      const patientText = parsed.text || "...";
      if (!negotiationTriggered && (patientText.includes("목요일") || patientText.includes("심사"))) {
        setNegotiationTriggered(true);
      }

      // 점수 계산 (내부 전용)
      const pts = calcEduScore(parsed.e_score);
      setEduScore(p => p + pts);
      if (parsed.e_score) setEScoreLog(prev => [...prev, parsed.e_score]);

      const delta = typeof parsed.rapport_change === "number" ? parsed.rapport_change : 0;
      setEduRapport(prev => { const n = Math.max(0, Math.min(5, prev + delta)); eduRapportRef.current = n; return n; });
      setEmotion(parsed.emotion || "neutral");
      setTalking(true);
      talkTimerRef.current = setTimeout(() => setTalking(false), 2500);
      setHistory(prev => [...prev, { role: "patient", text: patientText, emotion: parsed.emotion }]);
      setLastPatientMessage(patientText);

      const sig = parsed.ending_signal || "none";
      if (sig !== "none") {
        setEnding(sig);
        if (!negotiationHandled && negotiationTriggered) {
          setNegotiationHandled(true);
          const eScore = parsed.e_score;
          const negotiationBonus = eScore && eScore.empathy === 2 && eScore.context_aware ? 15 : eScore && eScore.empathy === 1 ? 5 : sig === "ama" ? 0 : 5;
          setEduScore(p => p + negotiationBonus);
        }
        setTimeout(() => setPhase("result"), 3000);
      }
    } catch (err) {
      apiMsgRef.current = prevApiMsgs;
      setEduAskedCount(p => p - 1); eduAskedRef.current -= 1;
      setHistory(prev => [...prev, { role: "system", text: `⚠️ ${err.message} — 다시 시도해 주세요.` }]);
    }
    setLoading(false);
    inputRef.current?.focus();
  }, [loading, ending, negotiationTriggered, negotiationHandled]);

  const sendMessage = phase === "education" ? sendEduMessage : sendHistoryMessage;

  // ─────────────────────────────────────────────
  //  INTRO
  // ─────────────────────────────────────────────
  if (phase === "intro") return (
    <div style={{ minHeight: "100vh", background: "#f5f2ed", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Palatino Linotype', Palatino, Georgia, serif", color: "#4a3828", position: "relative", overflow: "hidden" }}>
      <style>{`
        @keyframes floatIn { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes overlayIn { from{opacity:0} to{opacity:1} }
        @keyframes panelIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadePrev { from{opacity:0} to{opacity:1} }
        .intro-cta:hover { background: #e8e0d0 !important; border-color: #a09070 !important; }
      `}</style>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(160,140,100,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(160,140,100,0.06) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div style={{ zIndex: 1, textAlign: "center", padding: "2rem", maxWidth: "500px", animation: "floatIn 0.8s ease both" }}>
        <div style={{ display: "inline-block", border: "1px solid #d0c8b0", padding: "0.3rem 1rem", fontSize: "0.6rem", letterSpacing: "0.5em", color: "#9a9070", marginBottom: "2.5rem" }}>Clinical Performance Examination</div>
        <div style={{ fontSize: "7rem", fontWeight: "300", color: "#8a7050", letterSpacing: "-0.04em", lineHeight: 0.9, marginBottom: "0.4rem" }}>CPX</div>
        <div style={{ fontSize: "0.75rem", letterSpacing: "0.8em", color: "#b8b0a0", marginBottom: "3rem" }}>Simulator</div>

        {/* 이전 결과 기억 — 지속성 */}
        {prevOutcome && (
          <div style={{ marginBottom: "1.5rem", animation: "fadePrev 1.2s ease 0.5s both", opacity: 0 }}>
            <div style={{ fontSize: "0.65rem", color: "#a09080", lineHeight: 2, fontStyle: "italic" }}>
              {prevOutcome.date} —{" "}
              {prevOutcome.ending === "ama"
                ? "김민준 씨는 나갔습니다."
                : prevOutcome.ending === "good"
                ? "김민준 씨는 남았습니다."
                : "김민준 씨는 마지못해 남았습니다."}
            </div>
            {prevOutcome.lastWords && (
              <div style={{ fontSize: "0.62rem", color: "#c0b8a8", fontStyle: "italic" }}>
                "{prevOutcome.lastWords}"
              </div>
            )}
          </div>
        )}

        <div style={{ background: "#faf8f4", border: "1px solid #e0dcd4", borderRadius: "6px", padding: "1.2rem 1.5rem", marginBottom: "1.5rem", textAlign: "left" }}>
          <div style={{ fontSize: "0.55rem", letterSpacing: "0.3em", color: "#a0988a", marginBottom: "0.8rem" }}>HOW TO PLAY</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {[
              { n: "01", text: "직접 질문을 입력해 병력을 청취하세요" },
              { n: "02", text: "3번 질문 후 감별진단 가설을 선택합니다" },
              { n: "03", text: "진단 후 환자에게 직접 설명하고 교육합니다" },
              { n: "04", text: "어떤 결말이든, 그것은 하나의 결말입니다" },
            ].map(s => (
              <div key={s.n} style={{ display: "flex", gap: "0.8rem", alignItems: "flex-start" }}>
                <span style={{ fontSize: "0.55rem", color: "#c0b090", letterSpacing: "0.1em", flexShrink: 0, marginTop: "1px" }}>{s.n}</span>
                <span style={{ fontSize: "0.75rem", color: "#6a5a48", lineHeight: 1.5 }}>{s.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "#fdf8ee", border: "1px solid #e8d8a0", borderRadius: "4px", padding: "0.7rem 1rem", marginBottom: "2rem", fontSize: "0.68rem", color: "#7a6030", lineHeight: 1.6 }}>
          오늘의 케이스: <strong>{CASE.subtitle}</strong>
        </div>
        <button className="intro-cta" onClick={() => setPhase("game")} style={{ background: "#f0ebe0", border: "1px solid #c8b890", color: "#7a6030", padding: "1rem 3.5rem", fontSize: "0.8rem", fontFamily: "inherit", letterSpacing: "0.35em", cursor: "pointer", transition: "all 0.2s", borderRadius: "4px" }}>
          진료실 입장
        </button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────
  //  TRANSITION — 진단 후 / 교육 전 서사 브릿지
  // ─────────────────────────────────────────────
  if (phase === "transition") {
    const knowsPromotion = discoveredKeys.has("promotion");
    const knowsProdromal = discoveredKeys.has("prodromal");

    // 알고 있는 것과 모르는 것에 따라 전환 텍스트가 달라진다
    const bridgeText = knowsPromotion
      ? `당신은 이미 알고 있습니다.\n\n그가 왜 3일을 버텼는지.\n\n이제 그에게 설명해야 합니다.\n그것을 알면서.`
      : knowsProdromal
      ? `3일 전부터 증상이 있었다는 것을 알았습니다.\n\n그런데 왜 3일을 버텼는지는\n아직 모릅니다.\n\n그에게 설명해야 합니다.`
      : `흉통이 있었습니다.\nNSTEMI입니다.\n\n당신은 이제 그에게 말해야 합니다.\n아직 모르는 것들이 있지만.`;

    const contextNote = knowsPromotion
      ? `그는 목요일 팀장 심사를 당신에게 털어놓았습니다.`
      : `그가 왜 왔는지 — 진짜 이유는 아직 모릅니다.`;

    return (
      <div style={{ minHeight: "100vh", background: "#0c0a14", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif", color: "#d8d0c0", padding: "2rem", position: "relative" }}>
        <style>{`
          @keyframes transIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
          @keyframes transLine { from{width:0} to{width:100%} }
          @keyframes transPulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        `}</style>

        {/* 배경 질감 */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 50% 40%, rgba(200,120,30,0.06) 0%, transparent 60%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: "360px", width: "100%", zIndex: 1 }}>
          {/* 헤더 */}
          <div style={{ fontSize: "0.48rem", letterSpacing: "0.6em", color: "#6a6050", marginBottom: "3rem", textAlign: "center", animation: "transIn 0.7s ease both" }}>
            DIAGNOSIS CONFIRMED
          </div>

          {/* 진단 */}
          <div style={{ fontSize: "1.1rem", fontWeight: "300", color: "#c0b090", marginBottom: "0.4rem", letterSpacing: "0.08em", animation: "transIn 0.7s ease 0.1s both", opacity: 0 }}>
            NSTEMI
          </div>
          <div style={{ height: "1px", background: "rgba(200,160,80,0.3)", marginBottom: "2.5rem", animation: "transLine 0.8s ease 0.3s both", width: 0 }} />

          {/* 브릿지 텍스트 */}
          <div style={{ fontSize: "0.88rem", color: "#a09880", lineHeight: 2.6, marginBottom: "2rem", whiteSpace: "pre-line", animation: "transIn 0.7s ease 0.5s both", opacity: 0 }}>
            {bridgeText}
          </div>

          {/* 컨텍스트 노트 */}
          <div style={{ fontSize: "0.65rem", color: knowsPromotion ? "#c07060" : "#7a7060", fontStyle: "italic", marginBottom: "3rem", borderLeft: `2px solid ${knowsPromotion ? "rgba(200,100,80,0.5)" : "rgba(120,110,80,0.3)"}`, paddingLeft: "0.9rem", animation: "transIn 0.7s ease 0.8s both", opacity: 0 }}>
            {contextNote}
          </div>

          {/* 계속 버튼 */}
          <div style={{ textAlign: "center", animation: "transIn 0.7s ease 1.1s both", opacity: 0 }}>
            <button
              onClick={() => setPhase("education")}
              style={{ background: "transparent", border: "1px solid rgba(200,160,80,0.4)", color: "#a09060", padding: "0.8rem 3rem", fontSize: "0.65rem", fontFamily: "inherit", letterSpacing: "0.4em", cursor: "pointer", borderRadius: "3px", transition: "all 0.2s" }}
              onMouseEnter={e => { e.target.style.borderColor = "rgba(200,160,80,0.7)"; e.target.style.color = "#c0b070"; }}
              onMouseLeave={e => { e.target.style.borderColor = "rgba(200,160,80,0.4)"; e.target.style.color = "#a09060"; }}
            >
              진료실로
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  //  RESULT — v8 완전 재설계: 서사 중심, 판정 없음
  // ─────────────────────────────────────────────
  if (phase === "result") {
    const endingConfig = {
      ama: {
        title: "그가 나갔습니다",
        narrative: `김민준 씨는 병원을 떠났습니다.\n\n목요일 심사장에 앉아 있을 겁니다.\n당신은 그가 어떻게 됐는지 모릅니다.`,
        subtext: "그의 선택이었습니다.",
        lineColor: "#c8b0a0",
      },
      neutral: {
        title: "그는 남았습니다",
        narrative: `김민준 씨는 입원에 동의했습니다.\n\n목요일 심사는 다음으로 미뤄졌습니다.\n15년이 사라졌습니다.`,
        subtext: "그는 이겼습니까, 졌습니까.",
        lineColor: "#b0b8c0",
      },
      good: {
        title: "그는 남았습니다",
        narrative: `김민준 씨가 입원에 동의했습니다.\n\n목요일 심사는 다음으로 미뤄졌습니다.\n살았지만 무언가는 죽었습니다.`,
        subtext: "그는 심사 결과를 묻고 싶어했습니다.",
        lineColor: "#a0b8a0",
      },
    }[ending] ?? {
      title: "—",
      narrative: "",
      subtext: "",
      lineColor: "#c0b8a8",
    };

    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #f8f6f2 0%, #ede9e2 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif", color: "#4a3828", padding: "2rem" }}>
        <style>{`
          @keyframes resultFadeIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
          @keyframes lineGrow { from{width:0} to{width:100%} }
        `}</style>
        <div style={{ maxWidth: "380px", width: "100%", animation: "resultFadeIn 1s ease both" }}>

          {/* 케이스 헤더 */}
          <div style={{ fontSize: "0.52rem", letterSpacing: "0.5em", color: "#b8b0a0", marginBottom: "3rem", textAlign: "center" }}>CASE 01</div>

          {/* 결말 제목 */}
          <div style={{ fontSize: "1.6rem", fontWeight: "300", color: "#4a3828", marginBottom: "0.5rem", letterSpacing: "0.03em" }}>
            {endingConfig.title}
          </div>

          {/* 구분선 — 애니메이션 */}
          <div style={{ height: "1px", background: endingConfig.lineColor, marginBottom: "2rem", animation: "lineGrow 1s ease 0.3s both", width: "0%" }} />

          {/* 서사 본문 */}
          <div style={{ fontSize: "0.85rem", color: "#6a5a48", lineHeight: 2.4, marginBottom: "1.8rem", whiteSpace: "pre-line" }}>
            {endingConfig.narrative}
          </div>

          {/* 소제목 */}
          <div style={{ fontSize: "0.65rem", color: "#a09880", fontStyle: "italic", marginBottom: "2.5rem", letterSpacing: "0.05em" }}>
            {endingConfig.subtext}
          </div>

          {/* 마지막 대사 */}
          {lastPatientMessage && (
            <div style={{ borderLeft: `2px solid ${endingConfig.lineColor}`, paddingLeft: "1rem", marginBottom: "2.5rem" }}>
              <div style={{ fontSize: "0.52rem", letterSpacing: "0.2em", color: "#b8b0a0", marginBottom: "0.4rem" }}>마지막 말</div>
              <div style={{ fontSize: "0.82rem", color: "#5a4838", fontStyle: "italic", lineHeight: 1.8 }}>
                "{lastPatientMessage}"
              </div>
            </div>
          )}

          {/* 이 만남에서 — 환자 서사 번역 */}
          {(() => {
            const narrativeSentences = generateNarrative(qScoreLog, eScoreLog, discoveredKeys);
            return narrativeSentences.length > 0 ? (
              <div style={{ borderLeft: `2px solid #d8d2c8`, paddingLeft: "1rem", marginBottom: "2rem" }}>
                <div style={{ fontSize: "0.52rem", letterSpacing: "0.2em", color: "#b8b0a0", marginBottom: "0.6rem" }}>이 만남에서</div>
                {narrativeSentences.map((s, i) => (
                  <div key={i} style={{ fontSize: "0.78rem", color: "#6a5a48", lineHeight: 2, fontStyle: i === narrativeSentences.length - 1 ? "italic" : "normal" }}>
                    {s}
                  </div>
                ))}
              </div>
            ) : null;
          })()}

          {/* 당신은 — 의사 서사 (1인칭) */}
          {(() => {
            const doctorLines = generateDoctorNarrative(qScoreLog, eScoreLog, discoveredKeys, ending);
            return doctorLines.length > 0 ? (
              <div style={{ borderLeft: `2px solid ${endingConfig.lineColor}`, paddingLeft: "1rem", marginBottom: "2.5rem" }}>
                <div style={{ fontSize: "0.52rem", letterSpacing: "0.2em", color: "#b8b0a0", marginBottom: "0.6rem" }}>당신은</div>
                {doctorLines.map((s, i) => (
                  <div key={i} style={{ fontSize: "0.75rem", color: "#7a6858", lineHeight: 2.1 }}>
                    {s}
                  </div>
                ))}
              </div>
            ) : null;
          })()}

          {/* 발견한 사실 — 판정 없이 */}
          <div style={{ background: "#faf8f4", border: "1px solid #e8e4dc", borderRadius: "4px", padding: "1rem 1.1rem", marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.52rem", letterSpacing: "0.2em", color: "#b8b0a0", marginBottom: "0.8rem" }}>당신이 알아낸 것</div>
            {CASE.keyPoints.map(kp => {
              const found = discoveredKeys.has(kp.key) || (kp.key === "chest" || kp.key === "riskfactor");
              const isSecret = kp.key === "prodromal" || kp.key === "promotion";
              return (
                <div key={kp.key} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", marginBottom: "0.45rem" }}>
                  <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: found ? "#9a8a6a" : "#d0c8bc", flexShrink: 0, marginTop: "5px" }} />
                  <span style={{ fontSize: "0.68rem", color: found ? "#5a4838" : "#b8b0a0", lineHeight: 1.5 }}>
                    {isSecret && !found ? <em>알아내지 못한 사실이 있습니다</em> : kp.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 진단 — 조용하게 */}
          <div style={{ fontSize: "0.62rem", color: "#a09880", marginBottom: "3rem", lineHeight: 1.8, textAlign: "center" }}>
            {CASE.dx}
          </div>

          {/* 재시작 */}
          <div style={{ textAlign: "center" }}>
            <button onClick={() => setPhase("intro")} style={{ background: "transparent", border: "1px solid #c8c0b0", color: "#8a7a60", padding: "0.75rem 2.8rem", fontSize: "0.68rem", fontFamily: "inherit", letterSpacing: "0.35em", cursor: "pointer", borderRadius: "3px", transition: "all 0.2s" }}>
              다시
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  //  GAME / EDUCATION 레이아웃 — v10: Visual Novel Style
  // ─────────────────────────────────────────────
  const isEduPhase = phase === "education";
  const lastPatientMsg = [...history].reverse().find(m => m.role === "patient" || m.role === "system");

  return (
    <div style={{
      height: "100vh",
      position: "relative",
      overflow: "hidden",
      fontFamily: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif",
      color: "#2a2a3a",
    }}>
      <style>{`
        @keyframes breathe { 0%,100%{transform:scale(1)} 50%{transform:scale(1.006)} }
        @keyframes talkBounce { 0%,100%{transform:translateY(0)} 33%{transform:translateY(-3px)} 66%{transform:translateY(2px)} }
        @keyframes msgIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes dotBlink { 0%,100%{opacity:0.3} 50%{opacity:1} }
        @keyframes pulse2 { 0%,100%{opacity:0.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.25)} }
        @keyframes overlayIn { from{opacity:0} to{opacity:1} }
        @keyframes panelIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes cardIn { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
        @keyframes cardInRight { from{opacity:0;transform:translateX(10px)} to{opacity:1;transform:translateX(0)} }
        @keyframes phoneWiggle { 0%,100%{transform:rotate(-2deg)} 50%{transform:rotate(2deg)} }
        @keyframes hypothesisPulse { 0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,0.5)} 50%{box-shadow:0 0 0 8px rgba(251,191,36,0)} }
        @keyframes dialogSlideUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:2px}
        .send-btn:hover:not(:disabled){background:#4a80a8 !important}
        .vn-input::placeholder{color:rgba(255,255,255,0.35)}
        .card-glass{transition:transform 0.2s,box-shadow 0.2s}
        .card-glass:hover{transform:translateY(-1px);box-shadow:0 8px 32px rgba(0,0,0,0.22) !important}
      `}</style>

      {/* ── BACKGROUND SCENE (full viewport) ── */}
      <div style={{
        position: "absolute", inset: 0,
        animation: talking ? "talkBounce 0.35s ease-in-out infinite" : "breathe 6s ease-in-out infinite",
      }}>
        <ClinicScene
          emotion={emotion} talking={talking} skin={patient.skin} shirt={patient.shirt}
          emotionColor={emotionMeta.color} phoneCheck={!isEduPhase && phoneCheck}
        />
      </div>

      {/* ── VIGNETTE OVERLAY ── */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "linear-gradient(180deg, rgba(12,10,20,0.42) 0%, transparent 28%, transparent 52%, rgba(8,6,16,0.80) 100%)",
      }} />

      {/* ── TOP BAR ── */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 44,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", letterSpacing: "0.12em" }}>CPX</span>
          <span style={{ width: 1, height: 12, background: "rgba(255,255,255,0.25)" }} />
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em" }}>{CASE.title}</span>
          {isEduPhase
            ? <span style={{ fontSize: 11, color: "#fbbf24", fontWeight: 700, letterSpacing: "0.03em" }}>진단 전달 & 교육</span>
            : <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>{CASE.subtitle}</span>
          }
        </div>
        <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
          {!isEduPhase && (
            hypothesis ? (
              <div
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 11px", background: `${HYPOTHESES[hypothesis].color}25`, border: `1px solid ${HYPOTHESES[hypothesis].color}60`, borderRadius: 20, cursor: "pointer", backdropFilter: "blur(8px)" }}
                onClick={() => setShowHypothesisModal(true)}
              >
                <span style={{ fontSize: 11 }}>{HYPOTHESES[hypothesis].icon}</span>
                <span style={{ fontSize: 10, color: HYPOTHESES[hypothesis].color, fontWeight: 700 }}>{HYPOTHESES[hypothesis].sublabel}</span>
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginLeft: 2 }}>변경</span>
              </div>
            ) : askedCount >= 3 ? (
              <button onClick={() => setShowHypothesisModal(true)} style={{ padding: "3px 12px", background: "rgba(251,191,36,0.18)", border: "1px solid rgba(251,191,36,0.55)", borderRadius: 20, fontFamily: "inherit", fontSize: 10, color: "#fbbf24", cursor: "pointer", animation: "hypothesisPulse 2s infinite" }}>⚡ 가설 선택</button>
            ) : (
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>질문 {3 - askedCount}개 후 가설 선택</span>
            )
          )}
          {isEduPhase && ending && (
            <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", fontStyle: "italic" }}>
              {ending === "ama" ? "그가 나갔습니다" : "그는 남았습니다"}
            </span>
          )}
          <button onClick={() => setShowTranscript(p => !p)} style={{ background: showTranscript ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.18)", color: "rgba(255,255,255,0.75)", padding: "4px 10px", fontFamily: "inherit", fontSize: 10, cursor: "pointer", borderRadius: 7, backdropFilter: "blur(8px)" }}>📋 대본</button>
        </div>
      </div>

      {/* ── PATIENT CARD (top-left) ── */}
      <div className="card-glass" style={{
        position: "absolute", top: 56, left: 16,
        background: "rgba(255,255,255,0.93)", borderRadius: 14, padding: "12px 14px",
        minWidth: 176, backdropFilter: "blur(20px)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.9)",
        animation: "cardIn 0.4s ease both",
        border: "1px solid rgba(255,255,255,0.6)",
      }}>
        <div style={{ fontSize: 8, letterSpacing: "0.32em", color: "#aaa", marginBottom: 9, fontWeight: 700 }}>PATIENT</div>
        <div style={{ display: "flex", gap: 9, alignItems: "center", marginBottom: 9 }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", background: `linear-gradient(135deg, ${patient.skin}ee, ${patient.skin}99)`, border: "2px solid rgba(200,170,130,0.35)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🧑</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1628", lineHeight: 1.2 }}>{patient.name}</div>
            <div style={{ fontSize: 11, color: "#999", marginTop: 2 }}>{patient.age}세 · {patient.sex}성</div>
          </div>
        </div>
        <div style={{ fontSize: 11, color: "#c04838", background: "rgba(255,80,60,0.07)", borderRadius: 8, padding: "5px 9px", fontStyle: "italic", lineHeight: 1.55, marginBottom: 9, border: "1px solid rgba(200,60,40,0.12)" }}>
          "{patient.cc}"
        </div>
        <RapportBar
          level={isEduPhase ? eduRapport : rapportLevel}
          label={isEduPhase ? (eduRapport >= 3 ? "신뢰 회복" : eduRapport >= 1 ? "경계 중" : "다시 닫힘") : undefined}
        />
        {/* 질문 공명 — 병력 청취 중 마지막 질문 유형 피드백 */}
        {!isEduPhase && lastResonance && (() => {
          const resonanceMeta = {
            empathy:  { label: "마음을 물었습니다", color: "#78c878", bg: "rgba(80,180,80,0.1)", border: "rgba(80,180,80,0.25)" },
            clinical: { label: "증상을 물었습니다",  color: "#7aa8c8", bg: "rgba(80,140,200,0.1)", border: "rgba(80,140,200,0.2)" },
            redundant: { label: "이미 물은 것입니다", color: "#c87070", bg: "rgba(200,80,80,0.1)", border: "rgba(200,80,80,0.25)" },
          }[lastResonance];
          return (
            <div style={{ marginTop: 6, fontSize: 10, color: resonanceMeta.color, background: resonanceMeta.bg, border: `1px solid ${resonanceMeta.border}`, borderRadius: 8, padding: "3px 9px", animation: "msgIn 0.3s ease", transition: "opacity 0.5s" }}>
              {resonanceMeta.label}
            </div>
          );
        })()}
        {!isEduPhase && phoneCheck && (
          <div style={{ marginTop: 7, display: "flex", alignItems: "center", gap: 5, background: "rgba(255,220,100,0.15)", borderRadius: 8, padding: "4px 9px", border: "1px solid rgba(200,170,60,0.25)" }}>
            <span style={{ fontSize: 12, animation: "phoneWiggle 0.8s ease-in-out infinite" }}>📱</span>
            <span style={{ fontSize: 10, color: "#92660a" }}>핸드폰 확인 중</span>
          </div>
        )}
        {isEduPhase && negotiationTriggered && (
          <div style={{ marginTop: 7, fontSize: 10, color: "#c87820", background: "rgba(200,120,32,0.1)", borderRadius: 8, padding: "4px 9px", border: "1px solid rgba(200,120,32,0.25)", fontWeight: 600 }}>
            ⚡ 목요일 협상 등장
          </div>
        )}
      </div>

      {/* ── STATUS CARD (top-right) ── */}
      <div className="card-glass" style={{
        position: "absolute", top: 56, right: 16,
        background: "rgba(255,255,255,0.93)", borderRadius: 14, padding: "12px 14px",
        minWidth: 158, backdropFilter: "blur(20px)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.9)",
        animation: "cardInRight 0.4s ease both",
        border: "1px solid rgba(255,255,255,0.6)",
      }}>
        <div style={{ fontSize: 8, letterSpacing: "0.32em", color: "#aaa", marginBottom: 9, fontWeight: 700 }}>STATUS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 9 }}>
          {Object.entries(patient.vitals).map(([k, v]) => {
            const isAbnormal = (k === "BP" && parseInt(v) > 140) || (k === "HR" && parseInt(v) > 100) || (k === "SpO2" && parseInt(v) < 97);
            return (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 8px", borderRadius: 7, background: isAbnormal ? "rgba(220,60,40,0.07)" : "rgba(0,0,0,0.04)", border: `1px solid ${isAbnormal ? "rgba(200,60,40,0.18)" : "rgba(0,0,0,0.06)"}` }}>
                <span style={{ fontSize: 10, color: "#999", fontWeight: 600 }}>{k}</span>
                <span style={{ fontSize: 12, color: isAbnormal ? "#c04838" : "#2a2a3a", fontWeight: isAbnormal ? 800 : 600 }}>{v}</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, background: `${emotionMeta.color}18`, border: `1px solid ${emotionMeta.color}35`, borderRadius: 20, padding: "5px 11px" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: emotionMeta.color, display: "block", flexShrink: 0, animation: "pulse2 2s infinite" }} />
          <span style={{ fontSize: 11, color: emotionMeta.color, fontWeight: 700 }}>{emotionMeta.label}</span>
        </div>
      </div>

      {/* ── KEY POINTS PANEL (left side, mid-height) ── */}
      {!isEduPhase && (
        <div className="card-glass" style={{
          position: "absolute", left: 16,
          top: "50%", transform: "translateY(-50%)",
          background: "rgba(255,255,255,0.88)", borderRadius: 12, padding: "11px 13px",
          backdropFilter: "blur(16px)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.14)",
          border: "1px solid rgba(255,255,255,0.55)",
          minWidth: 124,
        }}>
          <div style={{ fontSize: 8, letterSpacing: "0.28em", color: "#aaa", marginBottom: 9, fontWeight: 700 }}>탐색 포인트</div>
          {CASE.keyPoints.map(kp => {
            const found = discoveredKeys.has(kp.key);
            const isSecret = kp.key === "prodromal" || kp.key === "promotion";
            return (
              <div key={kp.key} style={{ display: "flex", gap: 7, alignItems: "center", marginBottom: 7 }}>
                <div style={{ width: 14, height: 14, borderRadius: 4, flexShrink: 0, background: found ? (kp.key === "promotion" ? "#c07070" : "#e2a84b") : "transparent", border: `1.5px solid ${found ? (kp.key === "promotion" ? "#c07070" : "#e2a84b") : "#ddd"}`, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s" }}>
                  {found && <span style={{ fontSize: 8, color: "white", lineHeight: 1 }}>✓</span>}
                </div>
                <span style={{ fontSize: 10, color: found ? "#3a2010" : isSecret ? "#c8a860" : "#999", fontStyle: isSecret && !found ? "italic" : "normal", lineHeight: 1.3 }}>
                  {isSecret && !found ? "???" : kp.label}
                </span>
              </div>
            );
          })}
          {discoveredKeys.size > 0 && (
            <div style={{ marginTop: 7, borderTop: "1px solid rgba(0,0,0,0.07)", paddingTop: 7 }}>
              {[...discoveredKeys].map(key => {
                const r = CASE.reveals[key];
                return r ? <div key={key} style={{ fontSize: 9, color: r.color, borderLeft: `2px solid ${r.color}`, paddingLeft: 5, marginBottom: 3, lineHeight: 1.45 }}>{r.title}</div> : null;
              })}
            </div>
          )}
        </div>
      )}

      {/* ── DIAGNOSIS PANEL (right side, mid-height) ── */}
      {!isEduPhase && (
        <div className="card-glass" style={{
          position: "absolute", right: 16,
          top: "50%", transform: "translateY(-50%)",
          background: "rgba(255,255,255,0.88)", borderRadius: 12, padding: "11px 13px",
          backdropFilter: "blur(16px)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.14)",
          border: "1px solid rgba(255,255,255,0.55)",
          minWidth: 136,
        }}>
          <div style={{ fontSize: 8, letterSpacing: "0.28em", color: "#aaa", marginBottom: 9, fontWeight: 700 }}>DIAGNOSIS</div>
          {!showDxPanel && (
            askedCount >= 5 && hypothesis ? (
              <button onClick={() => setShowDxPanel(true)} style={{ width: "100%", background: "rgba(230,180,80,0.12)", border: "1px solid rgba(200,160,60,0.4)", color: "#8a6a20", padding: "7px 10px", fontSize: 11, fontFamily: "inherit", cursor: "pointer", borderRadius: 8, fontWeight: 600 }}>진단 내리기 →</button>
            ) : (
              <div style={{ fontSize: 10, color: "#bbb", lineHeight: 1.9 }}>
                {!hypothesis ? "가설 선택 후 " : ""}{askedCount < 5 ? `질문 ${5 - askedCount}개 더 ` : ""}<span style={{ color: "#c87820", fontWeight: 600 }}>진단 가능</span>
              </div>
            )
          )}
          {showDxPanel && !dxSubmitted && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontSize: 9, color: "#aaa", fontWeight: 600, letterSpacing: "0.15em" }}>진단명 입력</div>
              <input value={userDx} onChange={e => setUserDx(e.target.value)} onKeyDown={e => { if (e.key === "Enter") submitDx(); }} placeholder="예: 심근경색" autoFocus
                style={{ background: "#fff", border: "1px solid #ddd", color: "#2a1818", padding: "5px 9px", fontFamily: "inherit", fontSize: 12, outline: "none", borderRadius: 7, width: "100%", boxSizing: "border-box" }} />
              <button onClick={submitDx} style={{ background: "rgba(230,180,80,0.12)", border: "1px solid rgba(200,160,60,0.4)", color: "#8a6a20", padding: "6px", fontFamily: "inherit", cursor: "pointer", fontSize: 11, borderRadius: 7, fontWeight: 600 }}>제출</button>
            </div>
          )}
          {showDxPanel && dxSubmitted && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontSize: 11, color: dxCorrect ? "#38a047" : "#c04838", fontWeight: 700 }}>
                {dxCorrect ? "✓ 정답" : "✗ 오답"}
              </div>
              <div style={{ fontSize: 10, color: "#888" }}>{userDx}</div>
              <button onClick={() => setPhase("transition")} style={{ background: "#c87820", border: "none", color: "white", padding: "7px 10px", fontFamily: "inherit", cursor: "pointer", fontSize: 11, borderRadius: 8, marginTop: 2, fontWeight: 600 }}>
                환자에게 설명 →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── EDU CONTEXT PANEL (right, edu phase) ── */}
      {isEduPhase && (
        <div className="card-glass" style={{
          position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)",
          background: "rgba(255,255,255,0.88)", borderRadius: 12, padding: "11px 13px",
          backdropFilter: "blur(16px)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.14)",
          border: "1px solid rgba(255,255,255,0.55)",
          maxWidth: 158,
        }}>
          <div style={{ fontSize: 8, letterSpacing: "0.28em", color: "#aaa", marginBottom: 9, fontWeight: 700 }}>지금 이 순간</div>
          <div style={{ fontSize: 11, color: "#5a4848", lineHeight: 1.8, marginBottom: 9 }}>
            {negotiationTriggered
              ? <><strong style={{ color: "#c87820" }}>목요일 협상이<br />등장했습니다</strong><br /><span style={{ fontSize: 10, color: "#888" }}>그의 15년을<br />어떻게 다루시겠습니까</span></>
              : <span style={{ fontSize: 10, color: "#888" }}>환자가 진단을 받아들이는 과정입니다</span>}
          </div>
          <div style={{ borderTop: "1px solid rgba(0,0,0,0.07)", paddingTop: 8 }}>
            {[
              { label: "그가 나간다", color: "#d06060" },
              { label: "마지못해 남는다", color: "#c8a848" },
              { label: "신뢰하고 남는다", color: "#50a860" },
            ].map((e, i) => (
              <div key={i} style={{ fontSize: 10, color: e.color, marginBottom: 5, display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: e.color, flexShrink: 0 }} />
                {e.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── HINT PANEL (floating, above dialogue box) ── */}
      {!isEduPhase && hintOpen && (
        <div style={{
          position: "absolute", bottom: 138, left: 16, right: 16, zIndex: 30,
          background: "rgba(255,255,255,0.97)", borderRadius: 12,
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.22)",
          border: "1px solid rgba(255,255,255,0.7)",
          maxHeight: 230, overflow: "hidden",
          animation: "panelIn 0.25s ease",
        }}>
          <div style={{ maxHeight: 230, overflowY: "auto", padding: "10px 13px" }}>
            <HintPanel
              hypothesis={hypothesis}
              usedCategoryHints={usedCategoryHints}
              usedQuestionHints={usedQuestionHints}
              onCategoryView={handleCategoryView}
              onQuestionUse={handleQuestionView}
            />
          </div>
        </div>
      )}

      {/* ── HYPOTHESIS BANNER ── */}
      {!isEduPhase && askedCount >= 3 && !hypothesis && (
        <div style={{
          position: "absolute", bottom: 148, left: "50%", transform: "translateX(-50%)",
          background: "rgba(255,240,200,0.92)", border: "1px solid rgba(220,180,60,0.55)",
          borderRadius: 10, padding: "8px 16px",
          display: "flex", alignItems: "center", gap: 10,
          animation: "panelIn 0.4s ease", zIndex: 10,
          backdropFilter: "blur(10px)", whiteSpace: "nowrap",
          boxShadow: "0 4px 20px rgba(200,160,40,0.2)",
        }}>
          <span style={{ fontSize: 12, color: "#8a6020", fontWeight: 600 }}>기본 정보가 모였습니다. 감별진단 가설을 세워보세요.</span>
          <button onClick={() => setShowHypothesisModal(true)} style={{ background: "#e8a840", border: "none", borderRadius: 8, color: "white", padding: "5px 12px", fontFamily: "inherit", fontSize: 11, cursor: "pointer", fontWeight: 700 }}>가설 선택 →</button>
        </div>
      )}

      {/* ── EDU PHASE BANNER ── */}
      {isEduPhase && (
        <div style={{
          position: "absolute", bottom: 148, left: "50%", transform: "translateX(-50%)",
          background: "rgba(255,240,200,0.9)", border: "1px solid rgba(200,160,40,0.4)",
          borderRadius: 10, padding: "6px 14px", fontSize: 11, color: "#8a6020",
          animation: "panelIn 0.4s ease", whiteSpace: "nowrap",
          backdropFilter: "blur(10px)", fontWeight: 600,
          boxShadow: "0 4px 16px rgba(200,160,40,0.15)",
        }}>
          진단 전달 단계 — 환자가 납득하지 않으면 나갑니다
        </div>
      )}

      {/* ── BOTTOM DIALOGUE BOX ── */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        background: "rgba(12,10,20,0.88)",
        backdropFilter: "blur(18px)",
        borderTop: "1px solid rgba(255,255,255,0.1)",
        animation: "dialogSlideUp 0.4s ease",
      }}>
        {/* Speech area */}
        <div style={{ padding: "14px 20px 8px", minHeight: 52, display: "flex", gap: 12, alignItems: "flex-start" }}>
          {(() => {
            if (!lastPatientMsg && !loading) {
              // 교육 단계 시작 — 환자가 아직 아무것도 듣지 못한 상태
              if (isEduPhase) return (
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontStyle: "italic", paddingTop: 4, lineHeight: 1.7 }}>
                  {patient.name} 씨가 결과를 기다리고 있습니다.<br />
                  <span style={{ color: "rgba(226,168,75,0.7)", fontSize: 11 }}>첫 발화로 진단을 전달하세요.</span>
                </span>
              );
              return (
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", fontStyle: "italic", paddingTop: 4 }}>잠시 후 환자가 입장합니다...</span>
              );
            }
            const isError = lastPatientMsg?.role === "system";
            return (
              <>
                <div style={{ flexShrink: 0, paddingTop: 2 }}>
                  <span style={{ fontSize: 11, color: isError ? "#f07060" : "#e2a84b", fontWeight: 700 }}>
                    {isError ? "⚠️ 시스템" : patient.name}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  {loading
                    ? <span style={{ display: "inline-flex", gap: 4, alignItems: "center", paddingTop: 4 }}>
                        {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#e2a84b", display: "block", animation: `dotBlink 1.2s ${i*0.2}s infinite` }} />)}
                      </span>
                    : <span style={{ fontSize: 14, color: isError ? "#f09080" : "#f0ece8", lineHeight: 1.7 }}>
                        {isError ? lastPatientMsg.text : `"${lastPatientMsg.text}"`}
                      </span>
                  }
                </div>
              </>
            );
          })()}
        </div>

        {/* Controls row */}
        <div style={{ padding: "6px 16px 16px", display: "flex", gap: 8, alignItems: "center" }}>
          {!isEduPhase && (
            <button onClick={() => setHintOpen(p => !p)} style={{ background: hintOpen ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.07)", border: `1px solid ${hintOpen ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.14)"}`, color: hintOpen ? "#fff" : "rgba(255,255,255,0.65)", padding: "7px 11px", fontFamily: "inherit", fontSize: 11, cursor: "pointer", borderRadius: 8, flexShrink: 0, transition: "all 0.15s" }}>💡 힌트</button>
          )}
          {isEduPhase && ending ? (
            <div style={{ flex: 1, textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.4)", padding: "4px 0", fontStyle: "italic" }}>결과 화면으로 이동 중...</div>
          ) : (
            <>
              <input
                ref={inputRef} value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
                placeholder={isEduPhase ? "환자에게 설명하세요..." : "환자에게 질문하세요..."}
                disabled={loading || (isEduPhase && !!ending)}
                className="vn-input"
                style={{ flex: 1, background: "rgba(255,255,255,0.09)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 10, outline: "none", color: "#fff", fontFamily: "inherit", fontSize: 13, padding: "7px 13px", caretColor: "#e2a84b" }}
              />
              <button className="send-btn" onClick={() => sendMessage(input)} disabled={loading || !input.trim() || (isEduPhase && !!ending)}
                style={{ background: "#3a6888", border: "none", color: "white", padding: "7px 18px", fontFamily: "inherit", fontSize: 12, cursor: "pointer", borderRadius: 10, opacity: loading || !input.trim() ? 0.38 : 1, letterSpacing: "0.05em", flexShrink: 0, transition: "background 0.15s", fontWeight: 600 }}>
                전달
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── TRANSCRIPT OVERLAY ── */}
      {showTranscript && (
        <div onClick={() => setShowTranscript(false)} style={{ position: "fixed", inset: 0, background: "rgba(8,6,16,0.82)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)", animation: "overlayIn 0.2s ease" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#17142a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16, width: 540, maxHeight: "75vh", display: "flex", flexDirection: "column", boxShadow: "0 20px 80px rgba(0,0,0,0.5)", animation: "panelIn 0.25s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", letterSpacing: "0.08em", fontWeight: 600 }}>전체 대화 기록</span>
              <button onClick={() => setShowTranscript(false)} style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 16, color: "rgba(255,255,255,0.4)" }}>✕</button>
            </div>
            <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "14px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
              {history.length === 0 && <div style={{ textAlign: "center", color: "rgba(255,255,255,0.25)", fontSize: 12, paddingTop: "2rem" }}>아직 대화가 없습니다</div>}
              {history.map((msg, i) => {
                if (msg.role === "divider") return <div key={i} style={{ textAlign: "center", fontSize: 10, color: "rgba(255,255,255,0.25)", padding: "4px 0", borderTop: "1px dashed rgba(255,255,255,0.1)", borderBottom: "1px dashed rgba(255,255,255,0.1)", letterSpacing: "0.15em" }}>{msg.text}</div>;
                if (msg.role === "system") return <div key={i} style={{ textAlign: "center", fontSize: 11, color: "#f08080" }}>{msg.text}</div>;
                const isDoctor = msg.role === "doctor";
                const em = EMOTION_META[msg.emotion] || EMOTION_META.neutral;
                return (
                  <div key={i} style={{ display: "flex", flexDirection: isDoctor ? "row-reverse" : "row", gap: 8, animation: "msgIn 0.2s ease both" }}>
                    <div style={{ width: 28, height: 28, flexShrink: 0, borderRadius: "50%", background: isDoctor ? "rgba(70,130,180,0.28)" : "rgba(200,140,70,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: isDoctor ? "#80bce0" : "#e2a84b", border: `1px solid ${isDoctor ? "rgba(80,150,200,0.35)" : "rgba(220,160,70,0.35)"}`, marginTop: 2, flexShrink: 0 }}>
                      {isDoctor ? "의" : "환"}
                    </div>
                    <div style={{ maxWidth: "72%" }}>
                      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 3, textAlign: isDoctor ? "right" : "left", display: "flex", gap: 6, justifyContent: isDoctor ? "flex-end" : "flex-start", flexWrap: "wrap" }}>
                        <span>{isDoctor ? "나 (의사)" : patient.name}</span>
                        {!isDoctor && msg.emotion && <span style={{ color: em.color }}>· {em.label}</span>}
                      </div>
                      <div style={{ background: isDoctor ? "rgba(50,90,130,0.35)" : "rgba(60,40,18,0.4)", border: `1px solid ${isDoctor ? "rgba(80,140,190,0.28)" : "rgba(200,140,70,0.28)"}`, padding: "8px 12px", fontSize: 12, lineHeight: 1.65, color: isDoctor ? "#c0ddf0" : "#f0e8d0", borderRadius: isDoctor ? "10px 3px 10px 10px" : "3px 10px 10px 10px" }}>
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showHypothesisModal && <HypothesisModal onSelect={handleHypothesisSelect} />}
      {activeDiscovery && <DiscoveryFlash discovery={activeDiscovery} onDone={() => setActiveDiscovery(null)} />}
    </div>
  );
}
