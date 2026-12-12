package com.mateusz.backend.energy;

import com.mateusz.backend.energy.client.CarbonIntensityClient;
import com.mateusz.backend.energy.client.FuelShare;
import com.mateusz.backend.energy.client.GenerationInterval;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;

@Service
public class EnergyMixService {

    public static final ZoneId UK_ZONE = ZoneId.of("Europe/London");
    public static final Set<String> CLEAN_FUELS =
            Set.of("biomass", "nuclear", "hydro", "wind", "solar");
    private static final int DAYS = 3;

    private final CarbonIntensityClient client;

    public EnergyMixService(CarbonIntensityClient client) {
        this.client = client;
    }

    public List<DailyMix> getThreeDayMix() {
        LocalDate today = LocalDate.now(UK_ZONE);
        ZonedDateTime start = today.atStartOfDay(UK_ZONE);
        ZonedDateTime end = today.plusDays(DAYS).atStartOfDay(UK_ZONE);

        List<GenerationInterval> intervals = client.getGeneration(start, end);
        return calculateDailyMix(intervals, today);
    }

    List<DailyMix> calculateDailyMix(List<GenerationInterval> intervals, LocalDate firstDay) {
        Map<LocalDate, List<GenerationInterval>> intervalsByDay = new HashMap<>();
        for (GenerationInterval interval : intervals) {
            LocalDate day = OffsetDateTime.parse(interval.from())
                    .atZoneSameInstant(UK_ZONE)
                    .toLocalDate();
            intervalsByDay.computeIfAbsent(day, d -> new ArrayList<>()).add(interval);
        }

        List<DailyMix> result = new ArrayList<>();
        for (int i = 0; i < DAYS; i++) {
            LocalDate day = firstDay.plusDays(i);
            List<GenerationInterval> dayIntervals = intervalsByDay.getOrDefault(day, List.of());
            result.add(averageForDay(day, dayIntervals));
        }
        return result;
    }

    private DailyMix averageForDay(LocalDate day, List<GenerationInterval> intervals) {
        Map<String, Double> sums = new TreeMap<>();
        for (GenerationInterval interval : intervals) {
            for (FuelShare share : interval.generationmix()) {
                sums.merge(share.fuel(), share.perc(), Double::sum);
            }
        }

        int count = intervals.size();
        Map<String, Double> averages = new TreeMap<>();
        double clean = 0.0;
        for (Map.Entry<String, Double> entry : sums.entrySet()) {
            double average = entry.getValue() / count;
            averages.put(entry.getKey(), round(average));
            if (CLEAN_FUELS.contains(entry.getKey())) {
                clean += average;
            }
        }
        return new DailyMix(day, averages, round(clean), count);
    }

    private static double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}