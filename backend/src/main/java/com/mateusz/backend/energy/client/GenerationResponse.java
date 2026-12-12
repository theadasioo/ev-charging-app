package com.mateusz.backend.energy.client;

import java.util.List;

public record GenerationResponse(List<GenerationInterval> data) {
}