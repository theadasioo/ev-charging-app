package com.mateusz.backend.energy;

import com.mateusz.backend.energy.client.CarbonIntensityClient;
import com.mateusz.backend.energy.client.FuelShare;
import com.mateusz.backend.energy.client.GenerationInterval;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChargingWindowServiceTest {

    private final CarbonIntensityClient client = mock(CarbonIntensityClient.class);
    private final ChargingWindowService service = new ChargingWindowService(client);

    @Test
    void findsWindowWithHighestAverageCleanShare() {
        // czyste udziały: 40, 60, 80, 50 -> okna 1h: 50, 70, 65 -> wygrywa start 10:30
        List<GenerationInterval> data = intervals("2026-12-14T10:00Z", 40, 60, 80, 50);

        ChargingWindow result = service.findBestWindow(data, 1);

        assertEquals(OffsetDateTime.parse("2026-12-14T10:30Z"), result.start());
        assertEquals(OffsetDateTime.parse("2026-12-14T11:30Z"), result.end());
        assertEquals(70.0, result.cleanShare());
    }

    @Test
    void windowCanStartOneDayAndEndTheNext() {
        // najlepsze przedziały: 23:30-00:00 i 00:00-00:30
        List<GenerationInterval> data = intervals("2026-12-14T22:00Z", 10, 10, 10, 90, 90, 10);

        ChargingWindow result = service.findBestWindow(data, 1);

        assertEquals(OffsetDateTime.parse("2026-12-14T23:30Z"), result.start());
        assertEquals(OffsetDateTime.parse("2026-12-15T00:30Z"), result.end());
        assertEquals(90.0, result.cleanShare());
    }

    @Test
    void skipsWindowsWithMissingIntervals() {
        // brak danych 10:30-11:30, więc okno 10:00 + 11:30 (średnia 90) jest niedozwolone
        List<GenerationInterval> data = new ArrayList<>(intervals("2026-12-14T10:00Z", 90));
        data.addAll(intervals("2026-12-14T11:30Z", 90, 50));

        ChargingWindow result = service.findBestWindow(data, 1);

        assertEquals(OffsetDateTime.parse("2026-12-14T11:30Z"), result.start());
        assertEquals(70.0, result.cleanShare());
    }

    @Test
    void throwsWhenNotEnoughData() {
        // 2 godziny = 4 przedziały, a dostępne są tylko 3
        List<GenerationInterval> data = intervals("2026-12-14T10:00Z", 50, 50, 50);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.findBestWindow(data, 2));
        assertEquals(503, ex.getStatusCode().value());
    }

    @Test
    void rejectsHoursOutsideRange() {
        ResponseStatusException tooShort = assertThrows(ResponseStatusException.class,
                () -> service.findBestWindow(0));
        ResponseStatusException tooLong = assertThrows(ResponseStatusException.class,
                () -> service.findBestWindow(7));

        assertEquals(400, tooShort.getStatusCode().value());
        assertEquals(400, tooLong.getStatusCode().value());
        verifyNoInteractions(client);
    }

    // kolejne półgodzinne przedziały - czysty udział = wind, reszta = gas
    static List<GenerationInterval> intervals(String start, double... cleanShares) {
        List<GenerationInterval> result = new ArrayList<>();
        OffsetDateTime from = OffsetDateTime.parse(start);
        for (double clean : cleanShares) {
            OffsetDateTime to = from.plusMinutes(30);
            result.add(new GenerationInterval(from.toString(), to.toString(), List.of(
                    new FuelShare("wind", clean),
                    new FuelShare("gas", 100 - clean))));
            from = to;
        }
        return result;
    }
}