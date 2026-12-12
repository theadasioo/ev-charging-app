package com.mateusz.backend.energy;

import com.mateusz.backend.energy.client.CarbonIntensityClient;
import com.mateusz.backend.energy.client.FuelShare;
import com.mateusz.backend.energy.client.GenerationInterval;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

class EnergyMixServiceTest {

    private final EnergyMixService service = new EnergyMixService(mock(CarbonIntensityClient.class));
    private final LocalDate firstDay = LocalDate.of(2026, 12, 14);

    @Test
    void calculatesDailyAveragesAndCleanShare() {
        // wiatr: (40 + 60) / 2 = 50, gaz: (60 + 40) / 2 = 50
        List<GenerationInterval> data = ChargingWindowServiceTest.intervals("2026-12-14T10:00Z", 40, 60);

        List<DailyMix> result = service.calculateDailyMix(data, firstDay);

        DailyMix day = result.get(0);
        assertEquals(firstDay, day.date());
        assertEquals(50.0, day.averageShares().get("wind"));
        assertEquals(50.0, day.averageShares().get("gas"));
        assertEquals(50.0, day.cleanShare());
        assertEquals(2, day.intervalCount());
    }

    @Test
    void sumsAllFiveCleanSources() {
        // 10 + 20 + 5 + 15 + 0 = 50
        GenerationInterval interval = new GenerationInterval("2026-12-14T12:00Z", "2026-12-14T12:30Z", List.of(
                new FuelShare("biomass", 10),
                new FuelShare("nuclear", 20),
                new FuelShare("hydro", 5),
                new FuelShare("wind", 15),
                new FuelShare("solar", 0),
                new FuelShare("gas", 40),
                new FuelShare("imports", 10)));

        List<DailyMix> result = service.calculateDailyMix(List.of(interval), firstDay);

        assertEquals(50.0, result.get(0).cleanShare());
    }

    @Test
    void returnsThreeDaysEvenWhenDataIsMissing() {
        List<GenerationInterval> data = ChargingWindowServiceTest.intervals("2026-12-14T10:00Z", 40);

        List<DailyMix> result = service.calculateDailyMix(data, firstDay);

        assertEquals(3, result.size());
        assertEquals(0, result.get(1).intervalCount());
        assertEquals(0, result.get(2).intervalCount());
        assertTrue(result.get(1).averageShares().isEmpty());
    }

    @Test
    void ignoresIntervalsFromPreviousDay() {
        List<GenerationInterval> data = ChargingWindowServiceTest.intervals("2026-12-13T23:30Z", 0, 100);

        List<DailyMix> result = service.calculateDailyMix(data, firstDay);

        assertEquals(1, result.get(0).intervalCount());
        assertEquals(100.0, result.get(0).cleanShare());
    }
}