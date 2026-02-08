import { InventoryStats } from "../types/inventory";

const API_URL = "http://127.0.0.1:8000/api/inventario/stats/";

export const inventoryService = {
    getStats: async (token: string): Promise<InventoryStats> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error fetching inventory stats");
        return response.json();
    },
};
