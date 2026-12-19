<p align="center">
  <img src="docs/cover.svg" width="100%" alt="CampOS: the digital operating system of your campus">
</p>

<p align="center">
  <a href="https://compos-rouge.vercel.app"><b>Live demo</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="#project-status">Project status</a>
</p>

CampOS brings university student communities together in one place. Students discover communities and upcoming events; community managers plan events, follow the budget and pass their experience on to the next team. The public site is in Turkish, the management panel is in English.

![CampOS home page with search and filters](docs/home.jpg)

## Features

**For students**
- Search events and communities, and filter them by category or community
- See events in your own city and university first
- Browse communities with their focus and member counts

**For community managers**
- **Dashboard:** events, attendees and balance at a glance
- **Events:** a monthly calendar, and new events saved to Cloud Firestore
- **Finance:** income, sponsorships and expenses with a running balance
- **Notes:** an "institutional memory" where each board leaves lessons for the next one
- **Team & alumni:** board members by academic year

| Communities | Dashboard |
| --- | --- |
| ![Community cards](docs/communities.jpg) | ![Management dashboard](docs/dashboard.jpg) |
| **Event calendar** | **Finance** |
| ![Monthly event calendar](docs/events.jpg) | ![Balance and transactions](docs/finance.jpg) |

## Built with

| | |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Lucide icons |
| Data | Firebase Cloud Firestore |
| Hosting | Vercel |

## Run it locally

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/SSsenaa/CampOS.git
cd CampOS
npm install
cp .env.example .env.local
```

Fill in `.env.local` with your own Firebase project's web app configuration, then start the app:

```bash
npm run dev
```

Open http://localhost:3000. The management panel is at `/admin`.

> [!IMPORTANT]
> The panel asks for sign-in. In the Firebase console, enable the Email/Password sign-in method, add a user, create an `admins/{that user's UID}` document in Firestore, and publish `firestore.rules`.

## Project structure

```
app/
├── page.tsx          public site: search, recommendations, communities, events
├── admin/page.tsx    management panel
└── layout.tsx        fonts and page metadata
lib/
└── firebase.ts       Firestore connection
```

## Project status

CampOS is a working MVP, built to demonstrate the idea. New events and notes are saved to Firestore, and saved events appear on the public site. Communities, the visitor's profile, team members and the starting finance records are sample data.

Next steps:
- [ ] User accounts and roles
- [ ] Saving event registrations
- [ ] Keeping finance records and community profiles in Firestore
- [ ] Generating reports with a real AI model (today's report is a template)
