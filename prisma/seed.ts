import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 기본 주제 생성
  const topics = await prisma.topic.findMany();

  if (topics.length === 0) {
    await prisma.topic.createMany({
      data: [
        { name: "내 인생 최고의 쓰레기 애인", emoji: "💔", description: "최악의 연애 경험 공유", displayOrder: 1 },
        { name: "자기 전 떠오르는 흑역사", emoji: "😱", description: "잠들기 전 괴롭히는 과거 실수담", displayOrder: 2 },
        { name: "레전드 군대 썰", emoji: "🎖️", description: "군 복무 중 겪은 황당/웃픈 경험", displayOrder: 3 },
        { name: "한 번쯤 해보고 싶은 무모한 시도", emoji: "🚀", description: "도전하고 싶지만 망설이는 것들", displayOrder: 4 },
        { name: "회사에서 겪은 미친 상사", emoji: "🏢", description: "직장 내 갑질/황당 경험", displayOrder: 5 },
        { name: "이해 불가 우리 가족", emoji: "👨‍👩‍👧", description: "가족 간 황당한 에피소드", displayOrder: 6 },
      ],
    });
  }

  const allTopics = await prisma.topic.findMany();

  // 데모 유저 생성
  let demoUser = await prisma.user.findUnique({
    where: { email: "demo@example.com" },
  });

  if (!demoUser) {
    demoUser = await prisma.user.create({
      data: {
        email: "demo@example.com",
        emailVerified: new Date(),
      },
    });
  }

  // 추가 유저들 생성
  const userEmails = ["user1@test.com", "user2@test.com", "user3@test.com", "user4@test.com", "user5@test.com"];
  const users = [demoUser];

  for (const email of userEmails) {
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: { email, emailVerified: new Date() },
      });
    }
    users.push(user);
  }

  // 주제별 게시글 데이터
  const postsData = [
    // 💔 내 인생 최고의 쓰레기 애인
    {
      topicName: "내 인생 최고의 쓰레기 애인",
      posts: [
        {
          anonymousName: "군편지로차인여자",
          content: `3년 사귀던 남친이 군대 가고 2달 뒤에 편지로 이별 통보함. 이유가 뭐냐면 "군대 와서 생각해보니까 너랑 결혼은 아닌 것 같아"래. 면회도 못 오게 하고 카톡 차단하고 편지로만 통보하는 비겁함에 진짜 분노했음. 근데 진짜 웃긴 건 전역하고 연락 와서 "다시 만나자"고 했다는 거... 물론 씹었음.`,
          viewCount: 2847,
        },
        {
          anonymousName: "4년양다리피해자",
          content: `대학교 때 만난 전남친이 4년 동안 양다리 뛰고 있었음. 우연히 인스타에서 다른 여자랑 커플 사진 올린 거 발견해서 물어봤더니 "걔는 그냥 친구야" 이러다가 결국 삼자대면까지 감. 그 자리에서 둘 다 차고 나왔는데 그 뒤로 자살한다고 협박 문자 수십 통 옴. 경찰에 신고하니까 그제서야 멈춤. 진짜 사람 한 번 잘못 만나면 인생이 피폐해짐.`,
          viewCount: 3156,
        },
        {
          anonymousName: "절친한테여친뺏긴놈",
          content: `전여친이 헤어지자마자 내 친구랑 사귐. 근데 그 친구가 내 절친이었음. 둘이서 사귀면서 나한테는 숨기고 6개월 동안 나만 모르고 있었음. 알게 된 계기가 둘이 손잡고 걸어가는 거 우연히 목격함... 친구한테 따지니까 "너희 이미 헤어졌잖아 뭐가 문제야?"라고 함. 진짜 인간관계에 대한 신뢰가 완전히 무너짐.`,
          viewCount: 1923,
        },
        {
          anonymousName: "ATM수수료트라우마",
          content: `ATM 수수료 900원 때문에 편의점에서 버럭 소리 지른 전남친. 내가 현금 필요해서 편의점 ATM에서 뽑았는데 수수료 나온다고 왜 은행 안 갔냐고 진짜 미친 듯이 화냄. 사람들 다 쳐다보는데 창피해서 죽는 줄 알았음. 그때 깨달음. 이 사람이랑 평생 못 산다.`,
          viewCount: 4521,
        },
        {
          anonymousName: "1원단위더치페이녀",
          content: `데이트 비용 1원 단위까지 더치페이 요구하던 전남친. 밥 먹고 커피 마시고 영화 보면 본인 계산기 앱으로 정확히 반으로 나눠서 송금 요청함. 심지어 내 생일에도 그럼. "공평한 거잖아"라는데... 결국 1년 만에 헤어짐. 지금 남친은 "오늘 내가 쏠게" 이러는데 그때 내가 왜 그걸 참았나 싶음.`,
          viewCount: 2156,
        },
      ],
    },
    // 😱 자기 전 떠오르는 흑역사
    {
      topicName: "자기 전 떠오르는 흑역사",
      posts: [
        {
          anonymousName: "초딩얼짱도전했던과거",
          content: `초등학교 6학년 때 네이버 지식인에 셀카 올리면서 "저 귀여운가요? 솔직하게 평가해주세요"라고 함. 그것도 모자라서 "초딩 얼짱 도전합니다"라는 제목으로... 지금도 그 계정 살아있을까봐 무서워서 로그인 못 함. 제발 네이버가 오래된 계정 삭제해줬으면...`,
          viewCount: 5632,
        },
        {
          anonymousName: "교실에서노래부른흑역사",
          content: `고등학교 때 좋아하던 애한테 고백한다고 노래 불러줌. 교실에서. 점심시간에. 애들 다 있는데. 노래가 뭐였냐면 "고백"... 그것도 틀림. 가사도 중간에 까먹어서 멈춤. 그 애 반응? 그냥 "어... 고마워"하고 도망감. 졸업할 때까지 그 애랑 눈 못 마주침.`,
          viewCount: 3847,
        },
        {
          anonymousName: "교수님사랑해요외친사람",
          content: `대학교 MT에서 술 취해서 교수님한테 "교수님 진짜 제 인생의 은인이에요 사랑해요"라고 함. 그것도 큰 소리로. 여러 명 앞에서. 다음 주 수업 때 교수님이 나 보면서 웃으심... 4년 내내 그 교수님 수업 들을 때마다 생각남. 졸업한 지 3년 됐는데 아직도 자기 전에 생각나서 이불킥 함.`,
          viewCount: 2934,
        },
        {
          anonymousName: "선생님사랑해요벌칙남",
          content: `중학교 때 수업 중에 "쪽팔려 게임" 하다가 "선생님 사랑해요!"를 소리 질러야 하는 벌칙 당함. 진짜 질렀음. 수학 선생님이 한 5초 동안 멈추시더니 "...그래, 나도"라고 하심. 반 애들 폭소. 그 선생님 퇴직하실 때까지 마주칠 때마다 생각남.`,
          viewCount: 4123,
        },
        {
          anonymousName: "대표님앞에서방귀뀐신입",
          content: `회사 첫 출근 날 엘리베이터에서 방귀 뀜. 혼자인 줄 알았는데 뒤에 대표님 서 계셨음. 1층부터 15층까지 같이 탔음. 아무 말 없이... 지금 3년차인데 아직도 대표님 마주치면 그날 생각나서 인사만 하고 도망감.`,
          viewCount: 6789,
        },
      ],
    },
    // 🎖️ 레전드 군대 썰
    {
      topicName: "레전드 군대 썰",
      posts: [
        {
          anonymousName: "전역한달전비상걸린놈",
          content: `말년에 천안함 터짐. 전역 한 달 남겨놓고 비상 걸려서 완전군장하고 3일 밤새 대기함. 진짜 전쟁 나는 줄 알았음. 어머니한테 전화해서 "어머니 저 사랑해요"라고 했더니 어머니가 더 놀라심. 다행히 전역은 했는데 그때 심장 떨리던 거 아직도 생생함.`,
          viewCount: 7234,
        },
        {
          anonymousName: "훈련병롤하다걸린조교",
          content: `조교할 때 훈련병이 화장실 간다고 해서 보냈는데 30분이 지나도 안 옴. 찾으러 갔더니 화장실에서 폰으로 롤 하고 있었음. 훈련소에서 롤을... 어디서 폰을 구한 건지 아직도 의문임. 그 훈련병 결국 PX 앞에서 폰 압수당하고 울었음.`,
          viewCount: 4567,
        },
        {
          anonymousName: "북한방향으로공포탄쏜옆사람",
          content: `GOP 근무 중에 총기 수입 점검하다가 선임이 실수로 공포탄 발사함. 문제는 총구가 북한 방향이었음. 10분 뒤에 북한에서 확성기로 뭐라고 함... 중대장님 뛰어오시고 난리남. 그 선임 영창 갔다 와서 타부대 전출됨. 나는 그냥 옆에 있었는데 심장 멎는 줄 알았음.`,
          viewCount: 8923,
        },
        {
          anonymousName: "하사님버스박은운전병",
          content: `운전병이었는데 하사님이 "내가 한번 해볼게"라고 하시더니 45인승 버스를 운전하심. 결과? 부대 앞 가게 들이받음. 유리창 다 깨지고 버스 앞부분 박살남. 그 하사님 그 달에 전역하셨음... 가게 아저씨한테 사과하러 간 중대장님 표정이 아직도 기억남.`,
          viewCount: 5678,
        },
        {
          anonymousName: "500명분단밥만든취사병",
          content: `취사병이었는데 밥 할 때 소금이랑 설탕 바꿔 넣음. 500명분 밥이 달달함... 밥 한 톨 버리면 안 된다고 다 먹으라고 해서 단밥 먹는 500명 표정이 진짜 볼만했음. 다음 날부터 조미료 통에 이름 다 붙임.`,
          viewCount: 6234,
        },
      ],
    },
    // 🚀 한 번쯤 해보고 싶은 무모한 시도
    {
      topicName: "한 번쯤 해보고 싶은 무모한 시도",
      posts: [
        {
          anonymousName: "퇴사각서써놓은사축",
          content: `회사 때려치우고 제주도에서 한 달 살아보고 싶음. 아무것도 안 하고 그냥 바다 보면서 멍때리고. 카페에서 책 읽고. 혼자 밥 먹고. 현실은 연차 5일도 못 쓰는 사축이지만... 언젠간 꼭 할 거임. 퇴사 각서 미리 써놓음.`,
          viewCount: 3456,
        },
        {
          anonymousName: "3일만에포기하는성격",
          content: `유튜브 시작하고 싶음. 근데 얼굴 공개가 부담스러워서 고민 중. 브이로그 말고 그냥 게임이나 먹방 같은 거... 근데 또 시작하면 "아 이거 왜 시작했지" 할 것 같음. 매번 뭔가 시작하면 3일 만에 포기하는 성격이라.`,
          viewCount: 2134,
        },
        {
          anonymousName: "영어중학교수준워홀러",
          content: `해외에서 워홀 하고 싶음. 호주나 캐나다. 근데 영어를 못 함. 중학교 수준임. 그래도 한번 가서 부딪혀보고 싶음. 최악의 경우 한인 마트에서 일하면 되잖아... 라고 생각하는데 막상 비행기 표 예매하려면 손이 안 움직임.`,
          viewCount: 2876,
        },
        {
          anonymousName: "30대팬레터고민중",
          content: `좋아하는 연예인한테 팬레터 쓰고 싶음. 근데 30살 넘어서 팬레터가 좀 그런가? 중학생도 아니고... 그래도 그 사람 음악 듣고 위로받은 적이 많아서 고맙다고 말하고 싶음. 일단 편지지 샀음. 언제 쓸지는 모르겠음.`,
          viewCount: 1987,
        },
        {
          anonymousName: "번지점프같이갈사람구함",
          content: `번지점프 해보고 싶은데 무서움. 스카이다이빙은 더 무섭고. 근데 죽기 전에 한 번은 해봐야 할 것 같음. 인스타에 올릴 영상도 남기고 싶고... 누가 같이 가자고 하면 갈 것 같은데 아무도 안 그럼. 다들 무서운가봄.`,
          viewCount: 2543,
        },
      ],
    },
    // 🏢 회사에서 겪은 미친 상사
    {
      topicName: "회사에서 겪은 미친 상사",
      posts: [
        {
          anonymousName: "팀장딸결혼식주차요원",
          content: `팀장이 본인 딸 결혼식에 팀원들 주차 관리 시킴. 토요일에. 결혼식장 가서 차량 안내하고 식 끝나면 정리하래. 거절했더니 "팀워크가 부족하다"고 인사평가에 적음. 진짜 미쳐버림. 결국 그 팀장은 갑질로 신고당해서 좌천됨. 속이 시원했음.`,
          viewCount: 5678,
        },
        {
          anonymousName: "포스트잇때문에탈모온사람",
          content: `상사가 매일 아침마다 책상 정리 상태 검사함. 먼지 있으면 지적하고 물건 위치 바뀌면 또 지적함. 어느 날 포스트잇 위치가 다르다고 전 직원 앞에서 소리 지름. "이게 일하는 사람 책상이냐!" 소리 들으면서 원형탈모 생김. 결국 퇴사함.`,
          viewCount: 4532,
        },
        {
          anonymousName: "부장차세차시킨썰",
          content: `부장이 자기 개인 심부름 시킴. 세탁소에서 양복 찾아오라, 딸 학원 등록하러 가라, 마트에서 장봐오라... 한번은 본인 차 세차하고 오라고 함. 거절했더니 "요즘 애들은 융통성이 없어"라고 함. 어이가 없어서 그냥 웃음.`,
          viewCount: 3987,
        },
        {
          anonymousName: "공황와서퇴사한사람",
          content: `출근하자마자 상사가 뭐라고 하기 시작함. "어제 보고서 뭐냐 이게", "이 회사가 너 때문에 망해간다", "네가 월급 받을 자격이 있냐"... 매일 이러니까 심박수가 140 넘고 호흡이 안 됨. 공황 와서 화장실에서 30분 울다가 퇴사함.`,
          viewCount: 6234,
        },
        {
          anonymousName: "녹음해서임원퇴직시킨사람",
          content: `임원이 회식 때마다 술 강요함. "신입이 왜 안 마셔?", "회사 생활 오래 하고 싶으면 마셔"라고 함. 술 못 마신다고 했더니 "그럼 내일부터 출근 안 해도 돼"라고 함. 녹음해서 노동청 신고했더니 난리남. 결국 그 임원 퇴직함. 승리함.`,
          viewCount: 7123,
        },
      ],
    },
    // 👨‍👩‍👧 이해 불가 우리 가족
    {
      topicName: "이해 불가 우리 가족",
      posts: [
        {
          anonymousName: "9급인데장원급제래요",
          content: `엄마가 9급 공무원 합격했다고 온 동네방네 소문냄. 카톡 프사를 내 합격 사진으로 바꿈. 친척들한테 다 연락함. "우리 아들 장원급제했어요~"라고 함. 장원급제가 아닌데... 창피해서 명절에 못 감. 지금도 "9급이 뭐가 대단해"라고 하면 "너도 붙어봐"라고 하심.`,
          viewCount: 4321,
        },
        {
          anonymousName: "아빠퇴직금카페로날린사람",
          content: `아빠가 갑자기 반려동물 카페 차린다고 함. 50대 후반에. 평생 회사 다니시다가 퇴직금으로 카페를 왜... 동물 알러지도 있으시면서. 결국 1년 만에 폐업하심. 그 돈이면 연금 넣지... 지금은 다시 회사 다니심.`,
          viewCount: 3567,
        },
        {
          anonymousName: "수능망치고멜론간동생형",
          content: `동생이 갑자기 래퍼 하겠다고 함. 고3인데. 수능 한 달 남기고. 방에서 마이크 들고 랩 연습함. 부모님이 뭐라고 해도 안 들음. 결국 수능 망침. 근데 신기하게 지금 진짜 래퍼로 활동 중임. 멜론에 노래도 있음. 인정.`,
          viewCount: 5678,
        },
        {
          anonymousName: "옆에있는데3천만원이체당한손자",
          content: `할머니가 보이스피싱 당하심. 손자가 사고 났다고. 그 손자가 나임. 나 바로 옆에 있었는데 전화 받으시면서 3천만원 이체하심. "할머니 저 여기 있잖아요" 했는데 "아이고 우리 손자 다쳤대" 하시면서... 경찰 신고해서 돈은 찾음. 그 뒤로 할머니 폰 관리함.`,
          viewCount: 6789,
        },
        {
          anonymousName: "30살에첫사랑일기장들킨사람",
          content: `엄마가 내 방에서 일기장 찾아서 읽으심. 중학교 때 일기장을. 내가 30살인데. "이거 왜 가지고 있어?" 하면서 대청소한다고 뒤지심. 그 안에 첫사랑 이야기 다 있었음. 저녁 먹으면서 "그 애 지금 뭐 해?"라고 물어보심. 죽고 싶었음.`,
          viewCount: 4123,
        },
      ],
    },
  ];

  // 게시글 및 반응 생성
  for (const topicData of postsData) {
    const topic = allTopics.find((t) => t.name === topicData.topicName);
    if (!topic) continue;

    for (let i = 0; i < topicData.posts.length; i++) {
      const postData = topicData.posts[i];
      const randomUser = users[Math.floor(Math.random() * users.length)];

      const post = await prisma.post.create({
        data: {
          userId: randomUser.id,
          topicId: topic.id,
          anonymousName: postData.anonymousName,
          content: postData.content,
          viewCount: postData.viewCount,
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // 최근 7일 내
        },
      });

      // 랜덤 반응 추가
      const reactionTypes = ["laugh", "sad", "angry", "fire"];
      const numReactions = Math.floor(Math.random() * 20) + 5;

      for (let j = 0; j < numReactions; j++) {
        const randomReactionUser = users[Math.floor(Math.random() * users.length)];
        const randomType = reactionTypes[Math.floor(Math.random() * reactionTypes.length)];

        try {
          await prisma.reaction.create({
            data: {
              postId: post.id,
              userId: randomReactionUser.id,
              reactionType: randomType,
            },
          });
        } catch {
          // 중복 반응은 무시
        }
      }

    }
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
