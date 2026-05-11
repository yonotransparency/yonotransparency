-- Run this SQL once in your Neon dashboard (SQL Editor tab) before going live.
  -- Neon dashboard → your project → SQL Editor → paste all → Run

  CREATE TABLE IF NOT EXISTS apps (
    id                  SERIAL       PRIMARY KEY,
    serial_number       INTEGER      NOT NULL,
    slug                TEXT         NOT NULL UNIQUE,
    name                TEXT         NOT NULL,
    category            TEXT         NOT NULL,
    icon_url            TEXT         NOT NULL,
    transparency_badge  TEXT         NOT NULL,
    rating              REAL,
    review_text         TEXT,
    verdict             TEXT,
    stars               INTEGER,
    download_url        TEXT,
    meta_title          TEXT,
    meta_description    TEXT,
    about_app           TEXT,
    key_features        TEXT,
    safety_protocol     TEXT,
    system_requirements TEXT,
    why_not_download    TEXT,
    faqs                TEXT,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS settings (
    id              SERIAL       PRIMARY KEY,
    site_name       TEXT         NOT NULL DEFAULT 'Transparency Portal',
    favicon_url     TEXT,
    logo_url        TEXT,
    tagline         TEXT,
    copyright_text  TEXT,
    about_text      TEXT,
    contact_text    TEXT,
    privacy_text    TEXT,
    terms_text      TEXT,
    disclaimer_text TEXT,
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS news (
    id          SERIAL       PRIMARY KEY,
    title       TEXT         NOT NULL,
    content     TEXT         NOT NULL,
    image_url   TEXT,
    link        TEXT,
    link_label  TEXT,
    published   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );
  