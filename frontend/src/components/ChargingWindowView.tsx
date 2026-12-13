import { useState } from 'react';
import { Alert, Button, Card, Group, SegmentedControl, Stack, Text, Title } from '@mantine/core';
import { api } from '../api/client';
import type { ChargingWindow } from '../api/types';
import { formatDateTime } from '../utils/format';

const HOUR_OPTIONS = ['1', '2', '3', '4', '5', '6'].map((h) => ({ value: h, label: `${h} h` }));

export function ChargingWindowView() {
    const [hours, setHours] = useState('3');
    const [result, setResult] = useState<ChargingWindow | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSearch() {
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            setResult(await api.getChargingWindow(Number(hours)));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Stack gap="lg">
            <Card withBorder padding="lg" radius="md">
                <Title order={4} mb="xs">Ile godzin potrzebujesz na ładowanie?</Title>
                <Text size="sm" c="dimmed" mb="md">
                    Szukamy terminu z największym udziałem czystych źródeł w prognozie na najbliższe 48 godzin.
                </Text>
                <SegmentedControl value={hours} onChange={setHours} data={HOUR_OPTIONS} />
                <Group mt="md">
                    <Button onClick={handleSearch} loading={loading}>
                        Znajdź najlepszy termin
                    </Button>
                </Group>
            </Card>

            {error && (
                <Alert color="red" title="Nie udało się wyznaczyć okna">
                    {error}
                </Alert>
            )}

            {result && (
                <Card withBorder padding="lg" radius="md">
                    <Text size="sm" c="dimmed">Najlepszy termin ładowania ({hours} h)</Text>
                    <Text fz={24} fw={700} mt={4}>
                        {formatDateTime(result.start)} – {formatDateTime(result.end)}
                    </Text>
                    <Group mt="md" gap="xs" align="baseline">
                        <Text fz={32} fw={700} c="green">{result.cleanShare.toFixed(1)}%</Text>
                        <Text c="dimmed">średni udział czystych źródeł w tym oknie</Text>
                    </Group>
                </Card>
            )}
        </Stack>
    );
}