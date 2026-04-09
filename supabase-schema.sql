-- ==========================================
-- 타임캡슐 Supabase 데이터베이스 스키마
-- Supabase SQL Editor에 복사해서 실행하세요
-- ==========================================

-- 캡슐 테이블
CREATE TABLE IF NOT EXISTS capsules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT,                          -- 평문 (선택적)
  encrypted_message TEXT,                -- AES-256 암호화된 편지
  unlock_date TIMESTAMPTZ NOT NULL,      -- 봉인 해제 날짜
  is_public BOOLEAN DEFAULT false,       -- 공개 여부
  cover_image_url TEXT,                  -- 커버 이미지 URL
  status TEXT DEFAULT 'locked' CHECK (status IN ('locked', 'unlocked', 'expired')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 미디어 파일 테이블
CREATE TABLE IF NOT EXISTS media_files (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  capsule_id UUID REFERENCES capsules(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT CHECK (file_type IN ('image', 'video', 'audio', 'document')),
  file_size BIGINT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 프로필 테이블 (auth.users 확장)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- updated_at 자동 업데이트 함수
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 트리거 설정
DROP TRIGGER IF EXISTS capsules_updated_at ON capsules;
CREATE TRIGGER capsules_updated_at
  BEFORE UPDATE ON capsules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 새 사용자 가입 시 프로필 자동 생성
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'username');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ==========================================
-- Row Level Security (RLS) 설정
-- ==========================================

ALTER TABLE capsules ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 캡슐 RLS 정책
DROP POLICY IF EXISTS "본인 캡슐 조회" ON capsules;
CREATE POLICY "본인 캡슐 조회" ON capsules
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "공개 캡슐 조회" ON capsules;
CREATE POLICY "공개 캡슐 조회" ON capsules
  FOR SELECT USING (is_public = true);

DROP POLICY IF EXISTS "캡슐 생성" ON capsules;
CREATE POLICY "캡슐 생성" ON capsules
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "캡슐 수정" ON capsules;
CREATE POLICY "캡슐 수정" ON capsules
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "캡슐 삭제" ON capsules;
CREATE POLICY "캡슐 삭제" ON capsules
  FOR DELETE USING (auth.uid() = user_id);

-- 미디어 파일 RLS 정책
DROP POLICY IF EXISTS "미디어 조회" ON media_files;
CREATE POLICY "미디어 조회" ON media_files
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM capsules
      WHERE capsules.id = media_files.capsule_id
        AND (capsules.user_id = auth.uid() OR capsules.is_public = true)
    )
  );

DROP POLICY IF EXISTS "미디어 생성" ON media_files;
CREATE POLICY "미디어 생성" ON media_files
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM capsules
      WHERE capsules.id = media_files.capsule_id
        AND capsules.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "미디어 삭제" ON media_files;
CREATE POLICY "미디어 삭제" ON media_files
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM capsules
      WHERE capsules.id = media_files.capsule_id
        AND capsules.user_id = auth.uid()
    )
  );

-- 프로필 RLS
DROP POLICY IF EXISTS "프로필 조회" ON profiles;
CREATE POLICY "프로필 조회" ON profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "프로필 수정" ON profiles;
CREATE POLICY "프로필 수정" ON profiles FOR UPDATE USING (auth.uid() = id);

-- ==========================================
-- Storage 버킷 생성
-- Supabase Dashboard > Storage에서 수동으로:
-- 버킷 이름: capsule-media
-- Public: false (RLS로 제어)
-- ==========================================
