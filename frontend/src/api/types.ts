export interface DailyMix {
    date: string;
    averageShares: Record<string, number>;
    cleanShare: number;
    intervalCount: number;
}

export interface ChargingWindow {
    start: string;
    end: string;
    cleanShare: number;
}

export interface Charger {
    id: number;
    name: string;
    location: string;
}

export interface Reservation {
    id: number;
    chargerId: number;
    chargerName: string;
    chargerLocation: string;
    start: string;
    end: string;
}

export interface CreateReservationRequest {
    chargerId: number;
    start: string;
    durationHours: number;
}

export interface ApiError {
    status: number;
    message: string;
}

export interface ReservationPrefill {
    start: string;
    durationHours: number;
}