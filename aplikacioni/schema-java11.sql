-- Java 11: njoftimet personale për përgjigjet e kërkesave.
-- Ekzekutoje në Neon pas schema-java10.sql.
CREATE TABLE IF NOT EXISTS njoftimet (
  id BIGSERIAL PRIMARY KEY,
  kerkesa_id BIGINT NOT NULL REFERENCES kerkesat(id) ON DELETE CASCADE,
  marresi_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  lloji_pergjigjes TEXT NOT NULL
    CHECK (lloji_pergjigjes IN ('E pranuar')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  CONSTRAINT njoftimet_kerkesa_marresi_lloji_unique
    UNIQUE (kerkesa_id, marresi_id, lloji_pergjigjes)
);

CREATE INDEX IF NOT EXISTS njoftimet_marresi_created_at_idx
  ON njoftimet (marresi_id, created_at DESC);
