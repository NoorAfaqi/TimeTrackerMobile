# Gotham Time Manager - Frontend

A Vue.js-based time tracking application for employees, managers, and general managers.

## Features

- **Employee Dashboard**: Clock in/out, view time entries, track working hours
- **Manager Dashboard**: Team analytics, member management, performance tracking
- **General Manager Dashboard**: Organization-wide analytics, team overview
- **Quick Access**: Create user can be accesed through here
- **User Management**: Profile settings, account management

## Tech Stack

- **Vue 3** - Frontend framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide Vue Next** - Icons

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/
│   ├── dashboards/          # Role-specific dashboards
│   ├── ui/                  # Vue UI components
│   ├── AuthProvider.vue     # Authentication context
│   ├── Layout.vue           # Main layout component
│   ├── QuickAccess.vue      # Quick access component
│   └── ...
├── App.vue                  # Main app component
├── main.js                  # App entry point
└── index.css               # Global styles
```

## User Roles

- **Employee**: Basic time tracking and personal dashboard
- **Manager**: Team management and analytics
- **General Manager**: Organization-wide oversight

## Mock Data via Scripts inside

The application uses mock data for demonstration purposes. In a real implementation, this would be replaced with API calls to a backend service.
