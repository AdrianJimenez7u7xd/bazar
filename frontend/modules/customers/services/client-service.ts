import { Cliente } from "../types/client"

const API_URL = "http://127.0.0.1:8000/api/clientes/"

const getHeaders = () => {
    const token = localStorage.getItem("accessToken")
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    }
}

export const getClients = async (): Promise<Cliente[]> => {
    const res = await fetch(API_URL, { headers: getHeaders() })
    if (!res.ok) throw new Error("Error fetching clients")
    return res.json()
}

export const createClient = async (client: Omit<Cliente, "id" | "fecha_registro">): Promise<Cliente> => {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(client)
    })
    if (!res.ok) throw new Error("Error creating client")
    return res.json()
}

export const updateClient = async (id: number, client: Partial<Cliente>): Promise<Cliente> => {
    const res = await fetch(`${API_URL}${id}/`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(client)
    })
    if (!res.ok) throw new Error("Error updating client")
    return res.json()
}

export const deleteClient = async (id: number): Promise<void> => {
    const res = await fetch(`${API_URL}${id}/`, {
        method: "DELETE",
        headers: getHeaders()
    })
    if (!res.ok) throw new Error("Error deleting client")
}
