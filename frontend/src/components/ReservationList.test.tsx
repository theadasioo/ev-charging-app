import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReservationList } from './ReservationList';
import { renderWithMantine } from '../test/render';
import type { Reservation } from '../api/types';

const HOUR = 60 * 60 * 1000;

function reservation(id: number, startOffsetHours: number): Reservation {
    const start = Date.now() + startOffsetHours * HOUR;
    return {
        id,
        chargerId: 1,
        chargerName: 'CHG-01 DC 50 kW',
        chargerLocation: 'London',
        start: new Date(start).toISOString(),
        end: new Date(start + 2 * HOUR).toISOString(),
    };
}

describe('ReservationList', () => {
    it('shows empty state', () => {
        renderWithMantine(<ReservationList reservations={[]} onCancel={vi.fn()} />);

        expect(screen.getByText('Nie masz jeszcze żadnych rezerwacji.')).toBeInTheDocument();
    });

    it('allows cancelling only upcoming reservations', async () => {
        const onCancel = vi.fn();
        const user = userEvent.setup();

        renderWithMantine(
            <ReservationList
                reservations={[reservation(1, -48), reservation(2, 24)]}
                onCancel={onCancel}
            />,
        );

        expect(screen.getByText('Zakończona')).toBeInTheDocument();
        const cancelButtons = screen.getAllByRole('button', { name: 'Anuluj' });
        expect(cancelButtons).toHaveLength(1);

        await user.click(cancelButtons[0]);
        expect(onCancel).toHaveBeenCalledWith(2);
    });
});