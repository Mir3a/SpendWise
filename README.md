# SpendWise — Personal Expense Tracker

SpendWise is a cross-platform mobile application that helps users manage their personal finances by recording expenses, organizing them into categories, and monitoring their spending. Users can add, view, edit, and delete expenses, attach receipt photographs, and access their personal financial records through a secure account.

## Technologies

- React Native
- Expo
- TypeScript
- Expo Router
- React Hooks
- Zustand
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
- [x] Global expense state management with Zustand
- [x] Centralized expense loading
- [x] Store-based expense creation
- [x] Store-based expense editing
- [x] Store-based expense deletion
- [x] Automatic synchronization between screens
- [x] Reactive expense details
- [x] Dynamic spending statistics
- [x] Stable Zustand selectors using useShallow
- [x] Centralized error and refresh handling
- [x] Session-based BAM and EUR display preference
- [x] Dynamic expense tab badge derived from Zustand
- [ ] Permanently delete expenses
- [ ] Camera/gallery receipt attachment
- [ ] User authentication
- [ ] Supabase database integration
- [ ] Persistent expense storage
- [ ] Home, Expenses and Profile navigation

Expense cards open the corresponding details screen using the expense's string ID.

Expenses currently use a simulated API with in-memory data initialized from local mock expenses. Created, edited, and deleted records are reset when the application reloads; a refresh within the same session preserves these changes. Supabase integration and persistent storage are planned for a later course lab.

## Lab 8 — Tabs and a Modal

SpendWise uses native bottom navigation for the Expenses and Statistics sections, with a separate Stack navigator in each tab and reusable themed header options. The Expenses header links to About, and the floating Add Expense button opens the root-level creation modal.

The Statistics dashboard calculates its summaries and category breakdown from shared expense data and links to the highest expense in the Expenses tab. Direct expense and modal routes use navigation anchors, and Expo Router typed routes check internal navigation destinations.

## Lab 8 — Optional Tasks

The Expenses tab displays a dynamic badge with the number of records in the shared expense store.

The Expenses header opens a category information form sheet with half-screen and full-screen detents where supported. The sheet explains each expense category and can be dismissed without changing expenses. It is separate from the Add Expense screen, which uses a standard modal presentation.

## Lab 9 — Expense Form Planning

The original plan below describes the form shared by expense creation and editing.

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

The simulated API supports creating expenses and editing existing records with prefilled values. Duplicate submissions are prevented while saving, Zustand synchronizes changes across screens, and invalid expense IDs display a not-found message. Changes are stored in memory only and do not survive an application reload.

## Lab 9 — Optional Tasks

The shared create and edit form checks for unsaved changes before navigation. A user can keep editing or discard the changes; successful saves close without a discard prompt. Saving in progress prevents accidental navigation away from the form.

The planned native date picker and keyboard-controller integration are not yet implemented. The existing form uses a `KeyboardAvoidingView` with a `ScrollView` and text-input Next navigation. The planned `KeyboardProvider`, `KeyboardAwareScrollView`, and `KeyboardToolbar` would add keyboard-aware scrolling and toolbar controls, including dismissal of the iOS decimal keypad.

To compare keyboard behavior on iOS and Android, open either form, focus Amount, and check that the active field and Save remain reachable. Once the planned toolbar is installed, repeat the check and test Previous, Next, and Done. Device behavior has not been verified as part of this documentation.

## Lab 10 — State Management

SpendWise uses Zustand to share expense records, loading status, and loading errors across screens. The root layout starts loading, and store actions communicate with the simulated API for loading, refreshing, creation, editing, and deletion. Screens select shared state and react to immutable array updates without maintaining separate expense copies. Filters, sorting, refresh indicators, layout measurements, and each create or edit form's temporary values remain local.

### Task 7 — Stable Zustand Selectors

A Zustand selector that returns a new object on every call can cause an infinite render loop because React sees a different reference each time, while useShallow reuses the previous result when its top-level values are unchanged.

### State Mapping

The original Task 1 inventory has been updated to reflect the completed migration. Expense data and its loading state are shared; form and screen interaction state remains local.

| State | Purpose | Current Location | Used By | Scope |
| --- | --- | --- | --- | --- |
| `hasMounted` | Delay responsive web layout until hydration | Expenses Home Screen | Responsive FlatList | Local |
| `contentWidth` | Measure list content width | Expenses Home Screen | Card width calculation | Local |
| `expenses` | Shared loaded expense records | Zustand store | List, details, edit, statistics and badge | Global |
| `status` | Idle, loading, error, or ready state | Zustand store | Screens | Global |
| `errorMessage` | Explain a loading failure | Zustand store | Screens | Global |
| `refreshing` | Show pull-to-refresh progress | Expenses Home Screen | FlatList | Local interaction state |
| `filter` | Select a category filter | Expenses Home Screen | Visible list | Local |
| `sortBy` | Select list ordering | Expenses Home Screen | Sorted list | Local |
| `form` | Name, amount, category, date, description and switch values | ExpenseForm | Each create or edit form | Local per form instance |
| `initialSnapshot` | Original values for dirty comparison | ExpenseForm | Unsaved-changes guard | Local per form instance |
| `submitted` | Reveal validation errors after first submit | ExpenseForm | Form validation UI | Local |
| `saving` | Track active form submission | ExpenseForm | Submit and Cancel controls | Local |
| `allowExit` | Permit navigation after save or discard | ExpenseForm | Unsaved-changes guard | Local |
| `saveError` | Explain submission failure | ExpenseForm | Form error UI | Local |
| `hasMounted` | Keep initial web theme consistent during hydration | `useTheme` hook | Theme consumers | Local hook state |
| `expenses`, `nextId`, `listeners` | Simulated server records, ID generation, and API subscriptions | `src/data/api.ts` module | Store actions | In-memory API source |
| `expenseCount` | Count selected from shared expenses | Tabs layout | Expenses tab badge | Derived |
| `currency` | Display currency preference | React Context settings provider | Screens and components | Shared across screens for the current session |
| `refreshInFlight`, `isScreenMounted`, `deletingIds` | Guard refresh, lifecycle and repeated deletion | Expenses Home Screen refs | Refresh and deletion | Local coordination |
| `pendingFetch`, `mutationVersion` | Deduplicate loads and protect against stale fetches | Zustand store module | Store actions | Store request coordination |
| `savingRef`, `dialogOpenRef`, `mountedRef` | Guard duplicate saves, dialogs and unmounted updates | ExpenseForm refs | Form submission and navigation | Local per form instance |
| `nameRef`, `dateRef`, `descriptionRef`, `amountRef` | Input focus handles | ExpenseForm refs | Keyboard navigation | Local per form instance |
| `scheme`, viewport width, safe-area insets and route parameters | System appearance, layout and navigation inputs | React Native, safe-area and Router hooks | Theme and screens | External platform/navigation state |

There is currently no app-defined reducer. The native date picker and keyboard-controller optional tasks are not implemented, so there is no date-picker visibility, temporary picker selection, or keyboard-controller UI state to map.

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
| Related Expenses | Selected expense category and store records | Expense Details | Filter records by category and exclude the selected ID |
| Selected Expense by ID | Route ID and store records | Details and Edit | Look up the matching record with `useExpense(id)` |
| Tab Badge Count | Store records | Tabs layout | Length of the shared dataset |
| Validation Errors | Form values and today's local date | ExpenseForm | Recalculate with the pure validation function |
| Unsaved Changes / Dirty Form Status | `form` and `initialSnapshot` | ExpenseForm | Compare current and initial values |

### Zustand Store

The store in `src/store/useExpensesStore.ts` holds `expenses: Expense[]`, `status: 'idle' | 'loading' | 'error' | 'ready'`, and `errorMessage: string | null`. It exposes `load()`, `refresh()`, `addExpense()`, `updateExpense()`, and `deleteExpense()`, along with the `useExpense(id)` selector hook.

The store is the application layer that calls the simulated API. Home, Details, Edit, Statistics, related-expense views, and the tab badge derive their data from the shared store. This reduces duplicate fetching and synchronization problems. Immutable updates give subscribers new array references when records change; `useShallow` keeps combined selector results stable when their top-level values do not change.

## Lab 10 — Optional Tasks

### Currency Preferences with React Context

The root `SettingsProvider` shares a session-only currency preference through `useSettings`. Users can switch between BAM (displayed as KM) and EUR in Statistics; monetary displays update throughout the app using the fixed rate of 1 EUR = 1.95583 BAM. Expense amounts and form input remain in BAM, and changing the preference never modifies stored records. The preference resets to BAM on a full reload.

### Dynamic Expense Badge with Zustand

The Expenses tab selects the total expense count directly from the Zustand store, without a separate stored count or independent API request. Adding or deleting an expense updates the badge, and the badge is hidden when the store has no expenses. Filters and currency preferences do not affect the count.

## Saved on the device

Local persistence is planned; it is not implemented yet. SpendWise will use Zustand persist middleware with AsyncStorage to save expense data on the device. Calculated values will be regenerated from stored expenses to avoid duplicated or outdated information. The currency preference is managed separately by React Context and is a candidate for a later optional persistence task.

| State / Data | Save on device? | Reason |
| --- | --- | --- |
| Expenses array, including existing, created and edited expenses | Yes | Keep the current records and their changes between sessions; deleted records should remain deleted. |
| Currency preference (KM/BAM or EUR) | Yes, planned optional task | Remember the user's display preference across sessions. |
| Total spending and average expense | No | Calculate from the current expense amounts. |
| Category totals, percentages and category count | No | Derive from the current expenses. |
| Highest expense and related expenses | No | Find from the current expenses. |
| Expense count and tab badge | No | Derive from the length of the expense array. |
| Filtered and sorted expense lists | No | Derive from expenses and the current filter and sort option. |
| Selected category filter and sorting option | No | Temporary screen preferences for the current session. |
| Form input values and initial snapshot | No | Temporary editing and unsaved-changes state. |
| Validation errors and submission flag | No | Validation errors are calculated from form values; the submission flag is temporary UI state. |
| Loading status, refreshing and saving state | No | Describe operations in the current session only. |
| Loading and save error messages | No | Temporary feedback that may become outdated. |
| Hydration and mount flags | No | Runtime state recreated when the app or screen starts. |
| Navigation state and route parameters | No | Managed by Expo Router during navigation. |
| Layout measurements, window dimensions and safe-area insets | No | Obtained or recalculated for the current device and window. |
| System appearance and theme | No | Follow the device's current system appearance. |
| Request, deletion, dialog, focus and form-exit guards | No | Temporary coordination and input references for active interactions. |
| Simulated API listeners, request bookkeeping and ID counter | No | Runtime implementation details; future persistence must avoid ID collisions when creating records. |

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


