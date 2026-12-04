-- Migration 001: Enable required PostgreSQL extensions
-- Purpose: Enable pgcrypto for UUID generation, citext for case-insensitive email, btree_gist for exclusion constraints

-- Enable pgcrypto extension (provides gen_random_uuid())
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enable citext extension (provides case-insensitive text type)
CREATE EXTENSION IF NOT EXISTS citext;

-- Enable btree_gist extension (required for tstzrange exclusion constraints on hire availability)
CREATE EXTENSION IF NOT EXISTS btree_gist;