-- Rows a database at the previous release holds, so later migrations run against data, not an empty table.
INSERT INTO "unit" ("id", "name", "factor") VALUES
  ('0193a0b2-0000-7000-8000-000000000001', 'metre', 1),
  ('0193a0b2-0000-7000-8000-000000000002', 'kilometre', 1000);
