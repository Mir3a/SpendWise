# SpendWise — Personal Expense Tracker

SpendWise is a cross-platform mobile application that helps users manage their personal finances by recording expenses, organizing them into categories, and monitoring their spending. Users can add, view, edit, and delete expenses, attach receipt photographs, and access their personal financial records through a secure account.

## Technologies

- React Native
- Expo
- TypeScript
- Expo Router
- React Hooks
- Supabase (planned)

## Getting Started

1. Clone the repository, or open your existing project folder. If cloning:

   ```bash
   git clone https://github.com/Mir3a/spendwise.git SpendWise
   cd SpendWise
   ```

2. Install dependencies from the project folder:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

4. Open the application using Expo Go by scanning the displayed QR code, or choose another supported Expo development target, such as the web browser or a development build.

To run the development checks:

```bash
npx tsc --noEmit
npm run lint
```

## Features

- [x] Expense TypeScript type
- [x] Mock expense data
- [x] ExpenseCard component
- [x] ExpenseDetails component
- [x] Home Screen expense list
- [x] Total Spending calculation
- [x] Summary statistics: expense count, average expense amount, and unique category count
- [x] Light and Dark Mode themes
- [x] Automatic system theme detection
- [x] Responsive expense card grid
- [x] Responsive ExpenseDetails layout
- [x] Virtualized FlatList expense list and responsive one-, two-, and three-column grid
- [x] Empty state for the expense list and category filters
- [x] Simulated API loading, error handling, and retry
- [x] Pull-to-refresh on supported native platforms
- [x] Category filtering and expense sorting
- [x] Long-press deletion with confirmation (temporary)
- [x] About screen
- [x] Themed Stack navigation
- [x] Dynamic expense details routes and lookup using route IDs
- [x] Navigation from ExpenseCard to the full Expense Details screen
- [x] Invalid expense handling and custom Page Not Found screen
- [x] Safe back navigation for direct and in-app routes
- [x] TypeScript typed routes
- [ ] Add new expenses
- [ ] Edit expenses and permanently delete expenses
- [ ] Camera/gallery receipt attachment
- [ ] User authentication
- [ ] Supabase database integration
- [ ] Persistent expense storage
- [ ] Home, Expenses and Profile navigation
- [ ] Bottom-tab navigation

Expense cards open the corresponding details screen using the expense's string ID.

Expenses currently come from local mock data through a simulated API. Deletion only changes the current session; pulling to refresh reloads the original mock expenses. Supabase integration and persistent storage are planned for a later course lab.

## Screenshots

| Light mode | Dark mode |
| :---: | :---: |
| <img src="docs/home-light.png" alt="Home in light mode" width="280"> | <img src="docs/home-dark.png" alt="Home in dark mode" width="280"> |

## Project Structure

```text
src/
├── app/
│   ├── index.tsx                 # Home Screen, summaries, and responsive expense grid
│   └── _layout.tsx               # Themed Expo Router Stack and status bar
├── components/
│   ├── ExpenseCard.tsx           # Themed expense card with category badge
│   └── ExpenseDetails.tsx        # Responsive expense information component
├── constants/
│   └── theme.ts                  # Colors, spacing, font sizes, and corner radii
├── hooks/
│   └── use-theme.ts              # System appearance-based theme selection
├── data/
│   └── expenses.ts               # Local mock expenses
└── types.ts                      # Expense and ExpenseCategory types
```


