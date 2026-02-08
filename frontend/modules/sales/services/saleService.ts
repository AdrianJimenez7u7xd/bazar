import { Sale, SaleCreate } from "../types/sale";

const API_URL = "http://127.0.0.1:8000/api/ventas/";

export const saleService = {
    getAll: async (token: string): Promise<Sale[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error fetching sales");
        return response.json();
    },

    create: async (data: SaleCreate, token: string): Promise<Sale> => {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Error creating sale");
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting sale");
    },
};
