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

const WINDOW = {
    start: '2026-12-15T02:00:00Z',
    end: '2026-12-15T06:00:00Z',
    cleanShare: 81.25,
};

describe('ChargingWindowView', () => {
    it('requests selected duration and shows the result', async () => {
        mockedApi.getChargingWindow.mockResolvedValue(WINDOW);
        const user = userEvent.setup();

        renderWithMantine(<ChargingWindowView onReserve={vi.fn()} />);
        await user.click(screen.getByText('4 h'));
        await user.click(screen.getByRole('button', { name: 'Znajdź najlepszy termin' }));

        expect(mockedApi.getChargingWindow).toHaveBeenCalledWith(4);
        expect(await screen.findByText('81.3%')).toBeInTheDocument();
    });

    it('passes found window to reservation form', async () => {
        mockedApi.getChargingWindow.mockResolvedValue(WINDOW);
        const onReserve = vi.fn();
        const user = userEvent.setup();

        renderWithMantine(<ChargingWindowView onReserve={onReserve} />);
        await user.click(screen.getByText('4 h'));
        await user.click(screen.getByRole('button', { name: 'Znajdź najlepszy termin' }));
        await user.click(await screen.findByRole('button', { name: 'Zarezerwuj ten termin' }));

        expect(onReserve).toHaveBeenCalledWith({ start: WINDOW.start, durationHours: 4 });
    });

    it('keeps duration of the found window when selection changes later', async () => {
        mockedApi.getChargingWindow.mockResolvedValue(WINDOW);
        const onReserve = vi.fn();
        const user = userEvent.setup();

        renderWithMantine(<ChargingWindowView onReserve={onReserve} />);
        await user.click(screen.getByText('4 h'));
        await user.click(screen.getByRole('button', { name: 'Znajdź najlepszy termin' }));
        await screen.findByText('81.3%');
        await user.click(screen.getByText('2 h'));
        await user.click(screen.getByRole('button', { name: 'Zarezerwuj ten termin' }));

        expect(onReserve).toHaveBeenCalledWith({ start: WINDOW.start, durationHours: 4 });
    });

    it('shows backend error message', async () => {
        mockedApi.getChargingWindow.mockRejectedValue(
            new Error('Za mało danych prognozy, aby wyznaczyć okno ładowania'),
        );
        const user = userEvent.setup();

        renderWithMantine(<ChargingWindowView onReserve={vi.fn()} />);
        await user.click(screen.getByRole('button', { name: 'Znajdź najlepszy termin' }));

        expect(
            await screen.findByText('Za mało danych prognozy, aby wyznaczyć okno ładowania'),
        ).toBeInTheDocument();
    });
});