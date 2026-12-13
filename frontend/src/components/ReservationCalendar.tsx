import { Card, Text, Title } from '@mantine/core';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import plLocale from '@fullcalendar/core/locales/pl';
import type { Reservation } from '../api/types';

const CHARGER_COLORS = ['#228be6', '#40c057', '#fd7e14', '#be4bdb'];

interface ReservationCalendarProps {
    reservations: Reservation[];
    showingAll: boolean;
}

export function ReservationCalendar({ reservations, showingAll }: ReservationCalendarProps) {
    const events = reservations.map((r) => ({
        id: String(r.id),
        title: r.chargerName,
        start: r.start,
        end: r.end,
        color: CHARGER_COLORS[(r.chargerId - 1) % CHARGER_COLORS.length],
    }));

    return (
        <Card withBorder padding="lg" radius="md">
            <Title order={4}>Kalendarz rezerwacji</Title>
            <Text size="sm" c="dimmed" mb="md">
                {showingAll
                    ? 'Wszystkie ładowarki. Wybierz ładowarkę w formularzu, aby zobaczyć tylko jej zajęte terminy.'
                    : 'Zajęte terminy wybranej ładowarki.'}
            </Text>
            <FullCalendar
                plugins={[timeGridPlugin]}
                initialView="timeGridWeek"
                locale={plLocale}
                events={events}
                allDaySlot={false}
                nowIndicator
                height={600}
                scrollTime="07:00:00"
            />
        </Card>
    );
}