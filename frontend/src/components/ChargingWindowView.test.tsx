import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChargingWindowView } from './ChargingWindowView';
import { renderWithMantine } from '../test/render';
import { api } from '../api/client';

vi.mock('../api/client', () => ({
    api: { getChargingWindow: vi.fn() },
}));

const mockedApi = vi.mocked(api);

describe('ChargingWindowView', () => {
    it('requests selected duration and shows the result', async () => {
        mockedApi.getChargingWindow.mockResolvedValue({
            start: '2026-12-15T02:00:00Z',
            end: '2026-12-15T06:00:00Z',
            cleanShare: 81.25,
        });
        const user = userEvent.setup();

        renderWithMantine(<ChargingWindowView />);
        await user.click(screen.getByText('4 h'));
        await user.click(screen.getByRole('button', { name: 'Znajdź najlepszy termin' }));

        expect(mockedApi.getChargingWindow).toHaveBeenCalledWith(4);
        expect(await screen.findByText('81.3%')).toBeInTheDocument();
    });

    it('shows backend error message', async () => {
        mockedApi.getChargingWindow.mockRejectedValue(
            new Error('Za mało danych prognozy, aby wyznaczyć okno ładowania'),
        );
        const user = userEvent.setup();

        renderWithMantine(<ChargingWindowView />);
        await user.click(screen.getByRole('button', { name: 'Znajdź najlepszy termin' }));

        expect(
            await screen.findByText('Za mało danych prognozy, aby wyznaczyć okno ładowania'),
        ).toBeInTheDocument();
    });
});