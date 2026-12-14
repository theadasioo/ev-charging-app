// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

function jsonResponse(body: unknown, status: number) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

describe('api client', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('returns parsed data on success', async () => {
        const chargers = [{ id: 1, name: 'CHG-01', location: 'London' }];
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(chargers, 200)));

        await expect(api.getChargers()).resolves.toEqual(chargers);
    });

    it('passes backend error message to the caller', async () => {
        const message = 'Ładowarka CHG-01 jest już zarezerwowana w wybranym terminie';
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ status: 409, message }, 409)));

        await expect(
            api.createReservation({ chargerId: 1, start: '2026-12-20T10:00:00Z', durationHours: 2 }),
        ).rejects.toMatchObject({ status: 409, message });
    });

    it('returns readable message when server is unreachable', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

        await expect(api.getEnergyMix()).rejects.toMatchObject({
            status: 0,
            message: 'Brak połączenia z serwerem. Spróbuj ponownie za chwilę.',
        });
    });

    it('handles empty response after cancelling', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

        await expect(api.cancelReservation(5)).resolves.toBeUndefined();
    });
});