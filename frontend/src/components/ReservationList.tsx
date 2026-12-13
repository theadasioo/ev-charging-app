import { Badge, Button, Card, Table, Text, Title } from '@mantine/core';
import type { Reservation } from '../api/types';
import { formatDateTime } from '../utils/format';

interface ReservationListProps {
    reservations: Reservation[];
    onCancel: (id: number) => void;
}

export function ReservationList({ reservations, onCancel }: ReservationListProps) {
    const now = Date.now();

    return (
        <Card withBorder padding="lg" radius="md">
            <Title order={4} mb="md">Moje rezerwacje</Title>
            {reservations.length === 0 ? (
                <Text c="dimmed">Nie masz jeszcze żadnych rezerwacji.</Text>
            ) : (
                <Table.ScrollContainer minWidth={600}>
                    <Table striped highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Ładowarka</Table.Th>
                                <Table.Th>Lokalizacja</Table.Th>
                                <Table.Th>Początek</Table.Th>
                                <Table.Th>Koniec</Table.Th>
                                <Table.Th />
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {reservations.map((r) => {
                                const finished = new Date(r.end).getTime() < now;
                                return (
                                    <Table.Tr key={r.id}>
                                        <Table.Td>{r.chargerName}</Table.Td>
                                        <Table.Td>{r.chargerLocation}</Table.Td>
                                        <Table.Td>{formatDateTime(r.start)}</Table.Td>
                                        <Table.Td>{formatDateTime(r.end)}</Table.Td>
                                        <Table.Td>
                                            {finished ? (
                                                <Badge color="gray">Zakończona</Badge>
                                            ) : (
                                                <Button size="xs" color="red" variant="light" onClick={() => onCancel(r.id)}>
                                                    Anuluj
                                                </Button>
                                            )}
                                        </Table.Td>
                                    </Table.Tr>
                                );
                            })}
                        </Table.Tbody>
                    </Table>
                </Table.ScrollContainer>
            )}
        </Card>
    );
}