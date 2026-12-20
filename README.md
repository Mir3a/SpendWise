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
- [x] Create and edit expenses in the current session
- [ ] Permanently delete expenses
- [ ] Camera/gallery receipt attachment
- [ ] User authentication
- [ ] Supabase database integration
- [ ] Persistent expense storage
- [ ] Home, Expenses and Profile navigation

Expense cards open the corresponding details screen using the expense's string ID.

Expenses currently use a simulated API with in-memory data initialized from local mock expenses. Created and edited records are lost when the application reloads. Deletion is temporary list state; refreshing reloads the current in-memory records. Supabase integration and persistent storage are planned for a later course lab.

## Lab 8 — Tabs and a Modal

SpendWise uses native bottom navigation for the Expenses and Statistics sections, with a separate Stack navigator in each tab and reusable themed header options. The Expenses header links to About and opens the root-level Add Expense modal, whose Cancel and Done actions close it. The modal is a placeholder for a future expense form.

The Statistics dashboard calculates its summaries and category breakdown from the existing mock expense data and links to the highest expense in the Expenses tab. Direct expense and modal routes use navigation anchors, and Expo Router typed routes check internal navigation destinations. Temporary deletions on the Expenses screen are local to that screen and are not shared with Statistics.

## Lab 8 — Optional Tasks

The Expenses tab displays a dynamic badge with the number of records in the local mock dataset. Temporary deletions on the Expenses screen do not update this badge because they are held in that screen's local state.

The Expenses header opens a category information form sheet with half-screen and full-screen detents where supported. The sheet explains each expense category and can be dismissed without changing expenses. It is separate from the Add Expense screen, which uses a standard modal presentation.

## Lab 9 — Expense Form Planning

The planned expense form will be reused for creating and editing expenses. Creation and editing are not yet implemented.

| Field | Input Type | Keyboard Type | Validation Rules |
| --- | --- | --- | --- |
| Expense Name | Text | default | Required; must contain meaningful text after trimming whitespace and cannot consist only of spaces. |
| Amount (KM) | Number | decimal-pad | Required; greater than zero with at most two decimal places. Accept comma or period decimal separators (for example, `11,5` and `11.5`). Keep the value as a string while editing and convert it to a number only when saving. |
| Category | Single-choice chips | None | Required; select exactly one existing expense category. No category is selected initially when creating an expense. |
| Date | Date text | default | Required; use `YYYY-MM-DD`, a real calendar date that is not in the future. Default to today's local date and allow the user to select a previous date. |
| Add Description | Switch | None | Off by default for new expenses; controls the description field's visibility. This is a form-only control, not a property of `Expense`. |
| Description | Multiline text | default | Optional when the switch is disabled; when enabled, it must contain meaningful text after trimming whitespace. |

The available categories are Groceries, Food, Transport, Shopping, Bills, Entertainment, and Other. “All” is a filter option, not an expense category.

### Automatically managed fields

- `id` is generated automatically when an expense is created.
- `photoUrl` receives a default placeholder image for new expenses until image functionality is implemented.
- `receiptPhotoUrl` is an optional receipt attachment planned for a future device-features lab.

Existing `photoUrl` and `receiptPhotoUrl` values must be preserved when editing an expense.

## Lab 9 — Create and Edit Forms

The reusable themed FormField and ExpenseForm provide controlled inputs, category chips, an optional description switch, keyboard focus navigation, and keyboard avoidance. Validation appears after the first submission and updates as fields change.

The simulated API supports creating expenses and editing existing records with prefilled values. Duplicate submissions are prevented while saving, expense data refreshes when screens regain focus, and invalid expense IDs display a not-found message. Changes are stored in memory only and do not survive an application reload.

## Lab 9 — Optional Tasks

The shared create and edit form checks for unsaved changes before navigation. A user can keep editing or discard the changes; successful saves close without a discard prompt. Saving in progress prevents accidental navigation away from the form.

The planned native date picker and keyboard-controller integration are not yet implemented. The existing form uses a `KeyboardAvoidingView` with a `ScrollView` and text-input Next navigation. The planned `KeyboardProvider`, `KeyboardAwareScrollView`, and `KeyboardToolbar` would add keyboard-aware scrolling and toolbar controls, including dismissal of the iOS decimal keypad.

To compare keyboard behavior on iOS and Android, open either form, focus Amount, and check that the active field and Save remain reachable. Once the planned toolbar is installed, repeat the check and test Previous, Next, and Done. Device behavior has not been verified as part of this documentation.

## Lab 10 — State Management

SpendWise plans to use Zustand for shared expense data across screens. Screen-specific interactions and temporary form values will remain local; each create or edit form instance will keep its own state. This is a plan: Zustand and the store are not implemented yet.

### Task 7 — Stable Zustand Selectors

A Zustand selector that returns a new object on every call can cause an infinite render loop because React sees a different reference each time, while useShallow reuses the previous result when its top-level values are unchanged.

### State Mapping

The application currently has 20 `useState` declarations. The table also includes other state sources and coordination refs. The Home Screen and Statistics each load separate copies of API expenses with `useFocusEffect`, while Details keeps a selected-record snapshot; these copies are candidates for consolidation.

| State | Purpose | Current Location | Used By | Planned Scope |
| --- | --- | --- | --- | --- |
| `hasMounted` | Delay responsive web layout until hydration | Expenses Home Screen | Responsive FlatList | Local |
| `contentWidth` | Measure list content width | Expenses Home Screen | Card width calculation | Local |
| `expenses` | Loaded records and temporary local deletions | Expenses Home Screen | List and summary | Global expense dataset; deletion behavior to be redesigned |
| `status` | Initial loading, error, or ready state | Expenses Home Screen | Loading and error UI | Global loading status |
| `attempt` | Trigger a retry of loading | Expenses Home Screen | Focus-based loading | Local for now; may disappear with store actions |
| `errorMessage` | Explain a loading failure | Expenses Home Screen | Error UI | Global loading error if needed |
| `refreshing` | Show pull-to-refresh progress | Expenses Home Screen | FlatList | Local interaction state |
| `filter` | Select a category filter | Expenses Home Screen | Visible list | Local |
| `sortBy` | Select list ordering | Expenses Home Screen | Sorted list | Local |
| `expenses` | Separate loaded record copy | Statistics screen | Statistics dashboard | Consolidate into global expense dataset |
| `status` | Statistics loading, error, or ready state | Statistics screen | Dashboard loading and error UI | Consolidate shared loading status |
| `attempt` | Trigger a statistics retry | Statistics screen | Focus-based loading | Local for now; may disappear with store actions |
| `snapshot` | Selected ID and expense refreshed on focus | Expense Details route | Details and header | Replace record copy with global selector |
| `form` | Name, amount, category, date, description and switch values | ExpenseForm | Each create or edit form | Local per form instance |
| `initialSnapshot` | Original values for dirty comparison | ExpenseForm | Unsaved-changes guard | Local per form instance |
| `submitted` | Reveal validation errors after first submit | ExpenseForm | Form validation UI | Local |
| `saving` | Track active form submission | ExpenseForm | Submit and Cancel controls | Local |
| `allowExit` | Permit navigation after save or discard | ExpenseForm | Unsaved-changes guard | Local |
| `saveError` | Explain submission failure | ExpenseForm | Form error UI | Local |
| `hasMounted` | Keep initial web theme consistent during hydration | `useTheme` hook | Theme consumers | Local hook state |
| `expenses`, `nextId`, `listeners` | Mutable in-memory records, ID generation, and count subscriptions | `src/data/api.ts` module | API callers and tab badge | Shared API data source today; store will coordinate it |
| `expenseCount` | External-store snapshot of API count | Tabs layout | Expenses tab badge | Derived from global expenses |
| `refreshInFlight`, `isScreenMounted`, `requestVersion`, `hasLoaded` | Coordinate requests, lifecycle and stale results | Expenses Home Screen refs | Loading and refresh | Local coordination; review when store actions replace fetching |
| `hasLoaded` | Keep existing statistics visible during reload | Statistics screen ref | Focus-based loading | Local coordination; review with store actions |
| `savingRef`, `dialogOpenRef`, `mountedRef` | Guard duplicate saves, dialogs and unmounted updates | ExpenseForm refs | Form submission and navigation | Local per form instance |
| `nameRef`, `dateRef`, `descriptionRef`, `amountRef` | Input focus handles | ExpenseForm refs | Keyboard navigation | Local per form instance |
| `scheme`, viewport width, safe-area insets and route parameters | System appearance, layout and navigation inputs | React Native, safe-area and Router hooks | Theme and screens | External platform/navigation state |

There is currently no app-defined reducer or Context state. The native date picker and keyboard-controller optional tasks are not implemented, so there is no date-picker visibility, temporary picker selection, or keyboard-controller UI state to map.

### Derived Values

| Derived value | Source data | Used By | Why it need not be stored separately |
| --- | --- | --- | --- |
| Total Spending | Loaded expense amounts | Home and Statistics | Sum of current expenses |
| Average Expense | Total and expense count | Home and Statistics | Total divided by count with an empty-data guard |
| Expense Count | Loaded expense array | Home and Statistics | Array length |
| Unique Category Count | Loaded expense categories | Home and Statistics | Size of the category set |
| Spending by Category | Expense categories and amounts | Statistics | Grouped sums and percentages |
| Highest Expense | Expense amounts | Statistics | Maximum of current records |
| Filtered Expenses | Expenses and `filter` | Home | Filter the current records |
| Sorted Expenses | Filtered expenses and `sortBy` | Home | Sort a copy of the filtered records |
| Related Expenses | Selected expense category and API records | Expense Details | Filter records by category and exclude the selected ID |
| Selected Expense by ID | Route ID and API records | Details and Edit | Look up the matching record; Details currently caches a snapshot |
| Tab Badge Count | API records | Tabs layout | Length of the shared dataset; currently exposed through a subscription |
| Validation Errors | Form values and today's local date | ExpenseForm | Recalculate with the pure validation function |
| Unsaved Changes / Dirty Form Status | `form` and `initialSnapshot` | ExpenseForm | Compare current and initial values |

### Planned Zustand Store

The proposed store location is `src/store/useExpensesStore.ts`. It will hold `expenses: Expense[]`, `status: 'idle' | 'loading' | 'error' | 'ready'`, and, if needed, `errorMessage: string | null`. Planned actions are `load()`, `refresh()`, `addExpense()`, `updateExpense()`, and `deleteExpense()`, with a `useExpense(id)` selector hook.

The store is planned to become the only application layer that calls the simulated expense API. Home, Details, Edit, Statistics, related-expense views, and the tab badge can then derive their data from one shared source. Today multiple screens fetch separately: Statistics refreshes after changes, Details refreshes its snapshot on focus, and the badge has its own count subscription. Centralizing the dataset is intended to reduce duplicate fetching and synchronization problems so changes propagate across screens automatically.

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


