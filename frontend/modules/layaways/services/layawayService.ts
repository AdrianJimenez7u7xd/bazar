import { Layaway, LayawayCreate } from "../types/layaway";

const API_URL = "http://127.0.0.1:8000/api/apartados/";

export const layawayService = {
    getAll: async (token: string): Promise<Layaway[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error fetching layaways");
        return response.json();
    },

    create: async (data: LayawayCreate, token: string): Promise<Layaway> => {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Error creating layaway");
        return response.json();
    },

    addPayment: async (id: number, monto: number, notas: string, token: string): Promise<Layaway> => {
        const response = await fetch(`${API_URL}${id}/agregar_pago/`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ monto, notas }),
        });
        if (!response.ok) throw new Error("Error adding payment");
        return response.json();
    },

    cancel: async (id: number, token: string): Promise<Layaway> => {
        const response = await fetch(`${API_URL}${id}/cancelar/`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error canceling layaway");
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting layaway");
    },
};
