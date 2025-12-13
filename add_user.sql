INSERT INTO "User" (id, name, email, password, role, "isLocked", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'New User',
  'newuser@example.com',
  '$2b$10$Otbkan.QA8sh46wBTWHTiu2TrezJqXr0blXe2yKP7fZfHCAvV9GWu',
  'USER',
  false,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;
