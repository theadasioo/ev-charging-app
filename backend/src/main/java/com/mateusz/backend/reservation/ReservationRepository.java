package com.mateusz.backend.reservation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    boolean existsByChargerIdAndStartTimeLessThanAndEndTimeGreaterThan(
            Long chargerId, Instant end, Instant start);

    default boolean existsOverlapping(Long chargerId, Instant start, Instant end) {
        return existsByChargerIdAndStartTimeLessThanAndEndTimeGreaterThan(chargerId, end, start);
    }

    @Query("select r from Reservation r join fetch r.charger order by r.startTime")
    List<Reservation> findAllWithCharger();

    @Query("""
            select r from Reservation r join fetch r.charger
            where r.charger.id = :chargerId
            order by r.startTime
            """)
    List<Reservation> findAllByChargerWithCharger(@Param("chargerId") Long chargerId);
}