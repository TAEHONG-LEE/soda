# SODA (대나무숲) 개발 진행 로그

## 프로젝트 정보
- **프로젝트명**: SODA (대나무숲)
- **개발 시작일**: 2026-01-01
- **마지막 업데이트**: 2026-01-02 14:00
- **상태**: MVP 개발 완료 + 토끼굴 패턴 적용 + 익명 로그인

---

## 현재 진행 상황

### Phase 1: 프로젝트 초기화 (완료)
- [x] 기획서 분석 완료
- [x] Next.js 14 프로젝트 초기화
- [x] 필수 패키지 설치 (Prisma 6, NextAuth 4, Zustand, Lucide 등)
- [x] Prisma 데이터베이스 스키마 설정 (SQLite)
- [x] 프로젝트 구조 설정

### Phase 2: 인증 시스템 (완료)
- [x] NextAuth.js v4 설정
- [x] 소셜 로그인 (Google + 데모 계정)
- [x] 세션 관리 (JWT 전략)
- [x] 로그인 페이지 UI

### Phase 3: 핵심 기능 (완료)
- [x] 주제(Topics) 시스템 - 6개 기본 주제 시드
- [x] 글쓰기(Posts) 시스템 - CRUD 완료
- [x] 메인 피드 - 무한 스크롤, 주제별 필터링
- [x] 댓글 시스템 - 댓글/대댓글 지원 (1 depth)
- [x] 반응(이모지) 시스템 - 4종 이모지 (😂😢🤬🔥)
- [x] 신고 기능 - Server Action 완료

### Phase 4: 추가 페이지 (완료)
- [x] 게시글 상세 페이지
- [x] 글쓰기 페이지
- [x] 마이페이지
- [x] 검색 페이지

### Phase 5: UI/UX (완료)
- [x] 반응형 디자인 (모바일 우선)
- [x] 다크모드 지원
- [x] 모바일 하단 네비게이션
- [x] 로딩 스켈레톤
- [x] 한글 폰트 (Noto Sans KR)

### Phase 6: 테스트 및 마무리 (완료)
- [x] 빌드 테스트 통과
- [x] Prisma 버전 호환성 수정 (v7 -> v6)
- [x] NextAuth 버전 호환성 수정 (v5 -> v4)
- [x] 정적/동적 페이지 최적화

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 16.1.1 (App Router) |
| 언어 | TypeScript |
| 스타일링 | Tailwind CSS |
| 데이터베이스 | SQLite + Prisma 6 |
| 인증 | NextAuth.js v4 |
| 상태관리 | Zustand (준비됨) |
| 아이콘 | Lucide React |
| 폰트 | Noto Sans KR |

---

## 개발 로그

### 2026-01-02 14:00
- 익명 로그인 시스템 구현
  - "익명으로 시작하기" 원클릭 버튼
  - 자동 닉네임 생성 (예: "행복한판다123")
  - Google 로그인 시 닉네임 변경 가능
  - 마이페이지에 닉네임 편집 기능 추가
  - 익명 사용자/Google 계정 구분 표시
  - 활동 통계 (작성 글/댓글 수) 표시
- User 모델에 nickname, isAnonymous 필드 추가
- 빌드 테스트 통과

### 2026-01-02 13:30
- 양방향 스와이프 네비게이션 추가
  - 이전 글 미리보기 (상단)
  - 스와이프 다운으로 이전 글 이동
  - 드래그 중 힌트 표시 ("놓으면 이전/다음 글로")
  - 헤더에 현재 위치 표시 (예: "3/30")
  - 첫 번째 글 표시
- 빌드 테스트 통과

### 2026-01-02 13:15
- "토끼굴" 패턴 UX 적용
  - 메인 피드: 에타 스타일 목록 유지
  - 상세 페이지: 스와이프로 다음 글 연속 탐색
  - 하단에 "다음 글 미리보기" 표시 → 호기심 유발
  - 스와이프 업으로 자연스럽게 다음 글 전환
  - 한번 들어오면 계속 탐색하게 되는 중독성 있는 UX
- SwipeableDetail 컴포넌트 구현
  - 터치 스와이프 지원
  - 키보드 네비게이션 (j/k, 화살표)
  - 부드러운 애니메이션 전환
  - 댓글 섹션 포함
- getPostsForSwiper 액션 추가
- 빌드 테스트 통과

### 2026-01-02 12:00
- 샘플 데이터 시드 스크립트 생성 (prisma/seed.ts)
- 6개 주제별 샘플 게시글 30개 추가
- 데모 사용자 5명 생성
- 랜덤 반응 데이터 추가

### 2026-01-02 11:30
- 빌드 테스트 성공
- Prisma v7 -> v6 다운그레이드 (호환성)
- NextAuth v5 -> v4 방식으로 수정
- 페이지 동적/정적 렌더링 최적화
- MVP 개발 완료

### 2026-01-02 11:10
- 마이페이지, 검색 페이지 구현 완료
- 검색 API 라우트 구현
- 로그인 페이지 Suspense 적용

### 2026-01-02 11:00
- 게시글 상세 페이지 구현
- 댓글 컴포넌트 (CommentSection, CommentItem) 구현
- 반응 버튼 컴포넌트 구현

### 2026-01-02 10:50
- 메인 피드 페이지 구현
- FeedClient 컴포넌트 구현 (무한 스크롤)
- TopicTabs 컴포넌트 구현

### 2026-01-02 10:40
- Server Actions 구현 (posts, comments, reactions, reports, topics)
- PostCard 컴포넌트 구현

### 2026-01-02 10:30
- UI 컴포넌트 생성 (Button, Card, Input, Textarea)
- 레이아웃 컴포넌트 생성 (Header, BottomNav)

### 2026-01-02 10:20
- NextAuth.js 설정 완료
- SessionProvider 구현
- 타입 정의 완료

### 2026-01-02 10:00
- Prisma 스키마 설계 완료
- 데이터베이스 마이그레이션 완료
- 프로젝트 디렉토리 구조 정리

### 2026-01-01 21:12
- 프로젝트 시작
- 기획서 분석 완료
- Next.js 프로젝트 초기화

---

## 프로젝트 구조

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   └── search/route.ts
│   ├── login/page.tsx
│   ├── write/page.tsx
│   ├── post/[id]/page.tsx
│   ├── mypage/page.tsx
│   ├── search/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── actions/
│   ├── posts.ts
│   ├── comments.ts
│   ├── reactions.ts
│   ├── reports.ts
│   └── topics.ts
├── components/
│   ├── comment/
│   │   ├── comment-section.tsx
│   │   └── comment-item.tsx
│   ├── feed/
│   │   └── feed-client.tsx
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── bottom-nav.tsx
│   │   └── topic-tabs.tsx
│   ├── post/
│   │   ├── post-card.tsx
│   │   └── reaction-buttons.tsx
│   ├── providers/
│   │   └── session-provider.tsx
│   └── ui/
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       └── textarea.tsx
├── lib/
│   ├── auth.ts
│   ├── db/index.ts
│   └── utils.ts
└── types/
    ├── index.ts
    └── next-auth.d.ts
```

---

## 데이터베이스 스키마

```
User          - 사용자 (소셜 로그인)
├── Account   - OAuth 계정 연결
├── Session   - 세션 관리
├── Post      - 게시글
├── Comment   - 댓글
├── Reaction  - 반응
└── Report    - 신고

Topic         - 주제 카테고리
└── Post      - 해당 주제의 게시글들
```

---

## 실행 방법

```bash
# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 프로덕션 실행
npm start

# Prisma Studio (DB 관리)
npx prisma studio

# 샘플 데이터 시드
npx tsx prisma/seed.ts
```

---

## 환경 변수 (.env)

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# OAuth (선택사항)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

---

## 주요 기능

### 1. 익명 게시글
- 주제 선택 후 글 작성
- 자동 익명 닉네임 생성 (대나무#XXXX)
- 50~2000자 제한
- 비프리미엄 사용자 하루 3개 제한

### 2. 반응 시스템
- 😂 ㅋㅋㅋ
- 😢 공감
- 🤬 같이 욕해줌
- 🔥 레전드

### 3. 댓글 시스템
- 익명 댓글
- 대댓글 지원 (1 depth)
- 500자 제한

### 4. 검색
- 게시글 본문 검색
- 실시간 검색 (디바운스)

---

## 향후 개발 계획

1. **AI 콘텐츠 필터링**
   - OpenAI Moderation API 연동
   - 부적절 콘텐츠 자동 차단

2. **프리미엄 구독**
   - 결제 시스템 연동
   - VIP 전용 기능

3. **푸시 알림**
   - 댓글/반응 알림

4. **모바일 앱**
   - React Native 버전

---

*MVP 개발 완료 - 2026-01-02*
