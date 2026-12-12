package com.mateusz.backend.reservation;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record CreateReservationRequest(
        @NotNull(message = "Wybierz ładowarkę")
        Long chargerId,

        @NotNull(message = "Podaj początek rezerwacji")
        Instant start,

        @NotNull(message = "Podaj czas trwania rezerwacji")
        @Min(value = 1, message = "Rezerwacja musi trwać od 1 do 6 pełnych godzin")
        @Max(value = 6, message = "Rezerwacja musi trwać od 1 do 6 pełnych godzin")
        Integer durationHours
) {
}