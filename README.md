# RalDot

Expo 58 for iOS and Android, React + Vite for web. Use Node 24 and npm.

From this directory run:

    npm ci --legacy-peer-deps
    npm --prefix web ci
    npm test
    npm run web

Open the Vite URL. In another terminal run `npm start` and follow Expo's device instructions. To produce static web assets use `npm run build` and serve web/dist over HTTPS. If installing on a different OS and npm lacks a platform-specific optional binary, run npm install in web on that machine.

## Test with two people

Sign up with separate email addresses. Complete email verification if prompted, return to the app and sign in. Choose unique public usernames. Search for the other username and open the conversation on both devices. Send a message from each side. Verify history after signing in again. Only use test content until independently reviewed.

## Scope

Live mode uses the existing RalDot Supabase project in shared/config.js. Only the client publishable key belongs there. The backend requires the existing profiles and messages tables, RLS and Realtime publication. No database migrations are run by this client. Sessions are memory-only. The directory shows up to 80 members per prefix. Threads display the last 150 messages and resync every five seconds in addition to Realtime events. Messages are not end-to-end encrypted. Before launch configure production auth redirects, verify email delivery and test network interruptions, rate limits and permissions.

The standalone web demo preserves the original simulated stories, calls and profile screens. These are not live features. The mobile client focuses on accounts and direct chats. The app identifier is provisional. No store builds, signing credentials or deployment included.

## Chat update

The existing RalDot Supabase project already has database/002_chat.sql applied. Do not run it again. Use the updated clients on both sides for presence, typing and receipts. One check means stored, two mean the recipient opened the active thread at the latest messages. Older unread messages are marked through that point. Presence expires after 55 seconds without a heartbeat. Typing expires after 5 seconds. The inbox refreshes periodically and on message inserts. Counts cover the displayed directory results. Signed-in members can see usernames, profile photos and online activity. Use small JPEG avatars on mobile (350 KB after encoding to JPEG). Web images are resized to 384 pixels. Photos are stored in the database.
