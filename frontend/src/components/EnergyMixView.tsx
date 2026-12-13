import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Group, Loader, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { BarChart } from '@mantine/charts';
import { api } from '../api/client';
import type { DailyMix } from '../api/types';
import { FUELS } from '../utils/fuels';
import { dayLabel, formatDate } from '../utils/format';

const FULL_DAY_INTERVALS = 48;

export function EnergyMixView() {
    const [days, setDays] = useState<DailyMix[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api.getEnergyMix()
            .then(setDays)
            .catch((e: Error) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <Group justify="center" py="xl">
                <Loader />
                <Text c="dimmed">
                    Ładowanie danych... Pierwsze zapytanie może potrwać do minuty, jeśli serwer był uśpiony.
                </Text>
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

    const cleanestDate = days
        .filter((day) => day.intervalCount > 0)
        .reduce<DailyMix | null>(
            (best, day) => (best === null || day.cleanShare > best.cleanShare ? day : best),
            null,
        )?.date;

    const chartData = days.map((day, index) => ({
        day: dayLabel(index),
        ...day.averageShares,
    }));

    return (
        <Stack gap="lg">
            <SimpleGrid cols={{ base: 1, sm: 3 }}>
                {days.map((day, index) => (
                    <Card key={day.date} withBorder padding="lg" radius="md">
                        <Group justify="space-between" mb={4}>
                            <Text fw={600}>{dayLabel(index)}</Text>
                            {day.date === cleanestDate && <Badge color="green">Najczystszy dzień</Badge>}
                        </Group>
                        <Text size="sm" c="dimmed">{formatDate(day.date)}</Text>

                        {day.intervalCount === 0 ? (
                            <Text mt="md" c="dimmed">Brak danych prognozy dla tego dnia</Text>
                        ) : (
                            <>
                                <Text mt="md" fz={32} fw={700}>{day.cleanShare.toFixed(1)}%</Text>
                                <Text size="sm" c="dimmed">udział czystych źródeł</Text>
                                <Progress value={day.cleanShare} color="green" mt="sm" />
                                {day.intervalCount < FULL_DAY_INTERVALS && (
                                    <Text size="xs" c="orange" mt="xs">
                                        Niepełne dane: {day.intervalCount}/{FULL_DAY_INTERVALS} przedziałów
                                    </Text>
                                )}
                            </>
                        )}
                    </Card>
                ))}
            </SimpleGrid>

            <Card withBorder padding="lg" radius="md">
                <Title order={4} mb="md">Średni udział źródeł w poszczególnych dniach</Title>
                <BarChart
                    h={320}
                    data={chartData}
                    dataKey="day"
                    type="stacked"
                    unit="%"
                    withLegend
                    series={FUELS.map((fuel) => ({ name: fuel.key, label: fuel.label, color: fuel.color }))}
                />
            </Card>
        </Stack>
    );
}