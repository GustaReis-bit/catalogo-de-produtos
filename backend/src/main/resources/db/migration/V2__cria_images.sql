CREATE TABLE images (
    id           UUID        PRIMARY KEY,
    content_type VARCHAR(50) NOT NULL,
    data         BYTEA       NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL
);
