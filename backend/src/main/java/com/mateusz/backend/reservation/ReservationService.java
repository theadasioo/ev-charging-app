package com.mateusz.backend.reservation;

import com.mateusz.backend.charger.Charger;
import com.mateusz.backend.charger.ChargerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservations;
    private final ChargerRepository chargers;

    public ReservationService(ReservationRepository reservations, ChargerRepository chargers) {
        this.reservations = reservations;
        this.chargers = chargers;
    }

    @Transactional
    public ReservationResponse create(CreateReservationRequest request) {
        Instant start = request.start().truncatedTo(ChronoUnit.MINUTES);
        Instant now = Instant.now().truncatedTo(ChronoUnit.MINUTES);
        if (start.isBefore(now)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Rezerwacja nie może zaczynać się w przeszłości");
        }
        Instant end = start.plus(request.durationHours(), ChronoUnit.HOURS);

        Charger charger = chargers.findByIdForUpdate(request.chargerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Nie znaleziono ładowarki o id " + request.chargerId()));

        if (reservations.existsOverlapping(charger.getId(), start, end)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ładowarka " + charger.getName() + " jest już zarezerwowana w wybranym terminie");
        }

        Reservation saved = reservations.save(new Reservation(charger, start, end));
        return ReservationResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> findAll(Long chargerId) {
        List<Reservation> result = (chargerId == null)
                ? reservations.findAllWithCharger()
                : reservations.findAllByChargerWithCharger(chargerId);
        return result.stream().map(ReservationResponse::from).toList();
    }

    @Transactional
    public void cancel(Long id) {
        if (!reservations.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Nie znaleziono rezerwacji o id " + id);
        }
        reservations.deleteById(id);
    }
}