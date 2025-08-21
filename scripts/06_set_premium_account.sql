-- Script to make test account premium
-- Set the test account as premium user
UPDATE auth.users 
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'), 
  '{is_premium}', 
  'true'
)
WHERE email = 'paiosopalheiros@gmail.com';

-- Also update the user_profiles table if it exists
UPDATE user_profiles 
SET is_premium = true, 
    premium_since = NOW()
WHERE email = 'paiosopalheiros@gmail.com';

-- If user doesn't exist in profiles, create the profile
INSERT INTO user_profiles (
  id, 
  email, 
  full_name, 
  is_premium, 
  premium_since,
  created_at
)
SELECT 
  id,
  email,
  COALESCE(raw_user_meta_data->>'full_name', 'Test User'),
  true,
  NOW(),
  NOW()
FROM auth.users 
WHERE email = 'paiosopalheiros@gmail.com'
AND NOT EXISTS (
  SELECT 1 FROM user_profiles WHERE email = 'paiosopalheiros@gmail.com'
);
