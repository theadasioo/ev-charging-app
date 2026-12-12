package com.mateusz.backend.charger;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ChargerDataInitializer implements CommandLineRunner {

    private final ChargerRepository repository;

    public ChargerDataInitializer(ChargerRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }
        repository.saveAll(List.of(
                new Charger("CHG-01 DC 50 kW", "London, King's Cross"),
                new Charger("CHG-02 AC 22 kW", "Manchester, Piccadilly"),
                new Charger("CHG-03 DC 150 kW", "Edinburgh, Waverley")
        ));
    }
}