-- Preflight for PostgreSQL 17: pgjwt was a legacy default extension.
-- No external dependents or application calls were found in production.
DROP EXTENSION IF EXISTS pgjwt RESTRICT;
