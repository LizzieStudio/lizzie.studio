# Plan

These are my notes on how to architect the web migration.

I think we should use Cloudflare Durable objects with SQLite and Drizzle.
We should build the web app as a progressive web app, and bundle it for desktop.
The desktop version would be able to save to the cloud and locally.

Multiplayer would use WebRTC though PeerJS using Cloudflare STUN and TURN servers.
For the server we might use Hono, or just a custom server with fetch.
We'll use Supabase for auth and for storage of anything that isn't project related.
Supabase will provide JWTs and we'll use `jose` to check them in Cloudflare workers.
