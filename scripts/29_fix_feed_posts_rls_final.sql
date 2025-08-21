-- Etapa 1: Correções RLS para feed_posts
-- Ativar RLS
ALTER TABLE feed_posts ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
DROP POLICY IF EXISTS "select_feed_posts" ON feed_posts;
CREATE POLICY "select_feed_posts"
ON feed_posts
FOR SELECT
USING (
  visibility = 'public' OR user_id = auth.uid()
);

DROP POLICY IF EXISTS "insert_own_feed_posts" ON feed_posts;
CREATE POLICY "insert_own_feed_posts"
ON feed_posts
FOR INSERT
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "update_own_feed_posts" ON feed_posts;
CREATE POLICY "update_own_feed_posts"
ON feed_posts
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_feed_posts" ON feed_posts;
CREATE POLICY "delete_own_feed_posts"
ON feed_posts
FOR DELETE
USING (user_id = auth.uid());

-- Índices úteis
CREATE INDEX IF NOT EXISTS feed_posts_user_idx ON feed_posts (user_id);
CREATE INDEX IF NOT EXISTS feed_posts_created_idx ON feed_posts (created_at);

-- Trigger para setar user_id automaticamente
CREATE OR REPLACE FUNCTION set_feed_posts_user_id()
RETURNS trigger AS $$
BEGIN
  IF NEW.user_id IS NULL THEN
    NEW.user_id := auth.uid();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_set_feed_posts_user_id ON feed_posts;
CREATE TRIGGER trg_set_feed_posts_user_id
BEFORE INSERT ON feed_posts
FOR EACH ROW
EXECUTE FUNCTION set_feed_posts_user_id();
