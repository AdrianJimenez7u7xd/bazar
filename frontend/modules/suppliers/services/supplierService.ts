import { Supplier } from "../types/supplier";

const API_URL = "http://127.0.0.1:8000/api/proveedores/";

export const supplierService = {
    getAll: async (token: string): Promise<Supplier[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });
        if (!response.ok) throw new Error("Error fetching suppliers");
        return response.json();
    },

    create: async (supplier: Omit<Supplier, "id">, token: string): Promise<Supplier> => {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(supplier),
        });
        if (!response.ok) throw new Error("Error creating supplier");
        return response.json();
    },

    update: async (id: number, supplier: Partial<Supplier>, token: string): Promise<Supplier> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(supplier),
        });
        if (!response.ok) throw new Error("Error updating supplier");
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting supplier");
    },
};
