/* eslint-disable no-var */
import { useMenus } from "@/features/menus/hooks/useMenus";
import { useMenu } from "@/features/menus/hooks/useMenu";
import { menuKeys } from "@/features/menus/keys";

// Jest hoists `jest.mock` above these declarations, but the factory runs
// lazily on first require — so the mock functions are assigned inside the
// factory. `var` (not `let`/`const`) is required so the binding exists when
// the factory executes.
var mockUseQuery: any;
var mockUseQueryClient: any;
var mockGetMenus: any;
var mockGetMenu: any;

jest.mock("@tanstack/react-query", () => {
  mockUseQuery = jest.fn();
  mockUseQueryClient = jest.fn(() => ({
    getQueryData: jest.fn(),
    getQueriesData: jest.fn(() => []),
  }));
  return {
    useQuery: mockUseQuery,
    useQueryClient: mockUseQueryClient,
  };
});

jest.mock("@/apis/menus.api", () => {
  mockGetMenus = jest.fn();
  mockGetMenu = jest.fn();
  return { menuApi: { getMenus: mockGetMenus, getMenu: mockGetMenu } };
});

beforeEach(() => {
  jest.clearAllMocks();
  mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });
});

describe("menu query hooks", () => {
  it("configures the menu list query", () => {
    useMenus();

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: menuKeys.lists(),
        queryFn: mockGetMenus,
      }),
    );
  });

  it("configures the menu detail query with enabled true for valid ids", () => {
    useMenu(12);

    const options = mockUseQuery.mock.calls[0][0];
    expect(options.queryKey).toEqual(menuKeys.detail(12));
    expect(options.enabled).toBe(true);

    options.queryFn();
    expect(mockGetMenu).toHaveBeenCalledWith(12);
  });

  it("disables the detail query when id is not available", () => {
    useMenu(0);

    expect(mockUseQuery.mock.calls[0][0]).toMatchObject({
      queryKey: menuKeys.detail(0),
      enabled: false,
    });
  });
});
