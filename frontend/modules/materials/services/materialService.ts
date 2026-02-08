import { Material } from "../types/material";

const API_URL = "http://127.0.0.1:8000/api/materiales/";

export const materialService = {
    getAll: async (token: string): Promise<Material[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error fetching materials");
        return response.json();
    },

    create: async (formData: FormData, token: string): Promise<Material> => {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
            body: formData,
        });
        if (!response.ok) throw new Error("Error creating material");
        return response.json();
    },

    update: async (id: number, formData: FormData, token: string): Promise<Material> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
            body: formData,
        });
        if (!response.ok) throw new Error("Error updating material");
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting material");
    },
};
