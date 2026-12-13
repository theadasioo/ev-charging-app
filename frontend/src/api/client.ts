import type {
    ApiError,
    Charger,
    ChargingWindow,
    CreateReservationRequest,
    DailyMix,
    Reservation,
} from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export class ApiRequestError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            headers: { 'Content-Type': 'application/json' },
            ...options,
        });
    } catch {
        throw new ApiRequestError(0, 'Brak połączenia z serwerem. Spróbuj ponownie za chwilę.');
    }

    if (!response.ok) {
        let message = `Błąd serwera (${response.status})`;
        try {
            const body = (await response.json()) as ApiError;
            if (body.message) {
                message = body.message;
            }
        } catch {
            // odpowiedź bez JSON
        }
        throw new ApiRequestError(response.status, message);
    }

    if (response.status === 204) {
        return undefined as T;
    }
    return (await response.json()) as T;
}

export const api = {
    getEnergyMix: () => request<DailyMix[]>('/api/energy-mix'),
    getChargingWindow: (hours: number) =>
        request<ChargingWindow>(`/api/charging-window?hours=${hours}`),
    getChargers: () => request<Charger[]>('/api/chargers'),
    getReservations: () => request<Reservation[]>('/api/reservations'),
    createReservation: (body: CreateReservationRequest) =>
        request<Reservation>('/api/reservations', {
            method: 'POST',
            body: JSON.stringify(body),
        }),
    cancelReservation: (id: number) =>
        request<void>(`/api/reservations/${id}`, { method: 'DELETE' }),
};