package com.mateusz.backend.energy;

import java.time.OffsetDateTime;

public record ChargingWindow(OffsetDateTime start, OffsetDateTime end, double cleanShare) {
}