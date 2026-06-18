export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1";

const TOKEN_KEY = "et_token";
const USER_KEY = "et_user";

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
  path?: string;
  timestamp?: string;
}

export interface User {
  email: string;
  fullName?: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

export interface Category {
  id: string;
  name: string;
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export const setUser = (user: User | null) => {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
};

export const getUser = (): User | null => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  let body: ApiResponse<T>;

  try {
    body = await response.json();
  } catch {
    throw new Error("Invalid server response");
  }

  if (response.status === 401) {
    setToken(null);
    setUser(null);
    throw new Error("Session expired");
  }

  if (!response.ok || !body.success) {
    throw new Error(body.message || "Request failed");
  }

  return body.data;
}

export const authApi = {
  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const body = await response.json();

    if (!response.ok || !body.success) {
      throw new Error(body.message || "Login failed");
    }

    const token = body.data.token;

    setToken(token);

    return body.data;
  },

  async register(fullName: string, email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password }),
    });

    const body = await response.json();

    if (!response.ok || !body.success) {
      throw new Error(body.message || "Registration failed");
    }

    return body.data;
  },

  logout() {
    setToken(null);
    setUser(null);
  },
};

export const expensesApi = {
  list(params: {
    pageNumber?: number;
    pageSize?: number;
    category?: string;
    startDate?: string;
    endDate?: string;
    asc?: boolean;
  }) {
    const query = new URLSearchParams();

    query.set("pageNumber", String(params.pageNumber ?? 0));
    query.set("pageSize", String(params.pageSize ?? 10));

    if (params.category) query.set("category", params.category);
    if (params.startDate) query.set("startDate", params.startDate);
    if (params.endDate) query.set("endDate", params.endDate);
    if (params.asc !== undefined) query.set("asc", String(params.asc));

    return request<Page<Expense>>(`/expenses?${query.toString()}`);
  },

  get(id: string) {
    return request<Expense>(`/expenses/${id}`);
  },

  create(data: Omit<Expense, "id">) {
    return request<Expense>("/expenses", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id: string, data: Partial<Expense>) {
    return request<Expense>(`/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id: string) {
    return request<void>(`/expenses/${id}`, {
      method: "DELETE",
    });
  },

  monthly(year: number, month: number) {
    return request<Page<Expense>>(
      `/expenses/monthly?year=${year}&month=${month}&pageNumber=0&pageSize=20&asc=true`,
    );
  },
};

export const categoriesApi = {
  list(pageNumber = 0, pageSize = 100) {
    return request<Page<Category>>(`/categories?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  },

  get(id: string) {
    return request<Category>(`/categories/${id}`);
  },

  create(data: Omit<Category, "id">) {
    return request<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id: string, data: Partial<Category>) {
    return request<Category>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id: string) {
    return request<void>(`/categories/${id}`, {
      method: "DELETE",
    });
  },
};

export const reportsApi = {
  monthlyTotal(year: number, month: number) {
    return request<number | { total: number }>(
      `/reports/monthly/total?year=${year}&month=${month}`,
    );
  },

  monthlyByCategory(year: number, month: number) {
    return request<
      | Record<string, number>
      | Array<{ category: string; total: number }>
      | Page<{ category: string; total: number }>
    >(`/reports/monthly/categories?year=${year}&month=${month}&pageNumber=0&pageSize=100`);
  },

  monthlySummary(year: number) {
    return request<Array<{ month: number; total: number }> | Record<string, number>>(
      `/reports/monthly-summary?year=${year}`,
    );
  },

  yearlySummary(year: number) {
    return request<number | { total: number }>(`/reports/yearly-summary?year=${year}`);
  },

  categoryTotals(pageNumber = 0, pageSize = 20) {
    return request<
      Page<{ category: string; total: number }> | Array<{ category: string; total: number }>
    >(`/reports/categories/total?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  },
};

export function normalizeMonthlyByCategory(data: any) {
  if (!data) return [];

  const items = Array.isArray(data) ? data : (data.content ?? []);

  return items.map((item: any) => ({
    category: item.category ?? item.categoryName,
    total: item.total ?? item.totalAmount,
  }));
}

export function normalizeMonthlySummary(data: any) {
  if (!data) return [];

  return data.map((item: any) => ({
    month: item.month,
    total: item.total ?? item.totalExpense,
  }));
}

export function unwrapPage<T>(data: Page<T> | T[] | undefined): {
  items: T[];
  totalPages: number;
  totalElements: number;
} {
  if (!data) {
    return {
      items: [],
      totalPages: 0,
      totalElements: 0,
    };
  }

  if (Array.isArray(data)) {
    return {
      items: data,
      totalPages: 1,
      totalElements: data.length,
    };
  }

  return {
    items: data.content ?? [],
    totalPages: data.totalPages ?? 0,
    totalElements: data.totalElements ?? 0,
  };
}

export function unwrapTotal(value: any): number {
  if (!value) return 0;

  if (typeof value === "number") {
    return value;
  }

  if ("totalExpense" in value) {
    return Number(value.totalExpense);
  }

  if ("total" in value) {
    return Number(value.total);
  }

  return 0;
}
