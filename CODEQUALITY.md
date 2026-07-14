# Hungrilla Engineering Quality Guide

> **Project:** Hungrilla
> **Stack:** Expo SDK • React Native • Expo Router • TypeScript • Zustand • React Native Reanimated • React Native Vector Icons

---

# Goal

Hungrilla is a premium food delivery application.

Every generated file must look like it belongs to the same codebase.

Prioritize:

* simplicity
* scalability
* readability
* maintainability
* performance
* accessibility
* consistency

When multiple implementations are possible, choose the one that is easiest to maintain long-term.

---

# Engineering Principles

Always follow:

* SOLID
* DRY
* KISS
* Composition over inheritance
* Single Responsibility Principle
* Fail fast
* Strong typing
* Predictable state management

Avoid clever code.

Readable code always wins.

---

# Folder Structure

Respect the existing architecture.

```
src/
    components/
        common/
        layout/
        ui/

    constants/

    features/
        home/
        explore/
        orders/
        profile/

    hooks/

    lib/

    services/

    store/

    themes/

    types/

    utils/
```

Never introduce new top-level folders unless absolutely necessary.

---

# Feature Structure

Every feature should follow:

```
feature/
    components/
    hooks/
    services/
    types.ts
    constants.ts
    utils.ts
    index.ts
```

Avoid dumping everything into one folder.

---

# Components

Components must do one thing.

Prefer many small reusable components over one large component.

Good:

```
ProfileHeader
ProfileAvatar
ProfileSection
ProfileMenuItem
LogoutButton
```

Avoid:

```
ProfileEverything.tsx
```

---

# Component Rules

Components should:

* receive data via props
* avoid business logic
* avoid API calls
* avoid navigation logic when possible
* avoid storage access
* avoid global mutations

UI should only render.

---

# Business Logic

Business logic belongs in:

* hooks
* services
* Zustand stores
* utilities

Never inside presentation components.

---

# Navigation

Use Expo Router.

Never scatter route strings throughout the project.

Use centralized route constants.

Example:

```
ROUTES.profile.edit
ROUTES.orders.history
ROUTES.settings.language
```

Never write:

```
router.push("/profile/edit")
```

throughout the codebase.

---

# State Management

Use Zustand.

Global state:

* authentication
* user
* cart
* favorites
* theme

Local UI state stays inside components.

Avoid global state for temporary UI values.

---

# Styling

Never use inline styles.

Always use StyleSheet.

Example:

```
const styles = StyleSheet.create(...)
```

No exceptions.

---

# Theme Usage

Never hardcode:

* colors
* spacing
* radius
* typography
* shadows

Always use theme tokens.

Good:

```
theme.colors.primary
theme.spacing.md
theme.radius.lg
theme.typography.titleMedium
```

Avoid:

```
"#FF6B00"
16
24
8
```

inside components.

---

# Design Language

Hungrilla uses a premium design system.

Characteristics:

* clean
* minimal
* generous spacing
* rounded corners
* subtle shadows
* smooth animations
* clear typography hierarchy

Avoid clutter.

Whitespace is intentional.

---

# Performance

Always optimize for rendering performance.

Use:

* React.memo where beneficial
* useCallback only when it prevents rerenders
* useMemo only for expensive calculations

Avoid premature optimization.

---

# Lists

Use FlatList.

Never use ScrollView for long collections.

Always provide:

* keyExtractor
* getItemLayout when possible
* removeClippedSubviews
* windowSize
* initialNumToRender

Memoize list items when appropriate.

---

# Images

Prefer optimized image rendering.

Lazy load large images when possible.

Avoid unnecessary image re-renders.

Never resize massive images on the JS thread.

---

# Animations

Use React Native Reanimated.

Animations should be:

* subtle
* meaningful
* smooth

Avoid excessive motion.

Prefer:

* Fade
* Scale
* Translate

Keep animations under 300ms unless intentionally slower.

---

# Accessibility

Every interactive component must include:

* accessibilityRole
* accessibilityLabel
* accessibilityHint when useful

Touch targets should be at least 44×44.

Support font scaling.

Ensure sufficient color contrast.

---

# Error Handling

Never swallow errors.

Use:

```
try
catch
```

only when meaningful.

Log unexpected failures through the project's logging service.

Provide graceful UI fallbacks.

---

# TypeScript

Strict mode is required.

Never use:

```
any
```

Prefer:

* unknown
* generics
* discriminated unions
* interfaces for public APIs
* type aliases for utility types

---

# Naming

Use descriptive names.

Good:

```
ProfileHeader
RestaurantCard
OrderSummary
PaymentMethodItem
```

Avoid:

```
Header2
DataCard
Thing
Temp
Helper
```

---

# Functions

Functions should be short.

Prefer early returns.

Avoid deep nesting.

Maximum preferred nesting:

```
2-3 levels
```

---

# Constants

Extract magic values.

Example:

```
const AVATAR_SIZE = 88;
```

Avoid:

```
width: 88
```

inside styles.

---

# Imports

Order imports consistently.

1. React
2. React Native
3. Third-party packages
4. Aliased imports
5. Relative imports
6. Types

Keep imports grouped.

---

# Hooks

Custom hooks belong in:

```
hooks/
```

Hooks should:

* encapsulate logic
* avoid UI
* return stable APIs
* expose loading and error states when applicable

---

# Reusability

Before creating a component, ask:

Can this be reused elsewhere?

If yes:

Move it into:

```
components/ui
```

or

```
components/common
```

---

# API Layer

Never call fetch directly inside UI.

Use services.

Example:

```
services/profile.ts
services/orders.ts
```

---

# Storage

Centralize storage.

Never access AsyncStorage throughout the app.

Use the shared storage abstraction.

---

# Logging

Use the project's logger.

Avoid:

```
console.log()
```

except during temporary debugging.

---

# Comments

Code should explain itself.

Only comment:

* complex algorithms
* business rules
* non-obvious decisions

Never narrate obvious code.

---

# Screen Responsibilities

Each screen should:

* orchestrate data
* compose components
* delegate rendering
* avoid business logic

---

# Component Responsibilities

Each component should:

* render UI
* expose callbacks
* remain reusable

Nothing more.

---

# AI Generation Rules

Whenever generating code:

* Match the existing architecture.
* Reuse existing components before creating new ones.
* Never duplicate functionality.
* Never introduce new design patterns unless there is a clear benefit.
* Respect established naming conventions.
* Use project aliases instead of deep relative imports.
* Generate production-ready code only.
* Do not leave TODOs, placeholders, or incomplete implementations.
* Keep render trees shallow.
* Prefer composition over conditional rendering.
* Ensure all new code passes TypeScript strict mode and linting without modification.
* Preserve backward compatibility unless explicitly instructed otherwise.

---

# Definition of Done

A file is complete only if it:

* Compiles without errors.
* Passes TypeScript strict mode.
* Follows the project architecture.
* Uses theme tokens.
* Is accessible.
* Is responsive.
* Supports dark mode.
* Has no duplicated logic.
* Contains no unused imports.
* Contains no dead code.
* Contains no inline styles.
* Contains no magic numbers.
* Has meaningful naming.
* Is ready for production without further refactoring.

---

# Final Rule

Every generated file should look as if it was written by the same senior engineer on the same day.

Consistency is a feature, not an afterthought.
