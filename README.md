# DesignOrbit

DesignOrbit is a responsive design-discovery and creative-team showcase inspired by the supplied three-phone UI reference.

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Node.js
- Express

No React, frontend framework, bundler, or database is required.

## Features

- Three-device inspired layout: project case study, discovery dashboard and creative agency profile.
- Search project titles, categories, creators and descriptions.
- Filter projects by All, Best Project and SaaS.
- Featured design project with like interaction.
- Top creative teams and individual team profiles.
- Team project gallery and follow/unfollow.
- Contact modal connected to an Express API.
- Saved / liked project state stored in browser localStorage.
- Responsive desktop, tablet and mobile layouts.

## Run locally

Requires Node.js 18+.

```bash
git clone https://github.com/jayDevCodes/DesignOrbit-.git
cd DesignOrbit-
npm install
npm start
```

Open http://localhost:3000.

Development mode with automatic server restart:

```bash
npm run dev
```

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | API status |
| GET | `/api/projects` | Projects with optional `category` and `search` query parameters |
| GET | `/api/projects/:id` | One project |
| GET | `/api/teams` | Featured creative teams |
| GET | `/api/teams/:id` | Team details and its projects |
| POST | `/api/contact` | Validate and accept a contact request |

## Project structure

```
.
├── package.json
├── server.js
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .gitignore
└── README.md
```

## Demo limitations

Project and team content is sample data. Liked projects and followed teams are saved in browser localStorage. Contact requests are accepted into server memory and are cleared when the server restarts. This prototype does not include user authentication, a persistent database, real-time messaging or file uploads.

## License

No license has been specified yet.
