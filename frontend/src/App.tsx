import { useState } from 'react';
import { Container, Group, Tabs, Text, Title } from '@mantine/core';
import { EnergyMixView } from './components/EnergyMixView';
import { ChargingWindowView } from './components/ChargingWindowView';
import { ReservationsView } from './components/ReservationsView';
import { ColorSchemeToggle } from './components/ColorSchemeToggle';
import type { ReservationPrefill } from './api/types';


export default function App() {
    const [activeTab, setActiveTab] = useState<string | null>('mix');
    const [prefill, setPrefill] = useState<ReservationPrefill | null>(null);

    function handleTabChange(tab: string | null) {
        setActiveTab(tab);
        setPrefill(null);
    }

    function handleReserve(newPrefill: ReservationPrefill) {
        setPrefill(newPrefill);
        setActiveTab('reservations');
    }

    return (
        <Container size="lg" py="xl">
            <Group justify="space-between" align="flex-start" mb="lg" wrap="nowrap">
                <div>
                    <Title order={1}>EV Charging Planner</Title>
                    <Text c="dimmed">
                        Prognoza źródeł prądu w Wielkiej Brytanii, najlepszy czas na ładowanie i rezerwacje ładowarek
                    </Text>
                </div>
                <ColorSchemeToggle />
            </Group>

            <Tabs value={activeTab} onChange={handleTabChange} keepMounted={false}>
                <Tabs.List>
                    <Tabs.Tab value="mix">Miks źródeł</Tabs.Tab>
                    <Tabs.Tab value="window">Najlepsze okno ładowania</Tabs.Tab>
                    <Tabs.Tab value="reservations">Rezerwacje</Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="mix" pt="md">
                    <EnergyMixView />
                </Tabs.Panel>
                <Tabs.Panel value="window" pt="md">
                    <ChargingWindowView onReserve={handleReserve} />
                </Tabs.Panel>
                <Tabs.Panel value="reservations" pt="md">
                    <ReservationsView prefill={prefill} />
                </Tabs.Panel>
            </Tabs>
        </Container>
    );
}