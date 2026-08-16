CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Emails are stored lowercased, so a plain unique index is enough.
CREATE UNIQUE INDEX ux_users_email ON users (email);

CREATE TABLE champion_selections (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    champion_id VARCHAR(64) NOT NULL,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT ux_champion_selections_user_champion UNIQUE (user_id, champion_id)
);

CREATE INDEX ix_champion_selections_user ON champion_selections (user_id);
