-- Function to create notifications for new applications
CREATE OR REPLACE FUNCTION create_application_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, message, metadata)
  VALUES (
    NEW.user_id,
    'application',
    'Application Submitted',
    'Your job application has been submitted successfully.',
    json_build_object(
      'application_id', NEW.id,
      'job_id', NEW.job_id
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to create notifications for profile views
CREATE OR REPLACE FUNCTION create_profile_view_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, message, metadata)
  VALUES (
    NEW.user_id,
    'profile_view',
    'Profile Viewed',
    CASE 
      WHEN NEW.viewer_company IS NOT NULL 
      THEN 'Someone from ' || NEW.viewer_company || ' viewed your profile.'
      ELSE 'Someone viewed your profile.'
    END,
    json_build_object(
      'viewer_company', NEW.viewer_company,
      'viewed_at', NEW.viewed_at
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to create notifications for new messages
CREATE OR REPLACE FUNCTION create_message_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, message, metadata)
  VALUES (
    NEW.user_id,
    'message',
    CASE 
      WHEN NEW.sender_name IS NOT NULL 
      THEN 'New message from ' || NEW.sender_name
      ELSE 'New message received'
    END,
    LEFT(NEW.content, 100) || CASE WHEN LENGTH(NEW.content) > 100 THEN '...' ELSE '' END,
    json_build_object(
      'message_id', NEW.id,
      'sender_name', NEW.sender_name,
      'sender_avatar', NEW.sender_avatar
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to create notifications for interview scheduling
CREATE OR REPLACE FUNCTION create_interview_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, message, metadata)
  VALUES (
    NEW.user_id,
    'interview',
    'Interview Scheduled',
    'Your interview has been scheduled for ' || TO_CHAR(NEW.scheduled_at, 'Mon DD, YYYY at HH:MI AM'),
    json_build_object(
      'interview_id', NEW.id,
      'application_id', NEW.application_id,
      'scheduled_at', NEW.scheduled_at,
      'interview_type', NEW.interview_type
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
DROP TRIGGER IF EXISTS application_notification_trigger ON applications;
CREATE TRIGGER application_notification_trigger
  AFTER INSERT ON applications
  FOR EACH ROW
  EXECUTE FUNCTION create_application_notification();

DROP TRIGGER IF EXISTS profile_view_notification_trigger ON profile_views;
CREATE TRIGGER profile_view_notification_trigger
  AFTER INSERT ON profile_views
  FOR EACH ROW
  EXECUTE FUNCTION create_profile_view_notification();

DROP TRIGGER IF EXISTS message_notification_trigger ON messages;
CREATE TRIGGER message_notification_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION create_message_notification();

DROP TRIGGER IF EXISTS interview_notification_trigger ON interviews;
CREATE TRIGGER interview_notification_trigger
  AFTER INSERT ON interviews
  FOR EACH ROW
  EXECUTE FUNCTION create_interview_notification();

-- Add metadata column to notifications table if it doesn't exist
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_created_at ON notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_is_read ON notifications(user_id, is_read);
