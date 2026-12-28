CREATE TABLE guestbook (
 id TEXT PRIMARY KEY,
 invitation_id TEXT NOT NULL REFERENCES invitations(id),
 request_key TEXT NOT NULL,
 guest TEXT NOT NULL,
 message TEXT NOT NULL,
 visible INTEGER NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL,
 UNIQUE(invitation_id,request_key)
);
--> statement-breakpoint
CREATE INDEX guestbook_list ON guestbook(invitation_id,visible,created_at);
