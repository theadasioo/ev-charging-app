package com.mateusz.backend.reservation;

import com.mateusz.backend.charger.Charger;
import com.mateusz.backend.charger.ChargerRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservations;

    @Mock
    private ChargerRepository chargers;

    @InjectMocks
    private ReservationService service;

    private final Charger charger = new Charger("CHG-01 DC 50 kW", "London, King's Cross");
    private final Instant tomorrow = Instant.now().plus(1, ChronoUnit.DAYS).truncatedTo(ChronoUnit.HOURS);

    @Test
    void createsReservationWithEndCalculatedFromDuration() {
        when(chargers.findByIdForUpdate(1L)).thenReturn(Optional.of(charger));
        when(reservations.existsOverlapping(any(), any(), any())).thenReturn(false);
        when(reservations.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        ReservationResponse result = service.create(new CreateReservationRequest(1L, tomorrow, 2));

        assertEquals(tomorrow, result.start());
        assertEquals(tomorrow.plus(2, ChronoUnit.HOURS), result.end());
        assertEquals("CHG-01 DC 50 kW", result.chargerName());
    }

    @Test
    void rejectsReservationInThePast() {
        Instant past = Instant.now().minus(1, ChronoUnit.HOURS);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.create(new CreateReservationRequest(1L, past, 2)));

        assertEquals(400, ex.getStatusCode().value());
        verify(reservations, never()).save(any());
    }

    @Test
    void rejectsOverlappingReservation() {
        when(chargers.findByIdForUpdate(1L)).thenReturn(Optional.of(charger));
        when(reservations.existsOverlapping(any(), any(), any())).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.create(new CreateReservationRequest(1L, tomorrow, 2)));

        assertEquals(409, ex.getStatusCode().value());
        verify(reservations, never()).save(any());
    }

    @Test
    void rejectsUnknownCharger() {
        when(chargers.findByIdForUpdate(99L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.create(new CreateReservationRequest(99L, tomorrow, 2)));

        assertEquals(404, ex.getStatusCode().value());
    }

    @Test
    void rejectsCancellingNonExistingReservation() {
        when(reservations.existsById(5L)).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.cancel(5L));

        assertEquals(404, ex.getStatusCode().value());
        verify(reservations, never()).deleteById(any());
    }
}