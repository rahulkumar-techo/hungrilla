/* global jest */
// jest.setup.ts
require("react-native-gesture-handler/jestSetup");

jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");

  const chainable = () => {
    const node = {};
    node.duration = () => node;
    node.easing = () => node;
    node.withInitialValues = () => node;
    return node;
  };

  return {
    __esModule: true,
    default: { View },
    View,
    Animated: { View: function AnimatedView(props) { return View(props); } },
    Easing: { bezier: () => ({ __bezier: true }) },
    FadeIn: { duration: chainable },
    FadeOut: { duration: chainable },
    LinearTransition: { duration: chainable },
    useSharedValue: (v) => ({ value: v }),
    useAnimatedStyle: (fn) => (typeof fn === "function" ? fn() : {}),
    useAnimatedScrollHandler: () => () => {},
    withTiming: (v) => v,
    withSpring: (v) => v,
    interpolate: (v) => v,
    runOnJS: (fn) => fn,
    runOnUI: (fn) => fn,
    measure: () => ({}),
  };
});

jest.mock("@react-native-async-storage/async-storage", () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key) => Promise.resolve(store.get(key) ?? null)),
      setItem: jest.fn((key, value) => {
        store.set(key, value);
        return Promise.resolve();
      }),
      removeItem: jest.fn((key) => {
        store.delete(key);
        return Promise.resolve();
      }),
      getAllKeys: jest.fn(() => Promise.resolve(Array.from(store.keys()))),
      clear: jest.fn(() => {
        store.clear();
        return Promise.resolve();
      }),
    },
  };
});

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  Link: "Link",
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
  Stack: { Screen: "Stack.Screen" },
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: "SafeAreaView",
  SafeAreaProvider: "SafeAreaProvider",
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  useSafeAreaFrame: () => ({ x: 0, y: 0, width: 0, height: 0 }),
}));
