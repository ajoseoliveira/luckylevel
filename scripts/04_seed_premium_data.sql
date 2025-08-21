-- Seed data for premium system

-- Make some users premium
UPDATE users SET is_premium = true, premium_expires_at = NOW() + INTERVAL '1 year' 
WHERE email IN ('angelica@example.com', 'john@example.com');

-- Insert sample job posts
INSERT INTO job_posts (user_id, title, description, company_name, location, job_type, salary_min, salary_max, requirements, benefits) VALUES
(
  (SELECT id FROM users WHERE email = 'angelica@example.com' LIMIT 1),
  'Senior UI/UX Designer',
  'We are looking for a talented Senior UI/UX Designer to join our growing team. You will be responsible for creating intuitive and engaging user experiences across our digital products.',
  'TechCorp Inc.',
  'San Francisco, CA',
  'full-time',
  80000,
  120000,
  ARRAY['5+ years of UI/UX design experience', 'Proficiency in Figma and Adobe Creative Suite', 'Strong portfolio demonstrating user-centered design', 'Experience with design systems'],
  ARRAY['Health insurance', 'Flexible working hours', 'Remote work options', '401k matching', 'Professional development budget']
),
(
  (SELECT id FROM users WHERE email = 'angelica@example.com' LIMIT 1),
  'Frontend Developer - React',
  'Join our development team as a Frontend Developer specializing in React. You will work on building modern web applications with cutting-edge technologies.',
  'StartupXYZ',
  'Remote',
  'full-time',
  70000,
  100000,
  ARRAY['3+ years of React development', 'TypeScript experience', 'Knowledge of modern CSS frameworks', 'Git version control'],
  ARRAY['Fully remote', 'Flexible schedule', 'Stock options', 'Learning stipend']
),
(
  (SELECT id FROM users WHERE email = 'john@example.com' LIMIT 1),
  'Product Manager',
  'We are seeking an experienced Product Manager to drive product strategy and execution. You will work closely with engineering, design, and business teams.',
  'InnovateLabs',
  'New York, NY',
  'full-time',
  90000,
  130000,
  ARRAY['5+ years of product management experience', 'Strong analytical skills', 'Experience with agile methodologies', 'Excellent communication skills'],
  ARRAY['Comprehensive health benefits', 'Unlimited PTO', 'Equity package', 'Professional development']
);
