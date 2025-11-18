import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface User {
  id: string;
  email: string;
  name: string;
  activeCompanyId: string | null;
}

export interface Company {
  id: string;
  name: string;
  logo: string | null;
  role?: string;
  joinedAt?: string;
}

export interface Member {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  joinedAt: string;
}

export interface CompanyDetails extends Company {
  members: Member[];
  createdAt: string;
  updatedAt: string;
}

export interface Invite {
  id: string;
  email: string;
  token: string;
  role: string;
  expiresAt: string;
  companyName: string;
}

// Auth API
export const authApi = {
  signup: async (email: string, name: string, password: string) => {
    const { data } = await api.post("/auth/signup", { email, name, password });
    return data.data;
  },

  login: async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    return data.data;
  },

  logout: async () => {
    const { data } = await api.post("/auth/logout");
    return data;
  },

  me: async () => {
    const { data } = await api.get("/auth/me");
    return data.data;
  },

  acceptInvite: async (token: string, name?: string, password?: string) => {
    const { data } = await api.post("/auth/accept-invite", {
      token,
      name,
      password,
    });
    return data.data;
  },
};

// Company API
export const companyApi = {
  create: async (name: string, logo?: string) => {
    const { data } = await api.post("/company", { name, logo });
    return data.data;
  },

  list: async (page: number = 1, perPage: number = 10) => {
    const { data } = await api.get("/companies", { params: { page, perPage } });
    return data.data;
  },

  select: async (id: string) => {
    const { data } = await api.post(`/company/${id}/select`);
    return data.data;
  },

  getDetails: async (id: string) => {
    const { data } = await api.get(`/company/${id}`);
    return data.data;
  },

  invite: async (companyId: string, email: string, role?: string) => {
    const { data } = await api.post(`/company/${companyId}/invite`, {
      email,
      role,
    });
    return data.data;
  },

  removeMember: async (companyId: string, membershipId: string) => {
    const { data } = await api.delete(
      `/company/${companyId}/member/${membershipId}`,
    );
    return data.data;
  },
};

export default api;
