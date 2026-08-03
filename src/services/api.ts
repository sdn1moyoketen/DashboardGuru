// src/services/api.ts

export interface LoginRequest {
  username: string;
  password: string;
}

class ApiService {

  async login(data: LoginRequest) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
      credentials: "include",
    });

    return res.json();
  }

  async logout() {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    return res.json();
  }

  async me() {
    const res = await fetch("/api/auth/me", {
      credentials: "include",
    });

    return res.json();
  }

  async getData() {
    const res = await fetch("/api/data", {
      credentials: "include",
    });

    return res.json();
  }

  async saveData(data: any) {
    const res = await fetch("/api/data", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return res.json();
  }

  async backup() {
    const res = await fetch("/api/database/backup", {
      credentials: "include",
    });

    return res.json();
  }

  async restore(data: any) {
    const res = await fetch("/api/database/restore", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return res.json();
  }

  // ===========================
  // EXPORT EXCEL
  // ===========================

  async exportExcel(table: string) {
    const res = await fetch(`/api/export/${table}`, {
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("Gagal export Excel");
    }

    return res.blob();
  }

  async exportAllExcel() {
    const res = await fetch("/api/export/all", {
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("Gagal export seluruh database");
    }

    return res.blob();
  }

}

export const api = new ApiService();