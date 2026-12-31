# SpendWise — Personal Expense Tracker

SpendWise is a cross-platform mobile application that helps users manage their personal finances by recording expenses, organizing them into categories, and monitoring their spending. Users can add, view, edit, and delete expenses, attach receipt photographs, and access their personal financial records through a secure account.

## Technologies

- React Native
- Expo
- TypeScript
- Expo Router
- React Hooks
- Zustand
- AsyncStorage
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
- [x] Category filtering and expense sorting
- [x] Long-press deletion with confirmation
- [x] About screen
- [x] Themed Stack navigation
- [x] Dynamic expense details routes and lookup using route IDs
- [x] Navigation from ExpenseCard to the full Expense Details screen
- [x] Invalid expense handling and custom Page Not Found screen
- [x] Safe back navigation for direct and in-app routes
- [x] TypeScript typed routes
- [x] Bottom-tab navigation for Expenses and Statistics
- [x] Create and edit expenses
- [x] Global expense state management with Zustand
- [x] Store-based expense creation
- [x] Store-based expense editing
- [x] Store-based expense deletion
- [x] Automatic synchronization between screens
- [x] Reactive expense details
- [x] Dynamic spending statistics
- [x] Data saved on the device
- [x] Local expense persistence using Zustand and AsyncStorage
- [x] Restoration of saved expenses on application startup
- [x] Hydration-aware loading screens
- [x] Reset expense data to original sample expenses
- [x] Persistent currency preference
- [ ] Exchange rates from a public API
- [ ] API loading, error handling and retry
- [ ] Exchange rate caching with TanStack Query
- [x] Dynamic expense tab badge derived from Zustand
- [ ] Camera/gallery receipt attachment
- [ ] User authentication
- [ ] Supabase database integration
- [ ] Home, Expenses and Profile navigation

Expense cards open the corresponding details screen using the expense's string ID.

Expenses are saved locally on the device using Zustand and AsyncStorage. On first launch, the store starts with sample expenses; on later launches, it restores saved data, including an empty list. Supabase integration is planned for a later course lab.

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

The shared form supports creating expenses and editing existing records with prefilled values. Duplicate submissions are prevented while saving, Zustand synchronizes changes across screens, and invalid expense IDs display a not-found message. Expense changes are persisted locally.

## Lab 9 — Optional Tasks

The shared create and edit form checks for unsaved changes before navigation. A user can keep editing or discard the changes; successful saves close without a discard prompt. Saving in progress prevents accidental navigation away from the form.

The planned native date picker and keyboard-controller integration are not yet implemented. The existing form uses a `KeyboardAvoidingView` with a `ScrollView` and text-input Next navigation. The planned `KeyboardProvider`, `KeyboardAwareScrollView`, and `KeyboardToolbar` would add keyboard-aware scrolling and toolbar controls, including dismissal of the iOS decimal keypad.

To compare keyboard behavior on iOS and Android, open either form, focus Amount, and check that the active field and Save remain reachable. Once the planned toolbar is installed, repeat the check and test Previous, Next, and Done. Device behavior has not been verified as part of this documentation.

## Lab 10 — State Management

SpendWise uses Zustand to share expense records and hydration state across screens. Store actions update expenses locally, and persist middleware saves the expense array with AsyncStorage. Screens select shared state and react to immutable array updates without maintaining separate expense copies. Filters, sorting, layout measurements, and each create or edit form's temporary values remain local.

### Task 7 — Stable Zustand Selectors

A Zustand selector that returns a new object on every call can cause an infinite render loop because React sees a different reference each time. The current screens use stable selectors for individual state values; `useShallow` is an option for combined selections.

### State Mapping

The original Task 1 inventory has been updated to reflect local persistence. Expense data and hydration state are shared; form and screen interaction state remains local.

| State | Purpose | Current Location | Used By | Scope |
| --- | --- | --- | --- | --- |
| `hasMounted` | Delay responsive web layout until hydration | Expenses Home Screen | Responsive FlatList | Local |
| `contentWidth` | Measure list content width | Expenses Home Screen | Card width calculation | Local |
| `expenses` | Shared loaded expense records | Zustand store | List, details, edit, statistics and badge | Global |
| `hydrated` | Indicate that saved expenses have been restored | Zustand store | Screens and tab badge | Global runtime state |
| `failed` | Indicate a storage read failure | Hydration error store | Loading and retry UI | Global runtime state |
| `filter` | Select a category filter | Expenses Home Screen | Visible list | Local |
| `sortBy` | Select list ordering | Expenses Home Screen | Sorted list | Local |
| `form` | Name, amount, category, date, description and switch values | ExpenseForm | Each create or edit form | Local per form instance |
| `initialSnapshot` | Original values for dirty comparison | ExpenseForm | Unsaved-changes guard | Local per form instance |
| `submitted` | Reveal validation errors after first submit | ExpenseForm | Form validation UI | Local |
| `saving` | Track active form submission | ExpenseForm | Submit and Cancel controls | Local |
| `allowExit` | Permit navigation after save or discard | ExpenseForm | Unsaved-changes guard | Local |
| `saveError` | Explain submission failure | ExpenseForm | Form error UI | Local |
| `hasMounted` | Keep initial web theme consistent during hydration | `useTheme` hook | Theme consumers | Local hook state |
| `expenseCount` | Count selected from shared expenses | Tabs layout | Expenses tab badge | Derived |
| `currency` | Display currency preference | Persisted Zustand settings store, exposed through React Context | Screens and components | Shared and saved on the device |
| `deletingIds` | Guard repeated deletion | Expenses Home Screen ref | Deletion | Local coordination |
| `resetting`, `resetInProgress` | Track and guard the reset operation | About screen | Reset button and confirmation | Local coordination |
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

The store in `src/store/useExpensesStore.ts` holds `expenses: Expense[]` and a runtime `hydrated` flag. It exposes `addExpense()`, `updateExpense()`, and `deleteExpense()`, along with the `useExpense(id)` selector hook. A separate runtime state tracks hydration errors.

Home, Details, Edit, Statistics, related-expense views, and the tab badge derive their data from the shared store. Immutable updates give subscribers new array references when records change. Zustand persist stores only the expenses array in AsyncStorage.

## Lab 10 — Optional Tasks

### Currency Preferences with React Context

The root `SettingsProvider` exposes the persisted Zustand currency preference through `useSettings`. Users can switch between BAM (displayed as KM) and EUR in Statistics; monetary displays update throughout the app using the fixed rate of 1 EUR = 1.95583 BAM. Expense amounts and form input remain in BAM, and changing the preference never modifies stored records.

### Dynamic Expense Badge with Zustand

The Expenses tab selects the total expense count directly from the Zustand store, without a separate stored count or independent API request. Adding or deleting an expense updates the badge, and the badge is hidden when the store has no expenses. Filters and currency preferences do not affect the count.

## Saved on the device

SpendWise uses Zustand persist middleware with AsyncStorage to save expenses locally under `spendwise-expenses` and the selected currency separately under `spendwise-settings`. Both are restored on startup, and calculated values are regenerated to avoid duplicated or outdated information. The About screen can restore the original sample expenses after confirmation without resetting the currency preference.

| State / Data | Save on device? | Reason |
| --- | --- | --- |
| Expenses array, including existing, created and edited expenses | Yes | Keep the current records and their changes between sessions; deleted records should remain deleted. |
| Currency preference (KM/BAM or EUR) | Yes, separately | Remember the user's display preference across sessions. |
| Total spending and average expense | No | Calculate from the current expense amounts. |
| Category totals, percentages and category count | No | Derive from the current expenses. |
| Highest expense and related expenses | No | Find from the current expenses. |
| Expense count and tab badge | No | Derive from the length of the expense array. |
| Filtered and sorted expense lists | No | Derive from expenses and the current filter and sort option. |
| Selected category filter and sorting option | No | Temporary screen preferences for the current session. |
| Form input values and initial snapshot | No | Temporary editing and unsaved-changes state. |
| Validation errors and submission flag | No | Validation errors are calculated from form values; the submission flag is temporary UI state. |
| Hydration, reset and saving state | No | Describe operations in the current session only. |
| Hydration and save error messages | No | Temporary feedback that may become outdated. |
| Hydration and mount flags | No | Runtime state recreated when the app or screen starts. |
| Navigation state and route parameters | No | Managed by Expo Router during navigation. |
| Layout measurements, window dimensions and safe-area insets | No | Obtained or recalculated for the current device and window. |
| System appearance and theme | No | Follow the device's current system appearance. |
| Request, deletion, dialog, focus and form-exit guards | No | Temporary coordination and input references for active interactions. |
| Generated expense IDs | Yes, as part of expenses | Keep each stored record identifiable; new IDs are checked for collisions. |

## Device feature

### Receipt Photography

Receipt photography is planned for expense creation and editing. It will help users keep digital records of purchases, verify spending, and access receipts from individual expense details. Receipt photographs will use the optional `receiptPhotoUrl` field, separate from the expense cover image in `photoUrl`.

### How it works

The planned feature will let users:

- Take a receipt photograph using the device camera.
- Select an existing receipt image from the photo library.
- Preview the selected receipt before saving.
- Replace or remove an attached receipt.
- View the receipt from the expense details screen.
- Save receipt images locally on the device across application restarts.
- Save expenses without a receipt.

### Permissions

| Feature | Package | Permission | Purpose |
| --- | --- | --- | --- |
| Camera | `expo-image-picker` | Camera access | Capture a photograph of a physical receipt. |
| Photo library | `expo-image-picker` | No explicit permission request for standard image selection | Select an existing receipt photograph. |
| Local file storage | `expo-file-system` | No additional permission for app-owned document storage | Store receipt photographs across application restarts. |

### Permission handling and privacy

Camera permission will be requested only when the user presses Take Photo, never automatically at startup. Users will still be able to create and edit expenses if permission is denied. If permission is permanently denied, the app will explain the situation and offer to open device settings.

At this stage of development, receipt photographs are planned to remain on the device and will not be sent to the exchange rate API.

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
│   └── add-expense.tsx           # Add Expense modal
├── components/
│   ├── ExpenseCard.tsx           # Themed expense card with category badge
│   └── ExpenseDetails.tsx        # Responsive expense information component
├── constants/
│   └── theme.ts                  # Colors, spacing, font sizes, and corner radii
├── hooks/
│   ├── use-theme.ts              # System appearance-based theme selection
│   └── use-header-options.ts     # Shared themed Stack header options
├── data/
│   └── sample-expenses.ts        # First-launch sample expenses
└── types.ts                      # Expense and ExpenseCategory types
```


