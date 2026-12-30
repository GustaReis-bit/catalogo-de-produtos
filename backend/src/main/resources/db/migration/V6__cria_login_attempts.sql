CREATE TABLE login_attempts (
    ip         text PRIMARY KEY,
    attempts   integer NOT NULL,
    started_at timestamptz NOT NULL
);
