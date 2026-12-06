INSERT INTO users (name, email, password_hash, role)
VALUES
  ('Demo Organizer', 'organizer@eventhub.test', '$2a$10$NK5xHNhTMcqP/MZtt1kII.BKpSUvIa0aCidPbEUhxUtM4msRxL.6W', 'organizer'),
  ('Demo Participant', 'participant@eventhub.test', '$2a$10$NK5xHNhTMcqP/MZtt1kII.BKpSUvIa0aCidPbEUhxUtM4msRxL.6W', 'participant')
ON CONFLICT (email) DO NOTHING;

INSERT INTO events (organizer_id, title, description, event_date, event_time, venue, registration_deadline, capacity, fee)
SELECT id, 'Software Engineering Workshop', 'A practical workshop on requirements, design, testing, and deployment.', CURRENT_DATE + 14, '10:00', 'EWU Innovation Lab', CURRENT_DATE + 12, 40, 0
FROM users WHERE email = 'organizer@eventhub.test'
AND NOT EXISTS (SELECT 1 FROM events WHERE title = 'Software Engineering Workshop');
