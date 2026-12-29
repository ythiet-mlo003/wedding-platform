CREATE TABLE member_access (
 owner_id TEXT PRIMARY KEY,
 username TEXT NOT NULL UNIQUE,
 salt TEXT NOT NULL,
 verifier TEXT NOT NULL,
 session_hash TEXT,
 expires INTEGER NOT NULL,
 window_start INTEGER NOT NULL DEFAULT 0,
 attempts INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
ALTER TABLE orders RENAME TO orders_rc6;
--> statement-breakpoint
CREATE TABLE orders (
 id TEXT PRIMARY KEY,
 invitation_id TEXT NOT NULL REFERENCES invitations(id),
 owner_id TEXT NOT NULL,
 plan TEXT NOT NULL CHECK(plan IN ('basic','premium','cinematic')),
 price INTEGER NOT NULL CHECK(price>=0),
 days INTEGER NOT NULL CHECK(days>0),
 status TEXT NOT NULL CHECK(status IN ('pending','paid_test','cancelled','active')),
 created_at TEXT NOT NULL,
 confirmed_at TEXT,
 activation_expires TEXT,
 request_key TEXT NOT NULL,
 UNIQUE(owner_id, request_key)
);
--> statement-breakpoint
INSERT INTO orders SELECT * FROM orders_rc6;
--> statement-breakpoint
DROP TABLE orders_rc6;
--> statement-breakpoint
CREATE INDEX orders_owner ON orders(owner_id,created_at DESC);
--> statement-breakpoint
CREATE INDEX orders_invitation ON orders(invitation_id,created_at DESC);
--> statement-breakpoint
CREATE UNIQUE INDEX orders_one_pending ON orders(invitation_id) WHERE status='pending';
