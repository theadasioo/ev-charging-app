package com.mateusz.backend.energy;

import com.mateusz.backend.energy.client.CarbonIntensityClient;
import com.mateusz.backend.energy.client.FuelShare;
import com.mateusz.backend.energy.client.GenerationInterval;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ChargingWindowService {

    private static final int MIN_HOURS = 1;
    private static final int MAX_HOURS = 6;
    private static final int SEARCH_HOURS = 48;

    private final CarbonIntensityClient client;

    public ChargingWindowService(CarbonIntensityClient client) {
        this.client = client;
    }

    public ChargingWindow findBestWindow(int hours) {
        if (hours < MIN_HOURS || hours > MAX_HOURS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Czas ładowania musi być od 1 do 6 pełnych godzin");
        }

        ZonedDateTime start = nextHalfHour(ZonedDateTime.now(ZoneOffset.UTC));
        ZonedDateTime end = start.plusHours(SEARCH_HOURS);
        OffsetDateTime startLimit = start.toOffsetDateTime();

        List<GenerationInterval> futureIntervals = client.getGeneration(start, end).stream()
                .filter(interval -> !OffsetDateTime.parse(interval.from()).isBefore(startLimit))
                .toList();

        return findBestWindow(futureIntervals, hours);
    }

    ChargingWindow findBestWindow(List<GenerationInterval> intervals, int hours) {
        int windowSize = hours * 2;
        int bestStartIndex = -1;
        double bestAverage = -1.0;

        for (int i = 0; i + windowSize <= intervals.size(); i++) {
            List<GenerationInterval> window = intervals.subList(i, i + windowSize);
            if (!isContinuous(window)) {
                continue;
            }

            double sum = 0.0;
            for (GenerationInterval interval : window) {
                sum += cleanShare(interval);
            }
            double average = sum / windowSize;

            if (average > bestAverage) {
                bestAverage = average;
                bestStartIndex = i;
            }
        }

        if (bestStartIndex == -1) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Za mało danych prognozy, aby wyznaczyć okno ładowania");
        }

        OffsetDateTime windowStart = OffsetDateTime.parse(intervals.get(bestStartIndex).from());
        OffsetDateTime windowEnd = OffsetDateTime.parse(intervals.get(bestStartIndex + windowSize - 1).to());
        return new ChargingWindow(windowStart, windowEnd, Math.round(bestAverage * 100.0) / 100.0);
    }

    static double cleanShare(GenerationInterval interval) {
        double sum = 0.0;
        for (FuelShare share : interval.generationmix()) {
            if (EnergyMixService.CLEAN_FUELS.contains(share.fuel())) {
                sum += share.perc();
            }
        }
        return sum;
    }

    private static boolean isContinuous(List<GenerationInterval> window) {
        for (int k = 1; k < window.size(); k++) {
            OffsetDateTime previousEnd = OffsetDateTime.parse(window.get(k - 1).to());
            OffsetDateTime currentStart = OffsetDateTime.parse(window.get(k).from());
            if (!previousEnd.isEqual(currentStart)) {
                return false;
            }
        }
        return true;
    }

    private static ZonedDateTime nextHalfHour(ZonedDateTime now) {
        ZonedDateTime truncated = now.truncatedTo(ChronoUnit.HOURS)
                .plusMinutes(now.getMinute() >= 30 ? 30 : 0);
        return truncated.isBefore(now) ? truncated.plusMinutes(30) : truncated;
    }
}