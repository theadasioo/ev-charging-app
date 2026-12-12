package com.mateusz.backend.reservation;

import java.time.Instant;

public record ReservationResponse(
        Long id,
        Long chargerId,
        String chargerName,
        String chargerLocation,
        Instant start,
        Instant end
) {
    static ReservationResponse from(Reservation reservation) {
        return new ReservationResponse(
                reservation.getId(),
                reservation.getCharger().getId(),
                reservation.getCharger().getName(),
                reservation.getCharger().getLocation(),
                reservation.getStartTime(),
                reservation.getEndTime()
        );
    }
}