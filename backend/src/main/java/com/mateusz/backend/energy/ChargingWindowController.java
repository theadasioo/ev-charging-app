package com.mateusz.backend.energy;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/charging-window")
public class ChargingWindowController {

    private final ChargingWindowService service;

    public ChargingWindowController(ChargingWindowService service) {
        this.service = service;
    }

    @GetMapping
    public ChargingWindow getBestWindow(@RequestParam int hours) {
        return service.findBestWindow(hours);
    }
}