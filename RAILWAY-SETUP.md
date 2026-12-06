# Setup order

## A. Railway (database + website)
1. Push the extracted project to a GitHub repo (the Mini 4WD shop, at the repo root).
2. Railway -> New Project -> Deploy from GitHub repo (pick that repo).
3. In the same project: + New -> Database -> PostgreSQL.
4. Web service -> Variables:
   DATABASE_URL = ${{Postgres.DATABASE_URL}}   (reference variable)
   PAYLOAD_SECRET = any long random string
   NIXPACKS_NODE_VERSION = 24   (project needs Node 24+)
5. Settings -> Networking -> Generate Domain. Open it, go to /admin and create the first admin.

## B. APK (GitHub Actions)
1. Copy the .github folder and android-wrapper folder into the same repo (or a second repo).
2. Edit android-wrapper/capacitor.config.json: replace server.url with your Railway domain.
3. GitHub -> Actions -> "Build Android APK" -> Run workflow.
4. Download the "mini4wd-shop-apk" artifact, unzip, install app-debug.apk on your phone.
