# Firebase Emulator Seed Data

This directory contains seed data for the Firebase emulators to provide a consistent development environment.

## Structure

- `firestore_export/` - Firestore data export
- `auth_export/` - Firebase Auth user data export
- `storage_export/` - Storage bucket data export

## Usage

The emulators will automatically import this data when started with:

```bash
pnpm emulators:start
```

## Seed Data Contents

- **Test Users**: Developer accounts for testing authentication flows
- **Sample Projects**: Example projects with different statuses
- **User Stories**: Sample user stories linked to projects
- **Audit Logs**: Example audit trail entries
- **Organizations**: Sample organization structures

## Regenerating Seed Data

To regenerate the seed data after making changes:

1. Start the emulators: `pnpm emulators:start`
2. Use the seeding package: `pnpm emulators:seed`
3. Export the data: `firebase emulators:export seed-data`
