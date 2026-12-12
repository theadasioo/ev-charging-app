package com.mateusz.backend.energy.client;

import java.util.List;

public record GenerationInterval(String from, String to, List<FuelShare> generationmix) {
}