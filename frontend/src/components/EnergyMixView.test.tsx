import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { EnergyMixView } from './EnergyMixView';
import { renderWithMantine } from '../test/render';
import { api } from '../api/client';
import type { DailyMix } from '../api/types';

vi.mock('../api/client', () => ({
    api: { getEnergyMix: vi.fn() },
}));

const mockedApi = vi.mocked(api);

function day(date: string, cleanShare: number, intervalCount: number): DailyMix {
    return {
        date,
        averageShares: { wind: cleanShare, gas: 100 - cleanShare },
        cleanShare,
        intervalCount,
    };
}

function cardOf(label: string) {
    return screen.getByText(label).closest('.mantine-Card-root') as HTMLElement;
}

describe('EnergyMixView', () => {
    it('marks the day with the highest clean share', async () => {
        mockedApi.getEnergyMix.mockResolvedValue([
            day('2026-12-14', 40, 48),
            day('2026-12-15', 70, 48),
            day('2026-12-16', 55, 48),
        ]);

        renderWithMantine(<EnergyMixView />);

        expect(await screen.findByText('70.0%')).toBeInTheDocument();
        expect(within(cardOf('Jutro')).getByText('Najczystszy dzień')).toBeInTheDocument();
        expect(within(cardOf('Dziś')).queryByText('Najczystszy dzień')).not.toBeInTheDocument();
    });

    it('shows warnings for incomplete and missing data', async () => {
        mockedApi.getEnergyMix.mockResolvedValue([
            day('2026-12-14', 40, 48),
            day('2026-12-15', 60, 19),
            day('2026-12-16', 0, 0),
        ]);

        renderWithMantine(<EnergyMixView />);

        expect(await screen.findByText('Niepełne dane: 19/48 przedziałów')).toBeInTheDocument();
        expect(screen.getByText('Brak danych prognozy dla tego dnia')).toBeInTheDocument();
    });

    it('shows error message when request fails', async () => {
        mockedApi.getEnergyMix.mockRejectedValue(new Error('Brak połączenia z serwerem.'));

        renderWithMantine(<EnergyMixView />);

        expect(await screen.findByText('Brak połączenia z serwerem.')).toBeInTheDocument();
    });
});