# LawHub Admin Portal

Web-based admin dashboard for managing the LawHub legal services marketplace. Built with **Next.js 14**, **React 18**, **TypeScript**, and **Firebase**.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Firebase Configuration](#firebase-configuration)
- [Admin Setup](#admin-setup)
- [Deployment](#deployment)
- [Related Projects](#related-projects)

---

## Overview

This admin portal provides a centralized web interface for managing the LawHub mobile app ecosystem. Admins can review and approve lawyer license submissions, monitor platform statistics, and manage all registered users and lawyers.

---

## Features

- **Admin Authentication** - Secure login via Firebase Auth (restricted to admin email)
- **Dashboard Statistics** - Real-time counts of pending submissions, verified lawyers, total users, and total lawyers
- **License Verification Workflow**
  - View pending lawyer license submissions with details (bar council, license number, court enrollment, submission date)
  - View uploaded license images
  - Approve or reject submissions with one click
  - Rejection includes a reason sent as a notification to the lawyer
- **Lawyer Management** - View all registered lawyers with verification status badges (Verified / Submitted / Not Verified)
- **User Management** - View all registered users with contact details
- **Notifications** - Automated notifications sent to lawyers on approval/rejection

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 14.0.0 | React framework with SSR |
| React | 18.2.0 | UI library |
| TypeScript | 5.0.0 | Type safety |
| Firebase | 10.7.0 | Auth, Firestore database |
| ESLint | 8.0.0 | Code linting |

---

## Project Structure

```
LAWHUB-Admin-Portal/
├── pages/
│   ├── _app.js              # App wrapper with global styles
│   ├── index.js              # Admin login page
│   └── dashboard.js          # Main admin dashboard (tabs: pending, lawyers, users)
├── styles/
│   └── globals.css           # Global styles (cards, buttons, tables, badges)
├── firebase.config.js        # Firebase initialization & constants
├── next.config.js            # Next.js configuration
└── package.json              # Dependencies
```

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- Firebase project configured (same project as the LawHub mobile app)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/hamzmzjhdjd/LAWHUB-Admin-Portal.git
   cd LAWHUB-Admin-Portal
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open** [http://localhost:3000](http://localhost:3000) in your browser.

---

## Firebase Configuration

This portal connects to the same Firebase project as the LawHub mobile app.

### Firestore Collections Used

| Collection | Purpose |
|---|---|
| `LawyersLicense` | Stores license submissions (indexed under admin email document) |
| `Lawyers` | All registered lawyers with verification status |
| `Users` | All registered client users |
| `LawyersNotifications` | Notification documents sent to lawyers on approval/rejection |

### Verification Status Values

| Status | Meaning |
|---|---|
| `Not Verified` | Lawyer has not submitted license |
| `Submitted` | License submitted, pending admin review |
| `Verified` | Admin approved the license |

---

## Admin Setup

1. In Firebase Console > **Authentication > Users**, create an email/password user for the admin (default: `admin@gmail.com`)
2. Set the password in the Firebase Console
3. The admin email is configured in `firebase.config.js` under `ADMIN_EMAIL`
4. Sign in to the portal with the admin credentials

---

## Deployment

### Build for production:

```bash
npm run build
npm start
```

### Deploy to Vercel (recommended for Next.js):

```bash
npx vercel
```

### Deploy to Firebase Hosting:

```bash
npm run build
firebase init hosting   # public dir = ".next"
firebase deploy --only hosting
```

---

## Related Projects

| Project | Description | Repository |
|---|---|---|
| **LawHub Mobile App** | Flutter mobile app for clients and lawyers | [LAWHUB](https://github.com/hamzmzjhdjd/LAWHUB) |
| **Help & Support Admin** | Web dashboard for managing support tickets | [HelpSupportAdmin](https://github.com/hamzmzjhdjd/HelpSupportAdmin) |

---

## License

This project is proprietary. All rights reserved.
