# DueTrack – INFR3120 Assignment 3

DueTrack is an assignment tracker for students: list every assignment with its course, deadline, priority and status, sorted by due date, with overdue and due-soon items flagged. Students sign in with GitHub or Google, and only the student who created an assignment can edit or delete it.

**Live site:** https://duetrack-644n.onrender.com/
**Author:** TJ Adetunji (101036512)

## Features

| Page                                                        | Route                                        | Access     |
| ----------------------------------------------------------- | -------------------------------------------- | ---------- |
| Splash / home page                                          | `GET /`                                      | Public     |
| All assignments (directory of the `assignments` collection) | `GET /assignments`                           | Public     |
| My assignments                                              | `GET /assignments?view=mine`                 | Signed in  |
| Add assignment (Create)                                     | `GET/POST /assignments/add`                  | Signed in  |
| Edit assignment (Update)                                    | `GET/POST /assignments/edit/:id`             | Owner only |
| Delete with confirmation (Delete)                           | `GET/POST /assignments/delete/:id`           | Owner only |
| Sign in                                                     | `GET /login`, `/auth/github`, `/auth/google` | Public     |
| Sign out                                                    | `POST /logout`                               | Signed in  |

## Run locally

```bash
npm install
cp .env.example .env   # then fill in the values
npm start
```

Open http://localhost:3000

## Environment variables (.env)

| Variable                                   | What it is                                                     |
| ------------------------------------------ | -------------------------------------------------------------- |
| `MONGO_URI`                                | MongoDB Atlas connection string                                |
| `SESSION_SECRET`                           | Long random string for signing session cookies                 |
| `BASE_URL`                                 | `http://localhost:3000` locally, your Render URL in production |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | From a GitHub OAuth App                                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From a Google Cloud OAuth client                               |

`.env` is listed in `.gitignore`, so credentials never reach GitHub. Each sign-in provider only switches on when both of its keys are set.

**OAuth callback URLs to register:**

- GitHub: `<BASE_URL>/auth/github/callback`
- Google: `<BASE_URL>/auth/google/callback`

## Project structure

- `app.js` – Express setup, sessions, Passport, routes, error handling
- `config/db.js` – MongoDB connection (reads `MONGO_URI` from `.env`)
- `config/passport.js` – GitHub and Google OAuth strategies
- `controllers/assignmentController.js` – CRUD logic
- `routes/` – `index.js` (home), `assignments.js` (CRUD), `auth.js` (sign in/out)
- `models/` – `User.js`, `Assignment.js` (Mongoose schemas)
- `middleware/auth.js` – sign-in guard and flash messages
- `utils/dates.js` – Toronto-time date helpers
- `views/` – EJS templates; `partials/` holds the shared header and footer

## Styling

- Bootstrap 5.3 via jsDelivr CDN (https://getbootstrap.com) – third-party stylesheet, also referenced in `views/partials/header.ejs`
- Font Awesome 6 Free via cdnjs (https://fontawesome.com) – icons
- Plus Jakarta Sans via Google Fonts (https://fonts.google.com/specimen/Plus+Jakarta+Sans)
- `public/stylesheets/style.css` – my own CSS (colours, hero, table, buttons)
- Logo (`public/images/logo.svg`) – original design for this project

## Sources and citations

- Project scaffold: express-generator (https://expressjs.com/en/starter/generator.html)
- Mongoose (https://mongoosejs.com), express-session (https://github.com/expressjs/session), connect-mongo (https://github.com/jdesboeufs/connect-mongo)
- Passport (https://www.passportjs.org), passport-github2, passport-google-oauth20
- dotenv (https://github.com/motdotla/dotenv)
- INFR3120 class project code
