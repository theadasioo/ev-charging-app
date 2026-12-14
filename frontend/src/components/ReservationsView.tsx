import { useEffect, useState } from 'react';
import { Alert, Group, Loader, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { api } from '../api/client';
import type { Charger, Reservation, ReservationPrefill } from '../api/types';
import { ReservationForm } from './ReservationForm';
import { ReservationCalendar } from './ReservationCalendar';
import { ReservationList } from './ReservationList';


interface ReservationsViewProps {
    prefill: ReservationPrefill | null;
}


export function ReservationsView({ prefill }: ReservationsViewProps) {
    const [chargers, setChargers] = useState<Charger[]>([]);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [selectedChargerId, setSelectedChargerId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        Promise.all([api.getChargers(), api.getReservations()])
            .then(([chargerList, reservationList]) => {
                setChargers(chargerList);
                setReservations(reservationList);
            })
            .catch((e: Error) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    async function reloadReservations() {
        try {
            setReservations(await api.getReservations());
        } catch (e) {
            notifications.show({ color: 'red', title: 'Nie udało się odświeżyć listy', message: (e as Error).message });
        }
    }

    async function handleCancel(id: number) {
        try {
            await api.cancelReservation(id);
            notifications.show({ color: 'green', title: 'Anulowano', message: 'Rezerwacja została anulowana' });
            await reloadReservations();
        } catch (e) {
            notifications.show({ color: 'red', title: 'Nie udało się anulować', message: (e as Error).message });
        }
    }

    if (loading) {
        return (
            <Group justify="center" py="xl">
                <Loader />
                <Text c="dimmed">Ładowanie rezerwacji...</Text>
            </Group>
        );
    }

    if (error) {
        return (
            <Alert color="red" title="Nie udało się pobrać danych">
                {error}
            </Alert>
        );
    }

    const calendarReservations = selectedChargerId
        ? reservations.filter((r) => String(r.chargerId) === selectedChargerId)
        : reservations;

    return (
        <Stack gap="lg">
            <ReservationForm
                chargers={chargers}
                selectedChargerId={selectedChargerId}
                onChargerChange={setSelectedChargerId}
                onCreated={reloadReservations}
                prefill={prefill}
            />
            <ReservationCalendar reservations={calendarReservations} showingAll={selectedChargerId === null} />
            <ReservationList reservations={reservations} onCancel={handleCancel} />
        </Stack>
    );
}