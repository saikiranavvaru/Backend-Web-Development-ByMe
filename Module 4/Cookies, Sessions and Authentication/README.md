# LU48 Session Authentication

## Setup

Use Node.js 20 or newer and run these commands from this project folder.

```sh
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
npm install
```

In PowerShell, use `Copy-Item .env.example .env` for the copy. Put the generated value in `COOKIE_SECRET` in `.env`. Then initialize the SQLite database, seed the demo user, and start Express.

```sh
npm run setup
npm start
```

`npm run setup` generates Prisma Client, applies the schema, and runs the seed. To reseed an initialized database, run `npm run db:seed`. The local demo account is `sam@example.com` with password `SessionDemo!48`.

## Verify with curl

Keep the API running on port 3000. Run the commands below in a second terminal. Use `curl.exe` and `Copy-Item cookies.txt old-cookies.txt -Force` on Windows. In PowerShell, you can also use Postman with the same JSON body and enable its cookie jar.

```sh
curl -i -c cookies.txt --json '{"email":" Sam@Example.COM ","password":"SessionDemo!48"}' http://localhost:3000/auth/login
cp cookies.txt old-cookies.txt
curl -i -b cookies.txt http://localhost:3000/auth/me
curl -i http://localhost:3000/auth/me
curl -i -b 'sid=s%3Ainvalid.signature' http://localhost:3000/auth/me
curl -i -X POST -b cookies.txt -c cookies.txt http://localhost:3000/auth/logout
curl -i -b old-cookies.txt http://localhost:3000/auth/me
curl -i -X POST http://localhost:3000/auth/logout
```

Login returns `200` with `user.id`, `user.name`, and `user.email`, plus a signed `sid` cookie with `HttpOnly`, `SameSite=Lax`, `Path=/`, and an expiration. The first identity request returns `200` with the same fields. Missing and altered cookies return `401`. Logout returns `204` with a clearing `Set-Cookie` header. Replaying the saved old cookie returns `401` and a second logout returns `204`. Wrong-password and unknown-account logins both return the same `401` JSON.

To inspect the production cookie flag, restart with `NODE_ENV=production npm start` (PowerShell `$env:NODE_ENV = 'production'; npm.cmd start`) and repeat login to see `Secure` in `Set-Cookie`. Serve the production API over HTTPS when testing cookie replay. Local HTTP uses `COOKIE_SECURE=false`. Production always sets `Secure`.

## Session storage

The signed cookie contains an opaque random session ID. The in-memory store keeps the user ID and expiration, and Prisma supplies the current identity after session validation. `SESSION_TTL_MS` defaults to one hour. The store is for learning and local execution. Production needs a shared expiring store such as Redis so that all API instances can resolve and revoke sessions.
