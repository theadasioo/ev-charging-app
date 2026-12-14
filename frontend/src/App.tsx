import { Container, Group, Tabs, Text, Title } from '@mantine/core';
import { EnergyMixView } from './components/EnergyMixView';
import { ChargingWindowView } from './components/ChargingWindowView';
import { ReservationsView } from './components/ReservationsView';
import { ColorSchemeToggle } from './components/ColorSchemeToggle';

export default function App() {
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

        <Tabs defaultValue="mix" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="mix">Miks źródeł</Tabs.Tab>
            <Tabs.Tab value="window">Najlepsze okno ładowania</Tabs.Tab>
            <Tabs.Tab value="reservations">Rezerwacje</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="mix" pt="md">
            <EnergyMixView />
          </Tabs.Panel>
          <Tabs.Panel value="window" pt="md">
              <ChargingWindowView />
          </Tabs.Panel>
          <Tabs.Panel value="reservations" pt="md">
              <ReservationsView />
          </Tabs.Panel>
        </Tabs>
      </Container>
  );
}