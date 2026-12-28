CREATE TABLE invitations (
 id TEXT PRIMARY KEY,
 slug TEXT NOT NULL UNIQUE,
 owner_id TEXT NOT NULL,
 customer_label TEXT NOT NULL,
 template_key TEXT NOT NULL,
 draft_json TEXT NOT NULL,
 draft_expires TEXT NOT NULL,
 live_json TEXT,
 live_expires TEXT,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','hidden','archived')),
 version INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL,
 published_at TEXT
);
--> statement-breakpoint
CREATE INDEX invitations_owner_updated ON invitations(owner_id, updated_at DESC);
--> statement-breakpoint
CREATE TABLE media_assets (
 id TEXT PRIMARY KEY,
 invitation_id TEXT NOT NULL REFERENCES invitations(id),
 object_key TEXT NOT NULL UNIQUE,
 content_type TEXT NOT NULL,
 size_bytes INTEGER NOT NULL CHECK(size_bytes > 0),
 original_label TEXT NOT NULL,
 rights_ack INTEGER NOT NULL CHECK(rights_ack = 1),
 created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX media_invitation ON media_assets(invitation_id);
--> statement-breakpoint
CREATE TABLE rsvps (
 id TEXT PRIMARY KEY,
 invitation_id TEXT NOT NULL REFERENCES invitations(id),
 request_key TEXT NOT NULL,
 guest TEXT NOT NULL,
 attending INTEGER NOT NULL CHECK(attending IN (0,1)),
 party INTEGER NOT NULL CHECK(party BETWEEN 0 AND 5),
 wish TEXT NOT NULL,
 notice_version TEXT NOT NULL,
 submitted_at TEXT NOT NULL,
 UNIQUE(invitation_id,request_key)
);
--> statement-breakpoint
CREATE INDEX rsvps_invitation ON rsvps(invitation_id,submitted_at DESC);
--> statement-breakpoint
CREATE TABLE rsvp_limits (
 invitation_id TEXT NOT NULL,
 minute INTEGER NOT NULL,
 count INTEGER NOT NULL,
 PRIMARY KEY(invitation_id, minute)
);
--> statement-breakpoint
CREATE TABLE audit_log (
 id TEXT PRIMARY KEY,
 invitation_id TEXT NOT NULL,
 actor_id TEXT NOT NULL,
 action TEXT NOT NULL,
 occurred_at TEXT NOT NULL
);
