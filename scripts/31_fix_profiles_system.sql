-- Creating profiles table with auto-creation trigger
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY,
  full_name text,
  avatar_url text,
  is_premium boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_profiles_public" ON profiles;
CREATE POLICY "select_profiles_public" ON profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles
FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Auto-create profile trigger
CREATE OR REPLACE FUNCTION ensure_profile()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id)
  VALUES (auth.uid())
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_ensure_profile ON auth.users;
CREATE TRIGGER trg_ensure_profile
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION ensure_profile();
