package com.mateusz.backend.charger;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chargers")
public class ChargerController {

    private final ChargerRepository repository;

    public ChargerController(ChargerRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Charger> getChargers() {
        return repository.findAll();
    }
}