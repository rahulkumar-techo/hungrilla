# Test And Transition Cleanup Checklist

- [x] Removed custom overlay/shared transition files for menu card navigation.
- [x] Kept menu navigation simple with the native Expo Router stack transition.
- [x] Kept cached `expo-image` usage for menu card and menu detail images.
- [x] Added menu API tests.
- [x] Added menu query hook tests.
- [x] Added cart & favorites store tests.
- [x] Added screen transition config tests.
- [x] Removed UI/component tests (Button, AddToCartButton, MenuCard, SearchBar, Screen, Container animations) — kept API + store + hook + config coverage only.
- [x] Run full test suite.
- [x] Run TypeScript check.
- [x] Run lint.
- [ ] Commit changes with a clear message.
- [ ] Push to `origin dev`.

| Purpose                  | Recommended                                              | Why                              |
| ------------------------ | -------------------------------------------------------- | -------------------------------- |
| Unit & Component Testing | **Jest** + **React Native Testing Library (RNTL)** ⭐⭐⭐⭐⭐ | Industry standard                |
| End-to-End (E2E)         | **Maestro** ⭐⭐⭐⭐⭐                                        | Very easy, works great with Expo |
| Alternative E2E          | **Detox**                                                | More powerful but more setup     |
| API Mocking              | **Mock Service Worker (MSW)**                            | Clean API mocking                |
| Visual Regression        | **Loki**                                                 | Screenshot testing               |
| Performance              | **React DevTools Profiler** + **Flipper**                | Detect unnecessary renders       |
