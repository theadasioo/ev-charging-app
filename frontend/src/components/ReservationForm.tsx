import { useState } from 'react';
import { Alert, Button, Card, Select, SimpleGrid, Title } from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import dayjs from 'dayjs';
import { api } from '../api/client';
import type { Charger, ReservationPrefill } from '../api/types';
import { formatDateTime } from '../utils/format';

const DURATION_OPTIONS = ['1', '2', '3', '4', '5', '6'].map((h) => ({ value: h, label: `${h} h` }));

interface ReservationFormProps {
    chargers: Charger[];
    selectedChargerId: string | null;
    onChargerChange: (chargerId: string | null) => void;
    onCreated: () => Promise<void>;
    prefill: ReservationPrefill | null;
}

export function ReservationForm({
                                    chargers,
                                    selectedChargerId,
                                    onChargerChange,
                                    onCreated,
                                    prefill,
                                }: ReservationFormProps) {
    const [start, setStart] = useState<string | Date | null>(
        prefill ? new Date(prefill.start) : null,
    );
    const [duration, setDuration] = useState(prefill ? String(prefill.durationHours) : '2');
    const [submitting, setSubmitting] = useState(false);

    const canSubmit = selectedChargerId !== null && start !== null;

    async function handleSubmit() {
        if (!canSubmit) {
            return;
        }
        setSubmitting(true);
        try {
            const created = await api.createReservation({
                chargerId: Number(selectedChargerId),
                start: dayjs(start).toISOString(),
                durationHours: Number(duration),
            });
            notifications.show({
                color: 'green',
                title: 'Zarezerwowano',
                message: `${created.chargerName}: ${formatDateTime(created.start)} – ${formatDateTime(created.end)}`,
            });
            setStart(null);
            await onCreated();
        } catch (e) {
            notifications.show({
                color: 'red',
                title: 'Nie udało się zarezerwować',
                message: (e as Error).message,
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Card withBorder padding="lg" radius="md">
            <Title order={4} mb="md">Nowa rezerwacja</Title>
            {prefill && start !== null && (
                <Alert color="green" variant="light" mb="md">
                    Wpisaliśmy najlepszy termin ładowania: {formatDateTime(prefill.start)}, {prefill.durationHours} h.
                    Wybierz ładowarkę i kliknij Zarezerwuj.
                </Alert>
            )}
            <SimpleGrid cols={{ base: 1, sm: 3 }}>
                <Select
                    label="Ładowarka"
                    placeholder="Wybierz ładowarkę"
                    data={chargers.map((c) => ({ value: String(c.id), label: `${c.name} (${c.location})` }))}
                    value={selectedChargerId}
                    onChange={onChargerChange}
                />
                <DateTimePicker
                    label="Początek"
                    placeholder="Wybierz datę i godzinę"
                    value={start}
                    onChange={setStart}
                    minDate={new Date()}
                    valueFormat="DD.MM.YYYY HH:mm"
                    clearable
                />
                <Select
                    label="Czas trwania"
                    data={DURATION_OPTIONS}
                    value={duration}
                    onChange={(value) => setDuration(value ?? '2')}
                    allowDeselect={false}
                />
            </SimpleGrid>
            <Button mt="md" onClick={handleSubmit} loading={submitting} disabled={!canSubmit}>
                Zarezerwuj
            </Button>
        </Card>
    );
}