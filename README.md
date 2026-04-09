# ⏳ 타임캡슐 — 미래의 나에게

> 소중한 추억, 편지, 사진을 디지털로 봉인하고 미래의 당신에게 전달하는 웹 서비스

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-green?logo=supabase)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38bdf8?logo=tailwindcss)

---

## 📌 서비스 소개

**타임캡슐**은 NFT 모티브의 디지털 타임캡슐 플랫폼입니다.  
편지를 쓰고, 사진·영상·음성을 업로드하여 캡슐에 담으면 설정한 날짜까지 **AES-256 암호화**로 봉인됩니다.  
개봉일이 되면 과거의 자신이 남긴 이야기를 다시 만날 수 있습니다.

---

## ✨ 주요 기능

| 기능 | 설명 |
|------|------|
| 🔐 **AES-256 암호화 봉인** | 개봉일 전까지 내용을 절대 볼 수 없음 |
| ⏱️ **실시간 카운트다운** | 개봉까지 남은 일/시/분/초 표시 |
| 🎨 **캡슐 테마 8종** | 일상·생일·새해다짐·졸업·여행·사랑·목표·챌린지 |
| 📁 **멀티미디어 저장** | 사진, 영상, 음성 파일 업로드 (각 50MB) |
| 💌 **과거의 나에게 답장** | 개봉 후 과거 자신에게 답장 작성 |
| ❤️ **좋아요** | 공개 캡슐에 좋아요/취소 |
| 🗑️ **캡슐 삭제** | 본인 캡슐 삭제 (Storage 파일 포함) |
| 🌌 **공개 캡슐 탐험** | 다른 사람의 공개 캡슐 열람 |
| 🕯️ **봉인 애니메이션** | 밀랍 도장 봉인 연출 |

---

## 🛠️ 기술 스택

**Frontend**
- [Next.js 14](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [TailwindCSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) — 애니메이션
- [Lucide React](https://lucide.dev/) — 아이콘

**Backend / DB**
- [Supabase](https://supabase.com/) — Auth, PostgreSQL, Storage
- Next.js API Routes (서버사이드 처리)

**암호화**
- [CryptoJS](https://github.com/brix/crypto-js) — AES-256

---

## 🚀 로컬 실행 방법

### 1. 저장소 클론
```bash
git clone https://github.com/yangsunwoo123/Time-capsule.git
cd Time-capsule
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 환경변수 설정
`.env.local.example`을 복사해서 `.env.local` 생성 후 값 입력:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
ENCRYPTION_SECRET=your_32_char_secret
NEXT_PUBLIC_ENCRYPTION_SECRET=your_32_char_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Supabase 설정
1. [supabase.com](https://supabase.com)에서 새 프로젝트 생성
2. `supabase-schema.sql` → SQL Editor에서 실행
3. `supabase-update-v2.sql` → SQL Editor에서 실행
4. Storage → `capsule-media` 버킷 생성

### 5. 개발 서버 실행
```bash
npm run dev
```
→ [http://localhost:3000](http://localhost:3000)

---

## 📁 프로젝트 구조

```
src/
├── app/
│   ├── api/capsules/         # 캡슐 CRUD API Routes
│   ├── capsule/[id]/         # 캡슐 상세 페이지
│   ├── dashboard/            # 내 캡슐 목록
│   ├── explore/              # 공개 캡슐 탐험
│   ├── login/ & signup/      # 인증 페이지
│   └── page.tsx              # 랜딩 페이지
├── components/
│   ├── CapsuleCard.tsx       # 캡슐 카드 컴포넌트
│   ├── CapsuleDetailClient.tsx # 캡슐 상세 뷰
│   ├── CountdownTimer.tsx    # 카운트다운 타이머
│   ├── CreateCapsuleForm.tsx # 캡슐 생성 폼 (3단계)
│   ├── SealAnimation.tsx     # 봉인 애니메이션
│   └── ...
├── lib/
│   ├── encryption.ts         # AES-256 암호화/복호화
│   ├── supabase/             # Supabase 클라이언트
│   └── utils.ts
└── types/index.ts            # TypeScript 타입 정의
```

---

## 🗄️ 데이터베이스 구조

```
capsules          — 타임캡슐 (암호화된 편지, 개봉일, 테마 등)
media_files       — 첨부 파일 (이미지/영상/음성)
profiles          — 사용자 프로필
capsule_likes     — 좋아요
```

---

## 📄 라이선스

MIT License © 2025 양선우
