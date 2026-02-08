import { Customer } from "../types/customer";

const API_URL = "http://127.0.0.1:8000/api/clientes/";

export const customerService = {
    getAll: async (token: string): Promise<Customer[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });
        if (!response.ok) throw new Error("Error fetching customers");
        return response.json();
    },

    create: async (customer: Omit<Customer, "id" | "fecha_registro">, token: string): Promise<Customer> => {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(customer),
        });
        if (!response.ok) throw new Error("Error creating customer");
        return response.json();
    },

    update: async (id: number, customer: Partial<Customer>, token: string): Promise<Customer> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(customer),
        });
        if (!response.ok) throw new Error("Error updating customer");
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting customer");
    },
};
