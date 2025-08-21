-- Insert sample companies
INSERT INTO companies (name, logo_url, industry, vacancy_count) VALUES
('Amazon', '/placeholder.svg?height=40&width=40', 'E-commerce', 8),
('Shopify', '/placeholder.svg?height=40&width=40', 'E-commerce', 1),
('Google', '/placeholder.svg?height=40&width=40', 'Technology', 2);

-- Insert sample jobs
INSERT INTO jobs (company_id, title, description, location, salary_range) 
SELECT 
  c.id,
  CASE 
    WHEN c.name = 'Amazon' THEN 'Senior UX Designer'
    WHEN c.name = 'Shopify' THEN 'Product Designer'
    ELSE 'UI/UX Designer'
  END,
  'Join our team and create amazing user experiences',
  'Remote',
  '$80,000 - $120,000'
FROM companies c;

-- Create a function to initialize user profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', 'Angelica Greeze'));
  
  -- Insert sample experience
  INSERT INTO user_experience (user_id, title, company, location, start_date, is_current, duration) VALUES
  (NEW.id, 'UI / UX Designer', 'Ideologist Team', 'Remote', '2022-01-01', true, '8 Mos'),
  (NEW.id, 'UI Designer', 'Typobranding', 'Fulltime', '2022-01-01', false, '8 Mos');
  
  -- Insert sample education
  INSERT INTO user_education (user_id, institution, degree, field_of_study, start_year, end_year, duration) VALUES
  (NEW.id, 'Oxford University', 'Student', 'Software Engineering', 2018, 2021, '3 Yrs'),
  (NEW.id, 'Oxford Vocational High School', 'Student', 'Software Engineering', 2015, 2018, '3 Yrs');
  
  -- Insert sample skills
  INSERT INTO user_skills (user_id, skill_name, skill_type) VALUES
  (NEW.id, 'UI', 'design'),
  (NEW.id, 'UX', 'design'),
  (NEW.id, 'Website Design', 'design'),
  (NEW.id, 'Mobile Design', 'design'),
  (NEW.id, '8+', 'experience');
  
  -- Insert sample notifications
  INSERT INTO notifications (user_id, type, title, message, created_at) VALUES
  (NEW.id, 'application', 'Application Submitted', 'Sep 4, 2024 at 12:14 am', NOW() - INTERVAL '2 days'),
  (NEW.id, 'review', 'Application Under Review', 'Feb 21, 2024 at 03:05 pm', NOW() - INTERVAL '5 days'),
  (NEW.id, 'message', 'Ammark Send You a Message', 'Aug 18, 2024 at 06:12 pm', NOW() - INTERVAL '1 day'),
  (NEW.id, 'update', 'Patch Note Update to 2.0', 'Aug 3, 2024 at 16:10 am', NOW() - INTERVAL '3 days'),
  (NEW.id, 'rejection', 'Application Rejected', 'Feb 21, 2024 at 03:05 pm', NOW() - INTERVAL '7 days');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
