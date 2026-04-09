-- ==========================================
-- 타임캡슐 v2 업데이트 스키마
-- Supabase SQL Editor에서 실행하세요
-- ==========================================

-- 캡슐 테이블에 새 컬럼 추가
ALTER TABLE capsules ADD COLUMN IF NOT EXISTS theme TEXT DEFAULT 'daily'
  CHECK (theme IN ('daily', 'birthday', 'newyear', 'graduation', 'travel', 'love', 'goal', 'challenge'));

ALTER TABLE capsules ADD COLUMN IF NOT EXISTS unlock_reaction TEXT;        -- 개봉 후 과거의 나에게 쓰는 답장
ALTER TABLE capsules ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0; -- 조회수
ALTER TABLE capsules ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0; -- 좋아요 수

-- 좋아요 테이블
CREATE TABLE IF NOT EXISTS capsule_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  capsule_id UUID REFERENCES capsules(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(capsule_id, user_id)
);

ALTER TABLE capsule_likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "좋아요 조회" ON capsule_likes;
CREATE POLICY "좋아요 조회" ON capsule_likes FOR SELECT USING (true);

DROP POLICY IF EXISTS "좋아요 추가" ON capsule_likes;
CREATE POLICY "좋아요 추가" ON capsule_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "좋아요 삭제" ON capsule_likes;
CREATE POLICY "좋아요 삭제" ON capsule_likes
  FOR DELETE USING (auth.uid() = user_id);

-- 좋아요 수 자동 업데이트 함수
CREATE OR REPLACE FUNCTION update_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE capsules SET like_count = like_count + 1 WHERE id = NEW.capsule_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE capsules SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.capsule_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_like_change ON capsule_likes;
CREATE TRIGGER on_like_change
  AFTER INSERT OR DELETE ON capsule_likes
  FOR EACH ROW EXECUTE FUNCTION update_like_count();
