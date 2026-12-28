/* GUIIN · 우리 아이 기질 v1 — 2026-12-10
 * 부모가 아이 생년월일을 넣으면 기존 사주 엔진(GuiinSaju.calculate)으로 계산해 기질을 쉬운 말로 보여 준다.
 * - 무료: 타고난 기질, 강점 3가지, 이럴 때 칭찬해 주세요, 공유 카드
 * - 990원(KID_TEMPERAMENT, 이용권 kid_temperament): 공부 스타일(집중·숙제)·지금 나이에 챙길 것·예민할 때 진정 3단계·잘 통하는 말/피할 말·
 *   친구 관계·재능 활동·진로 방향·기운의 균형·사주의 별·부모님께 한마디 (12/10 상세판, AI 없이 정해진 문장)
 *   서버 /health 의 kidReportReady:true 일 때만 결제 버튼을 보인다(상품 줄이 DB에 없으면 버튼 없음).
 * - 사주 계산 로직은 바꾸지 않는다. 아이 생년월일은 무료 화면에서는 서버로 보내지 않는다(결제할 때만 명식 키를 만든다).
 * - 아이를 단정하지 않는다: 모든 문장은 '경향'과 '부모가 해 볼 일'로 쓴다. */
(function(root){
'use strict';
var KEY='guiin_kid_last_v1',RULE='paid-lifetime-resource-v1';
var HJ={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계'};
var EL_COLOR={목:'#3f8f5a',화:'#d4553a',토:'#b8862b',금:'#7c828c',수:'#2f6fa8'};

/* 일간별 아이 기질 */
var DM={
 갑:{img:'gap',el:'목',ani:'청설모',type:'곧게 자라는 새싹형',one:'하고 싶은 게 생기면 끝까지 밀고 나가는 아이',
  temper:'한번 마음먹은 일은 누가 말려도 해 보려는 힘이 있어요. 칭찬보다 "네가 정해 봐"라는 말에 더 신이 나고, 자기 몫이 생기면 책임감도 커져요. 대신 억지로 방향을 꺾으면 고집으로 버틸 수 있어요.',
  strong:'스스로 목표를 세우고 밀고 나가는 힘',praise:'결과보다 "끝까지 해낸 것"을 콕 집어 칭찬해 주세요. "네가 정한 대로 해냈네"가 가장 잘 통해요.',
  stress:'자기 방식이 막히면 말수가 줄고 고집이 세져요. 이때는 정답을 알려 주기보다 고를 수 있는 길을 두세 개 보여 주세요.',
  friend:'무리에서 앞장서는 역할을 자주 맡아요. 친구가 자기 뜻을 안 따라 주면 서운해할 수 있어서, "친구는 어떻게 하고 싶대?"를 물어보는 연습이 도움이 돼요.'},
 을:{img:'eul',el:'목',ani:'달팽이',type:'둘레를 살피는 덩굴형',one:'분위기를 금방 읽고 맞춰 주는 아이',
  temper:'처음 가는 곳에서는 조금 지켜본 뒤 움직여요. 주변 사람 기분을 빨리 알아채서 눈치가 빠르다는 말을 듣고, 친한 사람이 곁에 있을 때 훨씬 대담해져요.',
  strong:'사람과 분위기를 읽는 섬세한 감각',praise:'"친구 마음을 알아챘구나"처럼 배려한 순간을 짚어 주세요. 자기가 한 행동이 누군가에게 닿았다는 걸 알면 자신감이 커져요.',
  stress:'싫어도 싫다고 말을 못 하고 참다가 한꺼번에 울음이 터질 수 있어요. 평소에 "싫은 건 말해도 돼"를 자주 들려주세요.',
  friend:'한두 명과 깊게 친해지는 편이에요. 단짝이 생기면 안정되고, 단짝과 틀어지면 오래 마음에 담아 둬요.'},
 병:{img:'byeong',el:'화',ani:'병아리',type:'환하게 비추는 햇살형',one:'어디서든 분위기를 밝히는 아이',
  temper:'기분이 얼굴에 바로 드러나고, 좋아하는 일엔 온몸으로 반응해요. 사람들 앞에 서는 걸 겁내지 않고 칭찬을 받으면 더 크게 피어나요. 대신 관심이 금방 옮겨 가서 마무리가 약할 수 있어요.',
  strong:'사람들 앞에서 자기를 표현하는 용기',praise:'발표하거나 먼저 손든 순간을 크게 칭찬해 주세요. 그다음엔 "마지막까지 정리한 것"도 같이 칭찬해서 끝맺는 힘을 키워 주세요.',
  stress:'관심을 못 받는다고 느끼면 일부러 더 크게 행동하거나 떼를 써요. 짧게라도 눈을 맞추고 이야기를 들어 주는 시간이 가장 빨리 진정시켜요.',
  friend:'친구를 쉽게 사귀고 무리를 즐거워해요. 여러 친구와 두루 어울리지만, 서운한 말을 들으면 크게 상처받을 수 있어요.'},
 정:{img:'jeong',el:'화',ani:'반딧불이',type:'은은하게 빛나는 촛불형',one:'좋아하는 것에 조용히 깊게 빠지는 아이',
  temper:'겉으로는 차분해 보여도 속에 하고 싶은 게 많아요. 좋아하는 것 하나에 오래 집중하고, 가까운 사람을 세심하게 챙겨요. 마음에 상처가 나면 말 대신 혼자 삭이는 편이에요.',
  strong:'한 가지에 오래 몰입하는 집중력',praise:'"이걸 이렇게 오래 했어?"처럼 몰입한 시간을 알아봐 주세요. 결과물을 보여 줄 때 진지하게 봐 주는 것만으로도 큰 힘이 돼요.',
  stress:'속상한 걸 말로 안 하고 표정이 굳어요. "무슨 일 있어?"보다 같이 걷거나 그림 그리면서 옆에 있어 주면 먼저 이야기를 꺼내요.',
  friend:'마음 맞는 친구 몇 명과 오래 가요. 친구를 잘 챙기지만 그만큼 돌려받지 못하면 혼자 서운해해요.'},
 무:{img:'mu',el:'토',ani:'어린 곰',type:'든든하게 버티는 산형',one:'느긋하지만 한번 맡으면 묵직하게 해내는 아이',
  temper:'서두르지 않고 자기 속도로 움직여요. 낯선 변화엔 시간이 걸리지만, 익숙해지면 누구보다 꾸준해요. 친구들이 기대는 든든한 아이로 자라기 쉬워요.',
  strong:'흔들리지 않고 꾸준히 해내는 힘',praise:'"매일 했구나"처럼 꾸준함을 칭찬해 주세요. 빨리 한 것보다 오래 지킨 것을 알아주면 더 단단해져요.',
  stress:'갑자기 계획이 바뀌거나 재촉받으면 그 자리에 멈춰 버려요. 바뀌는 일정은 미리 알려 주고 준비할 시간을 주세요.',
  friend:'친구 수보다 오래 사귄 친구를 소중히 해요. 다툼이 생기면 크게 따지지 않고 묵묵히 넘어가는 편이에요.'},
 기:{img:'gi',el:'토',ani:'두더지',type:'차곡차곡 가꾸는 텃밭형',one:'꼼꼼하게 챙기고 돌보는 걸 좋아하는 아이',
  temper:'작은 것도 꼼꼼히 챙기고, 동생이나 친구를 돌보는 걸 좋아해요. 정리된 환경에서 마음이 편해지고, 해야 할 일을 차근차근 쌓아 가는 힘이 있어요.',
  strong:'꼼꼼하게 챙기고 돌보는 마음',praise:'"덕분에 도움이 됐어"처럼 챙겨 준 행동이 누군가에게 쓸모 있었다는 걸 말해 주세요.',
  stress:'걱정이 많아지면 같은 걸 여러 번 확인하거나 잠들기 어려워해요. 내일 할 일을 같이 적어 두면 마음이 놓여요.',
  friend:'친구를 잘 챙겨서 고마운 친구로 기억돼요. 다만 거절을 어려워해서 싫은 부탁도 들어줄 수 있어요.'},
 경:{img:'gyeong',el:'금',ani:'어린 호랑이',type:'단단하게 벼리는 강철형',one:'옳고 그름이 분명하고 승부욕이 강한 아이',
  temper:'좋고 싫음, 맞고 틀림이 분명해요. 몸을 움직이는 활동이나 이기고 지는 놀이에서 힘이 나고, 약속을 지키는 걸 중요하게 여겨요. 말투가 직설적이라 오해를 사기도 해요.',
  strong:'결단력과 몸으로 부딪혀 보는 용기',praise:'졌을 때 다시 도전한 순간을 칭찬해 주세요. "약속 지켰네"도 이 아이에게 아주 큰 칭찬이에요.',
  stress:'억울하다고 느끼면 크게 화를 내요. 먼저 "억울했구나"로 마음을 받아 준 다음 규칙을 이야기하면 금방 풀려요.',
  friend:'같이 뛰어노는 친구와 잘 맞아요. 규칙을 안 지키는 친구에게는 바로 말해서 다툼이 생기기도 해요.'},
 신:{img:'sin',el:'금',ani:'까치',type:'반짝이는 보석형',one:'예민한 감각으로 작은 차이를 알아채는 아이',
  temper:'옷감, 소리, 맛 같은 작은 차이를 잘 알아채요. 마음에 드는 것과 아닌 것이 분명하고, 잘하고 싶은 마음이 커서 실수에 속상해해요. 칭찬을 받으면 눈에 띄게 밝아져요.',
  strong:'작은 차이를 알아보는 섬세한 감각',praise:'"이 부분을 이렇게 신경 썼구나"처럼 디테일을 알아봐 주세요. 막연한 "잘했어"보다 구체적인 칭찬이 훨씬 잘 닿아요.',
  stress:'지적을 받으면 크게 상처받고 오래 기억해요. 고칠 점은 둘만 있을 때, 잘한 점 하나와 같이 말해 주세요.',
  friend:'취향이 맞는 친구를 골라 사귀어요. 친구의 말 한마디에 예민하게 반응할 수 있어요.'},
 임:{img:'im',el:'수',ani:'어린 고래',type:'넓게 흐르는 바다형',one:'호기심이 넓고 자유롭게 생각하는 아이',
  temper:'궁금한 게 많아서 "왜?"를 자주 물어요. 여러 가지를 두루 해 보고 싶어 하고, 틀에 갇히는 걸 답답해해요. 상상력이 커서 이야기를 지어내는 걸 좋아해요.',
  strong:'넓게 궁금해하고 새로 연결하는 생각',praise:'엉뚱한 질문이나 아이디어를 반겨 주세요. "그런 생각은 어떻게 했어?"라고 물어보면 생각이 더 커져요.',
  stress:'하라는 것만 계속 시키면 딴생각으로 빠지거나 몰래 다른 걸 해요. 할 일 사이에 자유 시간을 끼워 주세요.',
  friend:'여러 무리와 두루 어울리고, 새 친구를 사귀는 데 부담이 적어요. 한 무리에 오래 묶이는 건 답답해할 수 있어요.'},
 계:{img:'gye',el:'수',ani:'개구리',type:'조용히 스며드는 이슬비형',one:'말은 적어도 속으로 많이 느끼고 생각하는 아이',
  temper:'겉으론 조용해도 속으로 많은 걸 느끼고 오래 생각해요. 상상력과 직감이 좋고, 혼자만의 시간이 있어야 다시 힘이 나요. 마음을 여는 데 시간이 걸리지만 한번 열면 깊이 믿어요.',
  strong:'남이 못 보는 걸 느끼는 직감과 상상력',praise:'혼자 만든 이야기나 그림을 진지하게 들어 주세요. "네 생각 재미있다"는 말이 가장 큰 응원이에요.',
  stress:'자극이 많은 곳에 오래 있으면 쉽게 지쳐요. 조용한 공간에서 혼자 쉬는 시간을 꼭 챙겨 주세요.',
  friend:'조용한 친구 한두 명과 깊게 지내요. 큰 무리에서는 말없이 지켜보는 편이에요.'}
};

/* 가장 큰 기운(십성 묶음) → 배우는 방식 */
var GRP={
 비겁:{tag:'스스로 해 보는 아이',strong:'남이 시키기 전에 스스로 해 보려는 독립심',
  study:'설명을 오래 듣기보다 직접 해 보면서 배워요. 문제를 혼자 풀 시간을 먼저 주고, 막혔을 때만 도와주세요. 친구와 같이 하는 공부보다 자기 페이스로 하는 공부가 잘 맞아요.',
  career:['직접 이끄는 일(창업·팀장 역할)','몸과 기술을 쓰는 일(운동·기술 전문직)','자기 이름을 걸고 하는 일(프리랜서·작가)'],
  parent:'"엄마(아빠)가 해 줄게" 대신 "네가 해 볼래?"를 먼저 물어봐 주세요.'},
 식상:{tag:'표현이 많은 아이',strong:'말·그림·몸으로 생각을 꺼내는 표현력',
  study:'배운 걸 말로 설명하거나 그림으로 그려 볼 때 머리에 오래 남아요. 문제집만 푸는 것보다 "엄마한테 가르쳐 줘" 방식이 효과가 좋아요. 앉아 있는 시간은 짧게 여러 번 나누세요.',
  career:['만들고 표현하는 일(디자인·영상·글)','말로 전달하는 일(교육·방송·상담)','새것을 생각해 내는 일(기획·연구 개발)'],
  parent:'수다를 끊지 말고 끝까지 들어 주세요. 이 아이에겐 말하는 게 생각하는 거예요.'},
 재성:{tag:'손으로 해 보며 배우는 아이',strong:'눈앞의 것을 꼼꼼히 관찰하고 현실적으로 따지는 감각',
  study:'눈에 보이고 손에 잡히는 공부가 잘 맞아요. 수학은 실제 물건이나 돈 계산으로, 과학은 실험으로 풀면 금방 이해해요. "이걸 배우면 어디에 써?"에 답해 주면 동기가 생겨요.',
  career:['숫자와 자원을 다루는 일(경영·금융·회계)','사람과 물건을 연결하는 일(무역·마케팅)','손으로 결과를 만드는 일(요리·공예·건축)'],
  parent:'용돈 기입장, 장보기 심부름처럼 실제로 해 보는 경험을 자주 주세요.'},
 관성:{tag:'규칙이 편한 아이',strong:'약속과 규칙을 지키는 책임감',
  study:'정해진 시간·순서가 있을 때 집중을 잘해요. 계획표를 같이 만들고 체크하게 하면 스스로 지켜요. 칭찬 스티커처럼 눈에 보이는 성취 기록이 잘 통해요.',
  career:['기준을 지키고 관리하는 일(공무원·법·행정)','사람을 지키는 일(의료·안전)','조직을 이끄는 일(관리자·리더)'],
  parent:'규칙이 바뀔 땐 이유를 먼저 설명해 주세요. 이유를 알면 누구보다 잘 지켜요.'},
 인성:{tag:'듣고 생각하며 배우는 아이',strong:'듣고 읽은 것을 깊이 받아들이는 흡수력',
  study:'책을 읽거나 설명을 들으면서 차분히 이해하는 공부가 잘 맞아요. 이해될 때까지 시간이 조금 걸려도 한번 알면 오래 가요. 서두르게 하면 오히려 막혀요.',
  career:['배우고 가르치는 일(교사·연구자)','돌보고 도와주는 일(상담·복지·간호)','깊이 파고드는 일(학문·전문 자격)'],
  parent:'잠들기 전 책 읽어 주기나 그날 있었던 일 이야기 나누기가 이 아이에게 가장 좋은 공부예요.'}
};
var BAND={
 약:{t:'충전이 중요한 아이',d:'에너지를 아껴 쓰는 편이라 잠과 휴식이 충분해야 실력이 나와요. 일정이 빽빽하면 금방 지쳐요.'},
 중:{t:'균형이 좋은 아이',d:'혼자 하는 시간과 함께하는 시간을 고르게 잘 써요. 리듬만 잡아 주면 무리 없이 커요.'},
 강:{t:'에너지가 넘치는 아이',d:'힘이 남으면 짜증이나 고집으로 나와요. 하루 한 번은 몸으로 실컷 풀 시간을 주세요.'}
};
var LOW={목:{name:'나무(자라는 기운)',play:'식물 키우기, 숲길 산책, 새로운 것 배우기'},화:{name:'불(밝히는 기운)',play:'햇볕 아래 뛰어놀기, 발표·공연 놀이, 친구 초대하기'},
 토:{name:'흙(버티는 기운)',play:'규칙적인 식사·잠 시간, 요리 놀이, 흙·모래 놀이'},금:{name:'쇠(정리하는 기운)',play:'방 정리 게임, 악기 연습, 규칙 있는 운동'},
 수:{name:'물(생각하는 기운)',play:'물놀이, 독서, 조용히 쉬는 시간'}};
var STARS=[['문창귀인','글과 말로 배우는 감각이 있어요'],['학당귀인','배우는 자리에서 빛나는 복이 있어요'],['천을귀인','도와주는 어른을 잘 만나는 복이 있어요'],
 ['역마살','몸으로 움직이고 새 곳에 가 보며 커요'],['화개살','혼자 몰입하는 시간에 재능이 자라요'],['도화살','사람들 눈길을 끄는 표현력이 있어요']];


/* 990원 상세용: 일간별 진정 3단계·잘 통하는 말·피해 주면 좋은 말 */
var DMX={
 갑:{calm:['먼저 "하고 싶었던 게 뭐였어?"라고 아이 계획부터 들어 주세요.','그 계획 안에서 할 수 있는 길을 두세 개 보여 주고 고르게 해 주세요.','고른 다음엔 바로 해 보게 두고, 끝나면 "네가 정한 대로 했네"로 마무리해 주세요.'],
  say:['"네 생각은 어때? 네가 정해 봐."','"이건 네 담당이야. 믿고 맡길게."'],avoid:['"시키는 대로 해."','"그건 안 돼"만 하고 이유를 말하지 않는 것']},
 을:{calm:['혼자 조용히 있을 수 있는 자리부터 만들어 주세요.','"속상했지?"처럼 감정에 이름을 붙여 주면 참았던 말을 꺼내요.','마지막에 "다음엔 싫으면 이렇게 말해 보자" 하고 말할 문장을 같이 정해 주세요.'],
  say:['"네가 있어서 분위기가 좋아졌어."','"싫으면 싫다고 해도 괜찮아."'],avoid:['"넌 왜 이렇게 눈치를 봐?"','다른 아이와 비교하는 말']},
 병:{calm:['짧게라도 눈을 맞추고 아이 이야기를 먼저 들어 주세요.','흥분이 크면 물 한 잔, 바깥 공기처럼 몸의 열을 식혀 주세요.','진정되면 "아까 정말 하고 싶었던 말"을 다시 말할 기회를 주세요.'],
  say:['"방금 네 발표 정말 멋졌어."','"끝까지 정리한 것까지 최고야."'],avoid:['"좀 조용히 해."','사람들 앞에서 혼내는 것']},
 정:{calm:['"무슨 일 있어?"라고 캐묻기보다 옆에 조용히 있어 주세요.','같이 걷거나 그림 그리기처럼 손을 쓰는 일을 함께 해 주세요.','아이가 먼저 꺼낸 말은 끝까지 듣고, 해결책보다 "그랬구나"를 먼저 해 주세요.'],
  say:['"이걸 이렇게 오래 했어? 대단하다."','"네가 챙겨 줘서 고마웠어."'],avoid:['"별것도 아닌 걸로 왜 그래?"','몰입하고 있을 때 갑자기 끊는 것']},
 무:{calm:['재촉을 멈추고 "천천히 해도 돼"라고 말해 주세요.','무엇이 바뀌었는지 순서대로 다시 설명해 주세요.','준비할 시간을 정해 주고(예: 5분 뒤 출발) 그 시간을 지켜 주세요.'],
  say:['"매일 해냈구나. 꾸준한 게 네 힘이야."','"네가 있어서 든든해."'],avoid:['"빨리빨리 좀 해."','갑자기 계획을 바꾸고 설명하지 않는 것']},
 기:{calm:['걱정하는 내용을 종이에 같이 적어 보세요.','적은 걱정 옆에 "그때 할 일"을 하나씩 써 주면 마음이 놓여요.','잠들기 전엔 내일 준비물을 같이 챙겨 두고 "다 됐다"를 확인해 주세요.'],
  say:['"덕분에 정말 도움이 됐어."','"이렇게 꼼꼼하게 챙겼구나."'],avoid:['"걱정 좀 그만해."','아이가 정리해 둔 것을 말없이 바꾸는 것']},
 경:{calm:['먼저 "억울했구나"라고 마음을 받아 주세요.','화가 클 땐 밖에서 뛰기·줄넘기처럼 몸으로 풀게 해 주세요.','진정된 뒤에 규칙과 약속을 짧고 분명하게 이야기해 주세요.'],
  say:['"졌는데도 다시 도전했네. 그게 진짜 멋진 거야."','"약속 지켜 줘서 고마워."'],avoid:['"울면 지는 거야."','규칙을 어른 마음대로 바꾸는 것']},
 신:{calm:['둘만 있는 조용한 곳으로 데려가 주세요.','잘한 점 하나를 먼저 말한 다음 고칠 점은 딱 하나만 말해 주세요.','"실수해도 괜찮아, 다시 하면 돼"로 끝내 주세요.'],
  say:['"이 부분을 이렇게 신경 썼구나."','"네 눈썰미가 정말 좋다."'],avoid:['"대충 해도 돼."','여러 사람 앞에서 실수를 지적하는 것']},
 임:{calm:['하던 일을 잠깐 멈추고 좋아하는 이야기나 질문으로 주의를 돌려 주세요.','할 일을 작게 쪼개고, 사이에 짧은 자유 시간을 넣어 주세요.','다 하면 "다음엔 뭐가 궁금해?"로 호기심을 다시 열어 주세요.'],
  say:['"그런 생각은 어떻게 했어?"','"네 질문 덕분에 나도 새로 알게 됐어."'],avoid:['"쓸데없는 질문 하지 마."','할 일만 계속 이어서 시키는 것']},
 계:{calm:['시끄러운 곳에서 벗어나 조용한 공간으로 옮겨 주세요.','말을 걸기보다 담요·좋아하는 인형처럼 편한 물건을 곁에 두게 해 주세요.','충분히 쉰 뒤 "아까 어땠어?"라고 가볍게 물어봐 주세요.'],
  say:['"네 생각 재미있다. 더 들려줘."','"혼자 있고 싶으면 말해도 돼."'],avoid:['"왜 이렇게 말이 없어?"','쉬고 싶어 할 때 계속 일정을 잡는 것']}
};
/* 990원 상세용: 가장 큰 기운별 집중 시간·숙제·재능 활동·나이별 */
var GRPX={
 비겁:{focus:'혼자 할 때 집중이 길어요. 옆에서 계속 봐 주기보다 시작만 같이 하고 자리를 비켜 주세요.',
  homework:'"오늘 할 것"을 아이가 직접 고르게 하고, 다 끝나면 스스로 확인하게 해 주세요. 틀린 건 바로 고쳐 주기보다 "한 번 더 볼래?"로 다시 찾게 해 주세요.',
  acts:['혼자 기록을 깨는 운동(달리기·수영·줄넘기)','자기 작품을 완성하는 만들기(레고·목공·코딩)','작은 역할을 맡는 활동(반장·조장·심부름 대장)'],
  age:['어린이집·유치원 때는 "내가 할래"가 많아요. 시간이 걸려도 스스로 하게 두면 자신감이 커요.','초등 저학년엔 자기 물건·숙제를 스스로 챙기는 습관을 잡기 좋은 때예요.','초등 고학년엔 친구와 경쟁이 생겨요. 이기는 것보다 "어제의 나보다 나아진 것"을 보게 도와주세요.','중학생이 되면 자기 결정을 존중받고 싶어 해요. 결과에 책임지는 경험을 주세요.']},
 식상:{focus:'짧게 여러 번 집중하는 편이에요. 20분 공부, 5분 쉬기처럼 나눠 주면 훨씬 오래 가요.',
  homework:'푼 문제를 엄마·아빠에게 설명하게 해 주세요. 설명하다 막히는 곳이 진짜 모르는 부분이에요.',
  acts:['말하고 표현하는 활동(연극·스피치·노래)','손으로 만드는 활동(미술·요리·만들기)','이야기를 짓는 활동(일기·만화·영상 만들기)'],
  age:['어린이집·유치원 때는 말이 폭발해요. 끝까지 들어 주는 게 가장 좋은 교육이에요.','초등 저학년엔 그림일기·발표처럼 표현하는 숙제에서 빛나요.','초등 고학년엔 말이 앞서 친구와 부딪힐 수 있어요. "한 박자 쉬고 말하기"를 연습해 주세요.','중학생이 되면 자기만의 표현 수단(글·그림·음악·영상)을 하나 갖게 도와주세요.']},
 재성:{focus:'목표가 눈에 보일 때 집중이 좋아요. "10문제 풀면 끝"처럼 끝이 보이게 해 주세요.',
  homework:'개념은 실제 물건으로 보여 주세요. 분수는 피자, 단위는 요리 계량컵처럼요. 다 하면 체크 표시를 직접 하게 해 주세요.',
  acts:['계산하고 모으는 활동(용돈 기입장·보드게임·시장 놀이)','관찰하고 실험하는 활동(과학 실험·곤충 관찰·텃밭)','결과물이 남는 활동(요리·공예·조립)'],
  age:['어린이집·유치원 때는 만지고 모으는 걸 좋아해요. 분류 놀이·정리 놀이가 좋아요.','초등 저학년엔 용돈을 주고 스스로 써 보게 하기 좋은 때예요.','초등 고학년엔 "이걸 왜 배워?"가 많아져요. 실생활 쓰임을 같이 찾아 주세요.','중학생이 되면 작은 목표와 보상을 스스로 정하게 해 주세요.']},
 관성:{focus:'정해진 시간·장소에서 집중을 잘해요. 매일 같은 시간에 같은 자리에서 공부하게 해 주세요.',
  homework:'할 일 목록을 같이 만들고 하나씩 지우게 해 주세요. 다 지운 목록을 모아 두면 큰 자신감이 돼요.',
  acts:['규칙이 있는 운동(태권도·축구·검도)','순서대로 쌓는 활동(악기·바둑·체스)','책임을 맡는 활동(반 도우미·봉사 활동)'],
  age:['어린이집·유치원 때는 하루 일과가 일정할 때 마음이 편해요. 잠·식사 시간을 지켜 주세요.','초등 저학년엔 학교 규칙을 잘 지켜 칭찬받기 쉬워요. 지나치게 긴장하지 않게 "실수해도 괜찮아"도 같이 들려주세요.','초등 고학년엔 책임감 때문에 혼자 부담을 질 수 있어요. 도움을 청하는 법을 알려 주세요.','중학생이 되면 리더 역할을 맡을 기회를 주면 크게 자라요.']},
 인성:{focus:'조용한 곳에서 오래 집중해요. TV·휴대폰이 없는 공부 자리를 만들어 주세요.',
  homework:'먼저 교과서를 소리 내어 읽게 하고, 이해한 다음에 문제를 풀게 해 주세요. 이해가 늦어도 재촉하지 않는 게 중요해요.',
  acts:['읽고 듣는 활동(독서·오디오북·박물관)','생각을 깊게 하는 활동(과학 원리·역사 이야기)','돌보는 활동(반려동물·식물 키우기)'],
  age:['어린이집·유치원 때는 잠들기 전 책 읽어 주기가 가장 좋은 공부예요.','초등 저학년엔 이해가 조금 늦어 보여도 한번 알면 오래 가요. 비교하지 말아 주세요.','초등 고학년엔 생각이 많아져요. 고민을 들어 줄 어른이 곁에 있는 게 중요해요.','중학생이 되면 깊이 파고들 과목 하나가 생기기 쉬워요. 그 관심을 지켜 주세요.']}
};
/* 오행별 잘 맞는 친구 결 (아이 오행을 살려 주는 기운 · 아이가 살려 주는 기운) */
var ELF={목:'새로운 놀이를 먼저 제안하는 친구',화:'잘 웃고 분위기를 띄우는 친구',토:'차분하고 약속을 잘 지키는 친구',금:'규칙을 분명히 하고 운동을 좋아하는 친구',수:'질문이 많고 상상력이 풍부한 친구'};
var GEN={목:'수',화:'목',토:'화',금:'토',수:'금'},FEED={목:'화',화:'토',토:'금',금:'수',수:'목'};
var HIGH={목:'고집과 자기주장이 세게 나올 수 있어요. 양보하는 놀이(차례 지키기 게임)를 자주 해 주세요.',화:'마음이 금방 뜨거워졌다 식어요. 감정을 말로 표현하는 연습을 도와주세요.',
 토:'변화를 싫어하고 익숙한 것만 고집할 수 있어요. 새로운 경험을 작게, 자주 시도하게 해 주세요.',금:'기준이 엄격해서 자기와 친구에게 까다로울 수 있어요. "그럴 수도 있지"를 같이 연습해 주세요.',
 수:'생각이 많아 걱정으로 이어질 수 있어요. 몸을 움직이는 시간을 꼭 챙겨 주세요.'};
/* ---------- 계산 ---------- */
var state={chart:null,input:null,owned:false,ready:false,checking:false};
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(name,ev){try{root.__guiinTrack&&root.__guiinTrack.send(ev||'screen',name)}catch(_e){}}
function stemOf(c){var d=c&&c.pillars&&c.pillars.day;if(!d)return null;return HJ[d.stem]||d.stem}
function read(c){
  var st=stemOf(c),K=DM[st];if(!K)return null;
  var sh=null;try{sh=root.GuiinTenGodShare&&root.GuiinTenGodShare.share(c)}catch(_e){}
  var band=null;try{band=root.GuiinTenGodShare&&root.GuiinTenGodShare.band(c)}catch(_e){}
  var G=sh&&GRP[sh.top]?GRP[sh.top]:null,G2=sh&&sh.tie&&GRP[sh.second]?GRP[sh.second]:null;
  var el=c.elCount||{},els=['목','화','토','금','수'],low=els.slice().sort(function(a,b){return (el[a]||0)-(el[b]||0)})[0];var high=els.slice().sort(function(a,b){return (el[b]||0)-(el[a]||0)})[0];
  var counts=(c.stars&&c.stars.counts)||{},stars=STARS.filter(function(s){return counts[s[0]]>0});
  return {st:st,K:K,X:DMX[st],G:G,GX:sh&&GRPX[sh.top],G2:G2,top:sh&&sh.top,band:band,B:band&&BAND[band],low:low,L:LOW[low],high:high,el:el,stars:stars,branch:c.pillars.day.branch};
}
function josa(w,a,b){var c=String(w||'').charCodeAt(String(w||'').length-1);if(!(c>=0xAC00&&c<=0xD7A3))return w+a+'('+b+')';return w+((c-0xAC00)%28?a:b)}
function nameOf(){var n=(state.input&&state.input.name)||'';n=String(n).trim();return n&&n!=='사용자'?n:'우리 아이'}

/* ---------- 화면 ---------- */
function formHTML(){
  var I=state.input||{};
  return '<div class="kidIntro"><img src="star_dm_byeong.webp" alt="" width="72" height="72"><div><b>생일만 넣으면</b><br>타고난 기질과 칭찬 포인트를 쉬운 말로 알려 드려요</div></div><div class="formCard card kidForm">'
   +'<label for="kName">아이 이름(애칭도 괜찮아요)</label><input id="kName" autocomplete="off" maxlength="12" placeholder="예: 하늘이" value="'+esc(I.name&&I.name!=='사용자'?I.name:'')+'">'
   +'<div class="seg" id="kGender"><button type="button" data-v="여"'+(I.gender!=='남'?' class="on"':'')+'>여자아이</button><button type="button" data-v="남"'+(I.gender==='남'?' class="on"':'')+'>남자아이</button></div>'
   +'<div class="row3" style="margin-top:7px"><input id="kYear" type="number" min="1990" max="2100" inputmode="numeric" placeholder="년" value="'+esc(I.year||'')+'"><input id="kMonth" type="number" min="1" max="12" inputmode="numeric" placeholder="월" value="'+esc(I.month||'')+'"><input id="kDay" type="number" min="1" max="31" inputmode="numeric" placeholder="일" value="'+esc(I.day||'')+'"></div>'
   +'<div class="row2" style="margin-top:7px"><input id="kHour" type="number" min="0" max="23" inputmode="numeric" placeholder="시(모르면 비워 두기)" value="'+esc(I.hourUnknown?'':(I.hour!=null?I.hour:''))+'"><input id="kMin" type="number" min="0" max="59" inputmode="numeric" placeholder="분" value="'+esc(I.hourUnknown?'':(I.minute!=null?I.minute:''))+'"></div>'
   +'<div class="mobileHint"><b>양력 생일</b>로 넣어 주세요. 태어난 시간을 모르면 비워 둬도 돼요. 아이 생일은 이 기기에서만 계산하고, 무료로 볼 때는 서버로 보내지 않아요.</div>'
   +'<p class="formMsg" id="kidFormMsg" role="alert"></p>'
   +'<button type="button" class="ctaGold" id="kidSubmit">우리 아이 기질 보기 (무료) ›</button></div>';
}
function lockedHTML(R){
  var items=[['📚','공부 스타일','가르치는 법·집중 시간·숙제 도와주는 법'],['🎂','지금 나이에 챙길 것','만 나이에 맞춘 이야기와 다음 단계'],['🌧️','예민해질 때','짜증·울음이 날 때 진정시키는 3단계'],
   ['🗣️','이렇게 말하면 잘 통해요','잘 통하는 말과 피해 주면 좋은 말'],['🤝','친구 관계','어떤 친구와 잘 맞고 어디서 서운해하는지'],['🎨','재능이 자라는 활동','집에서 해 볼 놀이와 활동 3가지'],
   ['🧭','잘 맞는 진로 방향','타고난 힘이 살아나는 일 3가지'],['🌱','기운의 균형','부족한 기운·넘치는 기운 다루는 법']];
  var btn=state.checking?'<div class="kidChecking" role="status">결제 내역을 확인하고 있어요…</div>'
    :state.ready?'<button type="button" class="ctaGold" id="kidBuy">전부 열기 · 990원 ›</button><p class="formMsg" id="kidPayMsg" role="status"></p><div class="kidPayNote">한 번 결제하면 이 아이 기질은 계속 다시 볼 수 있어요</div>'
    :'<div class="kidPayNote">상세 풀이는 곧 열려요. 지금은 무료 풀이를 먼저 보세요.</div>';
  if(!state.checking)btn+='<button type="button" class="kidRecheck" id="kidRecheck">'+(state.checkFailed?'결제 내역을 확인하지 못했어요 · 다시 확인 (추가 결제 없음)':'이미 결제했어요 · 결제 내역 다시 확인')+'</button>';
  return '<div class="card kidLocked"><div class="kidH">'+esc(nameOf())+' 기질, 더 자세히</div>'
   +items.map(function(x){return '<div class="kidLockRow"><span class="kidLockIco">🔒 '+x[0]+'</span><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div></div>'}).join('')
   +btn+'</div>';
}
function ageNow(){var y=state.input&&state.input.year;if(!y)return null;var d=new Date();var a=d.getFullYear()-y-((d.getMonth()+1)<(state.input.month||1)?1:0);return a<0?0:a}
/* 한국 학년 기준: 태어난 해 + 7 = 초등 1학년이 되는 해(3월 입학) */
function ageIdx(){var y=state.input&&state.input.year;if(!y)return -1;var d=new Date();var g=d.getFullYear()-y-6-((d.getMonth()+1)<3?1:0);if(g<=0)return 0;if(g<=3)return 1;if(g<=6)return 2;return 3}
function first(t){t=String(t||'');var i=t.indexOf('. ');return i>0?[t.slice(0,i+1),t.slice(i+2)]:[t,'']}
function paidHTML(R){
  var G=R.G,K=R.K,X=R.X,GX=R.GX,nm=nameOf(),secs=[];
  var add=function(id,ico,t,acc,lead,body){secs.push({id:id,ico:ico,t:t,html:'<section class="kidPS" id="kidps-'+id+'" style="--acc:'+acc+'"><div class="kidPSH"><span class="kidPSI">'+ico+'</span><h4>'+t+'</h4></div>'+(lead?'<p class="kidLead">'+lead+'</p>':'')+body+'</section>'})};
  var ticks=function(a){return '<ul class="kidTicks">'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'};
  var note=function(t){return '<p class="kidNote">'+esc(t)+'</p>'};
  /* 공부 */
  if(G){var f=first(G.study);add('study','📚','공부 스타일','#3f8f5a',esc(f[0]),(f[1]?'<p>'+esc(f[1])+'</p>':'')+(R.G2?'<p>'+esc(R.G2.study.split('. ')[0])+'.</p>':'')
    +(GX?'<div class="kidTip"><b>⏱ 집중 시간</b><p>'+esc(GX.focus)+'</p></div><div class="kidTip"><b>✏️ 숙제 도와줄 때</b><p>'+esc(GX.homework)+'</p></div>':''));}
  /* 나이 */
  var ag=ageNow(),ai=ageIdx(),stg=['유아기','초등 저학년','초등 고학년','중학생 이후'];
  if(GX&&ai>=0)add('age','🎂','지금 나이에 챙길 것','#d4553a','지금은 <b>'+stg[ai]+'</b> 시기예요'+(ag!=null?' (만 '+ag+'세)':''),'<p>'+esc(GX.age[ai])+'</p>'
    +(ai<3?'<div class="kidNext"><span>다음 단계 · '+stg[ai+1]+'</span><p>'+esc(GX.age[ai+1])+'</p></div>':''));
  /* 예민 */
  var f2=first(K.stress);
  add('calm','🌧️','예민해질 때','#2f6fa8',esc(f2[0]),(f2[1]?'<p>'+esc(f2[1])+'</p>':'')+(R.B?'<p>'+esc(R.B.d)+'</p>':'')
    +(X?'<div class="kidSubT">이렇게 진정시켜 주세요</div><ol class="kidSteps">'+X.calm.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol>':''));
  /* 말 */
  if(X)add('talk','🗣️','이렇게 말하면 잘 통해요','#b8862b','',
    '<div class="kidSubT">💚 잘 통하는 말</div>'+X.say.map(function(x){return '<div class="kidBub good">'+esc(x)+'</div>'}).join('')
    +'<div class="kidSubT">🙅 피해 주면 좋은 말</div>'+X.avoid.map(function(x){return '<div class="kidBub bad">'+esc(x)+'</div>'}).join(''));
  /* 친구 */
  var kel=K.el,tiles='';
  if(GEN[kel])tiles+='<div class="kidTile"><span>편안하게 기대는 친구</span><b>'+esc(ELF[GEN[kel]])+'</b></div>';
  if(FEED[kel])tiles+='<div class="kidTile"><span>같이 있으면 신나는 친구</span><b>'+esc(ELF[FEED[kel]])+'</b></div>';
  var f3=first(K.friend);
  add('friend','🤝','친구 관계','#7c5cbf',esc(f3[0]),(f3[1]?'<p>'+esc(f3[1])+'</p>':'')+(tiles?'<div class="kidTiles">'+tiles+'</div>':''));
  /* 활동 */
  if(GX)add('play','🎨','재능이 자라는 활동','#d4553a','',
    '<div class="kidActs">'+GX.acts.map(function(x){var m=x.match(/^(.*?)\((.*)\)$/);return '<div class="kidAct"><b>'+esc(m?m[1]:x)+'</b>'+(m?'<span>'+esc(m[2])+'</span>':'')+'</div>'}).join('')+'</div>'
    +note('학원을 늘리라는 뜻이 아니에요. 집에서 놀이로 먼저 해 보고, 아이가 좋아하는 걸 고르세요.'));
  /* 진로 */
  if(G)add('job','🧭','잘 맞는 진로 방향','#3f8f5a','',ticks(G.career)+note('방향을 정해 주는 게 아니라 경험해 볼 거리를 고르는 참고로 써 주세요.'));
  /* 균형 */
  var bal='';
  if(R.L)bal+='<div class="kidTip"><b>➕ 채워 주면 좋은 기운 · '+esc(R.L.name)+'</b><p>이런 놀이로 채워 주세요: '+esc(R.L.play)+'.</p></div>';
  if(R.high&&R.high!==R.low&&HIGH[R.high])bal+='<div class="kidTip"><b>➖ 넘치기 쉬운 기운 · '+esc(LOW[R.high].name)+'</b><p>'+esc(HIGH[R.high])+'</p></div>';
  if(bal)add('bal','🌱','기운의 균형','#3f8f5a','',bal);
  /* 별 */
  if(R.stars.length)add('star','⭐','사주에 있는 별','#b8862b','',
    R.stars.map(function(x){return '<div class="kidStar"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+note('별은 좋고 나쁨이 아니라 아이가 가진 결을 알려 주는 참고예요.'));
  /* 한마디 */
  if(G)add('word','💬','부모님께 한마디','#a3541c','','<p class="kidQuote">'+esc(G.parent)+'</p>');
  /* 맨 위: 한눈에 보기 + 바로가기 */
  var todo=[];
  if(X)todo.push(['칭찬할 땐',X.say[0]]);
  if(X)todo.push(['속상해할 땐',X.calm[0]]);
  if(R.L)todo.push(['이번 주 놀이',R.L.play.split(',')[0].trim()]);
  var head='<div class="kidPHead"><div class="kidPBadge">결제 완료 · 상세 풀이</div><div class="kidPTitle">'+esc(nm)+' 기질 한눈에 보기</div>'
    +'<div class="kidPType">'+esc(K.type)+(G?' · '+esc(G.tag):'')+'</div>'
    +(todo.length?'<div class="kidTodo"><div class="kidSubT">오늘부터 해 볼 3가지</div>'+todo.map(function(t,i){return '<div class="kidTodoR"><span class="n">'+(i+1)+'</span><div><small>'+esc(t[0])+'</small><b>'+esc(t[1])+'</b></div></div>'}).join('')+'</div>':'')
    +'</div>';
  var nav='<nav class="kidNav" aria-label="바로가기">'+secs.map(function(x){return '<button type="button" data-kidgo="'+x.id+'">'+x.ico+' '+x.t+'</button>'}).join('')+'</nav>';
  return '<div class="kidPaid">'+head+nav+secs.map(function(x){return x.html}).join('')+'</div>';
}
function resultHTML(){
  var c=state.chart,R=read(c);if(!R)return '<div class="card">계산 결과를 읽지 못했어요. 생일을 다시 확인해 주세요.</div>';
  var K=R.K,col=EL_COLOR[K.el]||'#2b2720',nm=esc(nameOf());
  var strengths=[K.strong];if(R.G)strengths.push(R.G.strong);
  if(R.stars.length)strengths.push(R.stars[0][1]);else if(R.B)strengths.push(R.B.t+' — '+R.B.d.split('. ')[0]);
  var h='<div class="card kidHero"><img src="star_dm_'+K.img+'.webp" alt="" width="120" height="120" loading="lazy">'
   +'<div class="kidMini">'+esc(josa(nameOf(),'은','는'))+' 이런 아이예요</div><div class="kidType" style="color:'+col+'">'+esc(K.type)+'</div>'
   +'<div class="kidOne">'+esc(K.one)+'</div>'
   +'<div class="kidChips"><span>'+esc(R.st+K.el)+' 일간</span>'+(R.G?'<span>'+esc(R.G.tag)+'</span>':'')+(R.B?'<span>'+esc(R.B.t)+'</span>':'')+'</div></div>'
   +'<div class="card kidSec1"><div class="kidSecT">🌱 타고난 기질</div><p>'+esc(K.temper)+'</p></div>'
   +'<div class="card kidSec1"><div class="kidSecT">✨ '+nm+'의 강점</div><ol>'+strengths.slice(0,3).map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol></div>'
   +'<div class="card kidSec1"><div class="kidSecT">👏 이럴 때 칭찬해 주세요</div><p>'+esc(K.praise)+'</p></div>';
  h+=state.owned?paidHTML(R):lockedHTML(R);
  /* 12/28: 결제한 부모에게 평생사주 안내(이미 샀으면 안 보임) */
  if(state.owned){try{h+=root.GuiinLifeUpsell?root.GuiinLifeUpsell.html('kid'):''}catch(_e){}}
  h+='<div class="card kidShare"><div class="kidSecT">📸 '+nm+' 기질 카드</div><div class="kidSub">그림을 길게 눌러 저장한 뒤 가족 단톡방이나 인스타에 올려 보세요</div><div class="kidFrame"><span>카드를 그리는 중…</span></div></div>'
   +'<div class="kidMore"><button type="button" class="ctaGhost" id="kidAgain">다른 아이도 보기</button><button type="button" class="ctaGhost" id="kidMe">부모인 내 사주 보기 ›</button></div>'
   +'<p class="kidNote">사주는 아이를 판단하는 기준이 아니라, 아이를 더 잘 이해하기 위한 참고예요. 아이의 실제 모습과 다르면 아이 모습이 맞아요.</p>';
  return h;
}
function paint(){
  var v=$('kidView');if(!v)return;
  v.innerHTML=state.chart?resultHTML():formHTML();
  if(!state.chart){bindForm();return;}
  var b=$('kidBuy');if(b)b.addEventListener('click',buy);
  var rc=$('kidRecheck');if(rc)rc.addEventListener('click',function(){T('kid_recheck','paid_restore');checkOwned();});
  [].forEach.call(v.querySelectorAll('[data-kidgo]'),function(x){x.addEventListener('click',function(){var t=$('kidps-'+x.getAttribute('data-kidgo'));if(t){var y=t.getBoundingClientRect().top+window.scrollY-70;window.scrollTo({top:y,behavior:'smooth'});}})});
  var a=$('kidAgain');if(a)a.addEventListener('click',function(){state.chart=null;state.owned=false;state.checking=false;state.checkFailed=false;ownSeq++;paint();window.scrollTo(0,0)});
  var m=$('kidMe');if(m)m.addEventListener('click',function(){if(typeof root.go==='function')root.go('saju')});
  drawCard();
}
function bindForm(){
  var g=$('kGender');if(g)g.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;[].forEach.call(g.querySelectorAll('button'),function(x){x.classList.toggle('on',x===t)})});
  var s=$('kidSubmit');if(s)s.addEventListener('click',submit);
}
function num(id){var el=$(id);var v=el&&String(el.value||'').trim();return v===''?null:Number(v)}
function submit(){
  var msg=$('kidFormMsg');if(msg)msg.textContent='';
  if(typeof root.GuiinSaju==='undefined'){if(msg)msg.textContent='사주 계산 모듈을 불러오지 못했어요. 새로고침 후 다시 해 주세요.';return}
  var gEl=document.querySelector('#kGender .on'),hour=num('kHour'),min=num('kMin'),unknown=hour==null;
  var inp={name:(($('kName')||{}).value||'').trim().slice(0,12)||'사용자',gender:gEl?gEl.getAttribute('data-v'):'여',calendar:'양력',year:num('kYear'),month:num('kMonth'),day:num('kDay'),hour:unknown?12:hour,minute:unknown?0:(min||0),hourUnknown:unknown};
  var bad=null;try{bad=typeof root.validateBirthInput==='function'?root.validateBirthInput(inp,{label:'아이 생년월일',calendar:'양력'}):null}catch(_e){}
  if(!bad&&(!inp.year||!inp.month||!inp.day))bad='생년월일을 모두 넣어 주세요.';
  if(bad){if(msg)msg.textContent=bad;return}
  var c=null;try{c=root.GuiinSaju.calculate(inp)}catch(e){if(msg)msg.textContent='계산하지 못했어요. 생일을 다시 확인해 주세요.';return}
  if(!c||!c.pillars||!c.pillars.day){if(msg)msg.textContent='계산하지 못했어요. 생일을 다시 확인해 주세요.';return}
  state.input=inp;state.chart=c;state.owned=false;state.checkFailed=false;root.__guiinKidChart=c;
  try{localStorage.setItem(KEY,JSON.stringify(inp))}catch(_e){}
  T('kid','birth_submit');paint();window.scrollTo(0,0);checkOwned();
}

/* ---------- 결제·이용권 ---------- */
async function kidKey(c){
  if(typeof root.guiinStableBirthResource!=='function'||typeof root.guiinSha256Hex!=='function')return null;
  return root.guiinSha256Hex(JSON.stringify({kind:'lifetime_saju',person:root.guiinStableBirthResource(c)})+'|'+RULE);
}
var OWNKEY='guiin_kid_owned_v1';
function ownedCache(){try{var a=JSON.parse(localStorage.getItem(OWNKEY)||'[]');return Array.isArray(a)?a:[]}catch(_e){return []}}
function ownedRemember(k,yes){try{var a=ownedCache().filter(function(x){return x!==k});if(yes)a.unshift(k);localStorage.setItem(OWNKEY,JSON.stringify(a.slice(0,20)))}catch(_e){}}
var ownSeq=0;
/* 12/11: 결제했는지 확인. 서버 준비 신호(/health)와 상관없이 돌고, 실패하면 다시 시도한다.
   서버가 한 번 '산 아이'라고 확인한 키는 이 기기에 기억해서, 다음엔 네트워크가 안 돼도 바로 연다.
   서버가 정상 응답으로 '없음'이라고 하면(환불 등) 기억을 지운다. */
async function checkOwned(){
  var c=state.chart;if(!c||typeof root.guiinApi!=='function')return;
  var seq=++ownSeq,key=null;
  try{key=await kidKey(c)}catch(_e){}
  if(!key||c!==state.chart||seq!==ownSeq)return;
  if(ownedCache().indexOf(key)>=0&&!state.owned){state.owned=true;paint();}
  state.checking=!state.owned;state.checkFailed=false;if(state.checking)paint();
  var waits=[0,1500,3000,6000];
  for(var i=0;i<waits.length;i++){
    if(waits[i])await new Promise(function(r){setTimeout(r,waits[i])});
    if(c!==state.chart||seq!==ownSeq)return;
    try{
      try{await root.GuiinMemberData&&root.GuiinMemberData.ensureServerGuest&&root.GuiinMemberData.ensureServerGuest()}catch(_e){}
      var res=await root.guiinApi('/api/me/restore-summary',{method:'GET',cache:'no-store',headers:{'Accept':'application/json'}});
      if(!res.ok)throw new Error('HTTP '+res.status);
      var d=await res.json();
      if(!d||!d.restore)throw new Error('bad_response');
      var act=d.restore.activeEntitlements||[];
      var owned=act.some(function(x){return x&&x.state==='ACTIVE'&&x.entitlement_type==='kid_temperament'&&String(x.resource_key||'')===key});
      if(c!==state.chart||seq!==ownSeq)return;
      ownedRemember(key,owned);
      state.checking=false;state.owned=owned;paint();
      if(owned)T('kid_owned','paid_reopen');
      return;
    }catch(_e){}
  }
  if(c!==state.chart||seq!==ownSeq)return;
  state.checking=false;state.checkFailed=!state.owned;paint();
}
function buy(){
  T('kid_buy','pay_open');
  var P=root.GuiinTossPayment;if(!P||typeof P.start!=='function'){var m=$('kidPayMsg');if(m)m.textContent='결제 모듈을 불러오지 못했어요. 새로고침 후 다시 해 주세요.';return}
  root.__guiinKidChart=state.chart;
  try{localStorage.setItem(KEY,JSON.stringify(state.input))}catch(_e){}
  P.start('KID_TEMPERAMENT','kidPayMsg','kidBuy');
}
function checkReady(){
  if(typeof root.guiinApi!=='function')return;
  try{root.guiinApi('/health',{method:'GET',headers:{'Accept':'application/json'}}).then(function(r){return r.json()}).then(function(d){
    var r=!!(d&&d.kidReportReady===true);if(r!==state.ready){state.ready=r;if(state.chart&&!state.checking)paint();}
  }).catch(function(){})}catch(_e){}
}

/* ---------- 공유 카드 (1080x1920) ---------- */
function cardImage(c,done){
  var R=read(c);if(!R)return;var K=R.K,W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var ctx=cv.getContext('2d'),F='"Apple SD Gothic Neo","Noto Sans KR",sans-serif',nm=nameOf();
  var lines=function(t,maxW){var out=[],line='';String(t).split(/\s+/).forEach(function(w){if(!w)return;var tt=line?line+' '+w:w;if(ctx.measureText(tt).width<=maxW||!line){line=tt}else{out.push(line);line=w}});if(line)out.push(line);return out};
  var draw=function(img){
    var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#f6e8cf');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.fillStyle='#2f5d46';ctx.font='800 40px '+F;ctx.fillText('☘ 귀인사주 · 우리 아이 기질 카드',W/2,240);
    ctx.fillStyle='#5c5446';ctx.font='700 48px '+F;ctx.fillText(josa(nm,'은','는'),W/2,350);
    ctx.fillStyle=EL_COLOR[K.el]||'#2b2720';var fs=92;ctx.font='900 '+fs+'px '+F;while(fs>56&&ctx.measureText(K.type).width>W-120){fs-=4;ctx.font='900 '+fs+'px '+F}ctx.fillText(K.type,W/2,470);
    if(img)ctx.drawImage(img,W/2-180,520,360,360);
    ctx.fillStyle='#2b2720';ctx.font='800 46px '+F;var y=960;lines(K.one,W-200).slice(0,2).forEach(function(l,i){ctx.fillText(l,W/2,y+i*64)});y+=150;
    ctx.textAlign='left';ctx.font='700 38px '+F;var list=[K.strong];if(R.G)list.push(R.G.strong);
    var ls=[];list.forEach(function(s){lines('· '+s,W-260).slice(0,2).forEach(function(l){ls.push(l)})});
    var bh=150+ls.length*56;ctx.fillStyle='#fff';ctx.strokeStyle='#e3c27a';ctx.lineWidth=4;ctx.fillRect(80,y,W-160,bh);ctx.strokeRect(80,y,W-160,bh);
    ctx.fillStyle='#a3541c';ctx.font='800 38px '+F;ctx.fillText('✨ 강점',120,y+70);
    ctx.fillStyle='#2b2720';ctx.font='700 38px '+F;ls.forEach(function(l,i){ctx.fillText(l,120,y+135+i*56)});
    ctx.textAlign='center';ctx.fillStyle='#2f5d46';ctx.font='900 50px '+F;ctx.fillText('우리 아이는 무슨 타입일까? 👀',W/2,H-330);
    ctx.fillStyle='#5c5446';ctx.font='700 40px '+F;ctx.fillText('gwiinsaju.com/#kid 에서 무료로',W/2,H-262);
    done(cv);
  };
  var im=new Image();im.onload=function(){draw(im)};im.onerror=function(){draw(null)};im.src='star_dm_'+K.img+'.webp';
}
function drawCard(){
  var f=document.querySelector('#kidView .kidFrame');if(!f||!state.chart)return;var c=state.chart;
  var go=function(){if(f.getAttribute('data-drawn'))return;f.setAttribute('data-drawn','1');
    try{cardImage(c,function(cv){if(c!==state.chart)return;var im=document.createElement('img');im.alt='우리 아이 기질 카드';im.src=cv.toDataURL('image/jpeg',0.86);f.innerHTML='';f.appendChild(im);T('kid_card_show','share')})}catch(_e){}};
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();go()}},{rootMargin:'300px'});io.observe(f)}else go();
}

/* ---------- 시작 ---------- */
function open(){
  if(!state.chart){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&!state.input)state.input=s}catch(_e){}}
  paint();T('kid');checkReady();if(state.chart)checkOwned();
}
root.guiinKidOpen=open;
/* 결제 끝나고 돌아왔을 때: 저장해 둔 아이 생일로 다시 계산하고 이용권을 확인한다 */
root.guiinKidRefresh=function(){
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&root.GuiinSaju){var same=state.input&&JSON.stringify(state.input)===JSON.stringify(s);state.input=s;state.chart=root.GuiinSaju.calculate(s);root.__guiinKidChart=state.chart;if(!same){state.owned=false;state.checkFailed=false;}}}catch(_e){}
  paint();checkReady();setTimeout(checkOwned,300);
};
var css=document.createElement('style');css.id='GUIIN_KID_CSS';
css.textContent='#kidView .card{margin:12px 0;padding:16px;border-radius:18px}'
 +'.kidChecking{text-align:center;font-weight:800;color:#5c4a22;background:#fbf4e4;border-radius:14px;padding:14px;margin-top:10px}'
 +'.kidRecheck{display:block;width:100%;margin-top:10px;background:none;border:0;color:#7a6a4a;font-size:13.5px;font-weight:700;text-decoration:underline;padding:8px;min-height:40px}'
 +'.kidPaid{margin:14px 0}'
 +'.kidPHead{background:linear-gradient(160deg,#fff4e0,#fffdf8);border:1px solid #f0d7b0;border-radius:20px;padding:18px 16px}'
 +'.kidPBadge{display:inline-block;font-size:12px;font-weight:800;color:#2f5d46;background:#e6f2ea;border-radius:99px;padding:4px 10px}'
 +'.kidPTitle{font-size:20px;font-weight:900;color:#2b2720;margin:8px 0 2px;word-break:keep-all}.kidPType{font-size:14.5px;font-weight:700;color:#7a5a20;word-break:keep-all}'
 +'.kidTodo{margin-top:14px;background:#fff;border-radius:16px;padding:12px 12px 4px;border:1px solid #f1e5c8}'
 +'.kidTodoR{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px dashed #f1e5c8}.kidTodoR:first-of-type{border-top:0}'
 +'.kidTodoR .n{flex:0 0 26px;height:26px;border-radius:50%;background:#2f5d46;color:#fff;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center}'
 +'.kidTodoR small{display:block;font-size:12.5px;color:#8a7a5a;font-weight:700}.kidTodoR b{display:block;font-size:15px;line-height:1.55;color:#2b2720;word-break:keep-all}'
 +'.kidNav{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 4px;margin:0 -2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.kidNav::-webkit-scrollbar{display:none}'
 +'.kidNav button{flex:0 0 auto;border:1px solid #ead9b3;background:#fff;border-radius:99px;padding:9px 13px;font-size:13.5px;font-weight:800;color:#4a3d22;min-height:40px}'
 +'.kidPS{background:#fff;border:1px solid #efe4cc;border-left:5px solid var(--acc,#b8862b);border-radius:18px;padding:16px;margin:12px 0;scroll-margin-top:70px}'
 +'.kidPSH{display:flex;align-items:center;gap:10px;margin-bottom:8px}.kidPSI{flex:0 0 36px;height:36px;border-radius:12px;background:#fbf4e4;display:flex;align-items:center;justify-content:center;font-size:19px}'
 +'.kidPSH h4{margin:0;font-size:17.5px;font-weight:900;color:#2b2720;word-break:keep-all}'
 +'#kidView .kidLead{font-size:16px;font-weight:800;color:#2b2720;line-height:1.65;margin-bottom:8px}'
 +'.kidTip{background:#faf7ef;border-radius:14px;padding:11px 12px;margin:8px 0}.kidTip b{display:block;font-size:14px;color:#5c4a22;margin-bottom:3px}#kidView .kidTip p{margin:0}'
 +'.kidNext{border:1px dashed #e3c27a;border-radius:14px;padding:10px 12px;margin-top:8px}.kidNext span{font-size:12.5px;font-weight:800;color:#a3541c}#kidView .kidNext p{margin:2px 0 0;font-size:14px}'
 +'.kidSubT{font-size:14px;font-weight:900;color:#5c4a22;margin:10px 0 6px}'
 +'.kidSteps{list-style:none;padding:0!important;margin:0;counter-reset:k}.kidSteps li{counter-increment:k;position:relative;padding:8px 0 8px 38px!important}'
 +'.kidSteps li:before{content:counter(k);position:absolute;left:0;top:8px;width:26px;height:26px;border-radius:50%;background:var(--acc,#2f6fa8);color:#fff;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center}'
 +'.kidBub{position:relative;border-radius:16px;padding:10px 13px;margin:6px 0;font-size:15px;line-height:1.55;font-weight:700;word-break:keep-all}'
 +'.kidBub.good{background:#e9f5ec;color:#1f4d33}.kidBub.bad{background:#f6f1f0;color:#7a5a55;text-decoration:line-through;text-decoration-color:rgba(160,80,70,.45)}'
 +'.kidTiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.kidTile{background:#f6f2fb;border-radius:14px;padding:11px}.kidTile span{display:block;font-size:12px;color:#7c5cbf;font-weight:800}.kidTile b{display:block;font-size:14px;line-height:1.5;color:#2b2720;margin-top:3px;word-break:keep-all}'
 +'.kidActs{display:grid;gap:8px}.kidAct{background:#fff6f1;border-radius:14px;padding:11px 12px}.kidAct b{display:block;font-size:15px;color:#2b2720}.kidAct span{display:block;font-size:13.5px;color:#8a5a40;margin-top:2px}'
 +'.kidTicks{list-style:none;padding:0!important}.kidTicks li{position:relative;padding:6px 0 6px 26px!important}.kidTicks li:before{content:"✓";position:absolute;left:2px;top:6px;color:var(--acc,#3f8f5a);font-weight:900}'
 +'.kidStar{display:flex;gap:10px;align-items:baseline;padding:8px 0;border-top:1px solid #f4ead2}.kidStar:first-child{border-top:0}.kidStar b{flex:0 0 auto;font-size:14px;color:#a3741c;background:#fbf2dc;border-radius:99px;padding:3px 9px}.kidStar span{font-size:14.5px;line-height:1.55;color:#3a3226}'
 +'#kidView .kidQuote{font-size:16px;font-weight:800;color:#2b2720;background:#fbf4e4;border-radius:14px;padding:12px 14px;margin:0}'
 +'.kidHero{text-align:center;background:linear-gradient(180deg,#fff7ec,#fff)!important;border:1px solid #f0d7b0}.kidHero img{display:block;margin:0 auto;width:120px;height:120px;object-fit:contain}'
 +'.kidMini{font-size:14px;color:#7a6a4a;font-weight:700;margin-top:4px}.kidType{font-size:26px;font-weight:900;margin:4px 0 6px;word-break:keep-all}.kidOne{font-size:16px;font-weight:800;color:#2b2720;line-height:1.5;word-break:keep-all}'
 +'.kidChips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:10px}.kidChips span{font-size:12.5px;font-weight:800;padding:5px 10px;border-radius:999px;background:#f4ead4;color:#5a4a2a}'
 +'.kidSecT{font-weight:900;font-size:16.5px;color:#2d200c;margin-bottom:6px}#kidView p{font-size:15px;line-height:1.75;color:#3a3226;margin:0 0 8px;word-break:keep-all}#kidView ol,#kidView ul{margin:0;padding-left:20px}#kidView li{font-size:15px;line-height:1.75;color:#3a3226}'
 +'.kidLocked{border:1px solid #ecd9ad;background:#fffaf0}.kidH{font-weight:900;font-size:17px;color:#3a2a08;margin-bottom:8px}.kidLockRow{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid #f1e5c8}'
 +'.kidLockIco{white-space:nowrap;font-size:14px}.kidLockRow b{display:block;font-size:15px;color:#2d200c}.kidLockRow small{display:block;font-size:13px;color:#7a6a4a;line-height:1.5}'
 +'.kidLocked .ctaGold{width:100%;margin-top:12px}.kidPayNote{font-size:12.5px;color:#7a6a4a;text-align:center;margin-top:8px}'
 +'.kidSec{padding:10px 0;border-top:1px solid #f1e5c8}.kidSec:first-of-type{border-top:0}.kidNote{font-size:12.5px!important;color:#7a6a4a!important}'
 +'.kidShare{text-align:center;background:#fffaf0;border:1px solid #ecd9ad}.kidSub{font-size:13.5px;color:#7a6a4a;margin-bottom:10px}.kidFrame{min-height:200px;display:flex;align-items:center;justify-content:center}.kidFrame img{width:100%;max-width:360px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.12);-webkit-touch-callout:default}'
 +'.kidMore{display:flex;gap:8px;margin:12px 0}.kidMore button{flex:1;min-height:46px;border-radius:14px;border:1px solid #d9cba8;background:#fff;font-weight:800;color:#3a2a08}'
 +'.kidForm .ctaGold{width:100%;margin-top:12px}.kidIntro{display:flex;gap:12px;align-items:center;margin:6px 2px 4px;font-size:15px;line-height:1.55;color:#3a3226}.kidIntro img{width:72px;height:72px;object-fit:contain;flex:none}.kidBanner{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0;padding:14px 16px;border-radius:18px;border:1px solid #f0d7b0;background:linear-gradient(90deg,#fff3df,#fffaf2);text-align:left;cursor:pointer}'
 +'.kidBanner img{width:54px;height:54px;object-fit:contain}.kidBanner b{display:block;font-size:16px;color:#2d200c}.kidBanner small{display:block;font-size:13px;color:#7a5a2a;margin-top:2px}.kidBanner em{margin-left:auto;font-style:normal;font-weight:900;color:#a3541c;font-size:14px;white-space:nowrap}';
(document.head||document.documentElement).appendChild(css);
/* #kid 주소로 바로 들어오면 이 파일보다 화면 전환이 먼저 일어난다 → 불러진 뒤 한 번 더 그린다 */
function boot(){var s=document.getElementById('kid');if(s&&s.classList.contains('active')&&!document.querySelector('#kidView > *'))open();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
