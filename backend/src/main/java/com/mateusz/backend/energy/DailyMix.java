package com.mateusz.backend.energy;

import java.time.LocalDate;
import java.util.Map;

public record DailyMix(
        LocalDate date,
        Map<String, Double> averageShares,
        double cleanShare,
        int intervalCount
) {
}