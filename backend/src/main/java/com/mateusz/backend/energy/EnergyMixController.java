package com.mateusz.backend.energy;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/energy-mix")
public class EnergyMixController {

    private final EnergyMixService service;

    public EnergyMixController(EnergyMixService service) {
        this.service = service;
    }

    @GetMapping
    public List<DailyMix> getEnergyMix() {
        return service.getThreeDayMix();
    }
}