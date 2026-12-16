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
- [x] Bottom-tab navigation for Expenses and Statistics
- [ ] Add new expenses
- [ ] Edit expenses and permanently delete expenses
- [ ] Camera/gallery receipt attachment
- [ ] User authentication
- [ ] Supabase database integration
- [ ] Persistent expense storage
- [ ] Home, Expenses and Profile navigation

Expense cards open the corresponding details screen using the expense's string ID.

Expenses currently come from local mock data through a simulated API. Deletion only changes the current session; pulling to refresh reloads the original mock expenses. Supabase integration and persistent storage are planned for a later course lab.

## Lab 8 — Tabs and a Modal

SpendWise uses native bottom navigation for the Expenses and Statistics sections, with a separate Stack navigator in each tab and reusable themed header options. The Expenses header links to About and opens the root-level Add Expense modal, whose Cancel and Done actions close it. The modal is a placeholder for a future expense form.

The Statistics dashboard calculates its summaries and category breakdown from the existing mock expense data and links to the highest expense in the Expenses tab. Direct expense and modal routes use navigation anchors, and Expo Router typed routes check internal navigation destinations. Temporary deletions on the Expenses screen are local to that screen and are not shared with Statistics.

## Lab 8 — Optional Tasks

The Expenses tab displays a dynamic badge with the number of records in the local mock dataset. Temporary deletions on the Expenses screen do not update this badge because they are held in that screen's local state.

The Expenses header opens a category information form sheet with half-screen and full-screen detents where supported. The sheet explains each expense category and can be dismissed without changing expenses. It is separate from the Add Expense screen, which uses a standard modal presentation.

## Screenshots

| Expenses tab | Statistics tab |
| :---: | :---: |
| <img src="screenshots/expenses-tab.png" alt="SpendWise Expenses tab" width="280"> | <img src="screenshots/statistics-tab.png" alt="SpendWise Statistics tab" width="280"> |

Earlier Home Screen screenshots in light and dark mode:

| Light mode | Dark mode |
| :---: | :---: |
| <img src="docs/home-light.png" alt="Home in light mode" width="280"> | <img src="docs/home-dark.png" alt="Home in dark mode" width="280"> |

## Project Structure

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── (expenses)/
│   │   │   ├── index.tsx         # Expense list and summaries
│   │   │   └── expense/[id].tsx  # Expense details route
│   │   ├── stats/index.tsx       # Spending Statistics dashboard
│   │   └── _layout.tsx           # Native bottom tabs
│   ├── _layout.tsx               # Root Stack and status bar
│   ├── about.tsx                 # About SpendWise
│   └── add-expense.tsx           # Add Expense modal placeholder
├── components/
│   ├── ExpenseCard.tsx           # Themed expense card with category badge
│   └── ExpenseDetails.tsx        # Responsive expense information component
├── constants/
│   └── theme.ts                  # Colors, spacing, font sizes, and corner radii
├── hooks/
│   ├── use-theme.ts              # System appearance-based theme selection
│   └── use-header-options.ts     # Shared themed Stack header options
├── data/
│   ├── api.ts                    # Simulated expense data access
│   └── expenses.ts               # Local mock expenses
└── types.ts                      # Expense and ExpenseCategory types
```


