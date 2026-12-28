CREATE TABLE customer_profiles (
 owner_id TEXT PRIMARY KEY,
 display_name TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE orders (
 id TEXT PRIMARY KEY,
 invitation_id TEXT NOT NULL REFERENCES invitations(id),
 owner_id TEXT NOT NULL,
 plan TEXT NOT NULL CHECK(plan IN ('basic','premium','cinematic')),
 price INTEGER NOT NULL CHECK(price>=0),
 days INTEGER NOT NULL CHECK(days>0),
 status TEXT NOT NULL CHECK(status IN ('pending','paid_test','cancelled')),
 created_at TEXT NOT NULL,
 confirmed_at TEXT,
 activation_expires TEXT,
 request_key TEXT NOT NULL,
 UNIQUE(owner_id, request_key)
);
--> statement-breakpoint
CREATE INDEX orders_owner ON orders(owner_id,created_at DESC);
--> statement-breakpoint
CREATE INDEX orders_invitation ON orders(invitation_id,created_at DESC);
--> statement-breakpoint
CREATE UNIQUE INDEX orders_one_pending ON orders(invitation_id) WHERE status='pending';
