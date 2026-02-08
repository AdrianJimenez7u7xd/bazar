import { Category } from "../types/category";

const API_URL = "http://127.0.0.1:8000/api/categorias/";

export const categoryService = {
    getAll: async (token: string): Promise<Category[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error fetching categories");
        return response.json();
    },

    create: async (formData: FormData, token: string): Promise<Category> => {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                // Note: Don't set Content-Type for FormData, browser will set it with boundary
            },
            body: formData,
        });
        if (!response.ok) throw new Error("Error creating category");
        return response.json();
    },

    update: async (id: number, formData: FormData, token: string): Promise<Category> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
            body: formData,
        });
        if (!response.ok) throw new Error("Error updating category");
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting category");
    },
};
