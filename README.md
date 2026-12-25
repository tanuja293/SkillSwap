# SkillSwap
React frontend, Spring Boot REST API, MySQL. The frontend also runs alone (no data stored).

## Install (Windows)
Git, JDK 17+, Maven, MySQL 8, and Node.js LTS (used only to build React; no Node server). Open the folder in VS Code; import `backend` into Eclipse as a Maven project.

## Run (PowerShell, from the project folder)
    cmd /c "mysql -u root -p < database\schema.sql"
    cd backend
    $env:DB_USERNAME="root"
    $env:DB_PASSWORD="your-password"
    mvn spring-boot:run
Second terminal:

    cd frontend
    copy .env.example .env
    npm install
    npm run dev
Open http://localhost:5173. Send the form, then run `SELECT * FROM submissions;` in MySQL to confirm the connection.

## API
- `GET /api/skills` → 200, list of {id, name, category, description}
- `POST /api/submissions` with {name, teach, learn} → 201 {id}, or 400 {message}

There is deliberately no public list, edit or delete of submissions: that needs a login.

## Deploy to HostPeppy (static)
1. Delete `frontend\.env` (otherwise the live site will call localhost).
2. `npm run build`
3. Upload the contents of `frontend\dist` (index.html at the top level).
4. Open the public link on a phone and test search, filter and form.

## Deploy the backend (optional)
Needs a host that runs Java and a MySQL database; check current free limits before choosing. Run schema.sql there, `mvn package`, run the jar with DB_URL, DB_USERNAME, DB_PASSWORD and FRONTEND_URL (site origin, no trailing slash). Set VITE_API_URL to the HTTPS API address, rebuild and re-upload. Most hosts can deploy from your GitHub repository.

## Push to GitHub
    git init
    git add .
    git commit -m "SkillSwap"
    git branch -M main
    git remote add origin YOUR_REPOSITORY_URL
    git push -u origin main

## Troubleshooting
- Access denied: check DB_USERNAME and DB_PASSWORD.
- Schema validation error: run schema.sql.
- Skills do not load: start the backend; check VITE_API_URL and FRONTEND_URL, then restart.
- Blank page after upload: upload the contents of dist, not the source folder.
