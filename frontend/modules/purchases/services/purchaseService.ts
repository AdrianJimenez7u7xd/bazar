import { Purchase, PurchaseCreate } from "../types/purchase";

const API_URL = "http://127.0.0.1:8000/api/compras/";

export const purchaseService = {
    getAll: async (token: string): Promise<Purchase[]> => {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error fetching purchases");
        return response.json();
    },

    create: async (data: PurchaseCreate, token: string): Promise<Purchase> => {
        const formData = new FormData();
        formData.append('tipo', data.tipo);
        if (data.proveedor) formData.append('proveedor', data.proveedor.toString());
        if (data.notas) formData.append('notas', data.notas);
        if (data.imagen) formData.append('imagen', data.imagen);

        // Serialize details as JSON string
        formData.append('detalles', JSON.stringify(data.detalles));

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                // No Content-Type header so browser sets boundary for multipart/form-data
            },
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.detail || "Error creating purchase");
        }
        return response.json();
    },

    delete: async (id: number, token: string): Promise<void> => {
        const response = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error("Error deleting purchase");
    },
};
