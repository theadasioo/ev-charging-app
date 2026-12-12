package com.mateusz.backend.energy.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.net.URI;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
public class CarbonIntensityClient {

    private static final String BASE_URL = "https://api.carbonintensity.org.uk";
    private static final DateTimeFormatter API_FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm'Z'");

    private final RestClient restClient = RestClient.create();

    public List<GenerationInterval> getGeneration(ZonedDateTime from, ZonedDateTime to) {
        String fromText = from.withZoneSameInstant(ZoneOffset.UTC).format(API_FORMAT);
        String toText = to.withZoneSameInstant(ZoneOffset.UTC).format(API_FORMAT);
        URI uri = URI.create(BASE_URL + "/generation/" + fromText + "/" + toText);

        GenerationResponse response = restClient.get()
                .uri(uri)
                .retrieve()
                .body(GenerationResponse.class);

        if (response == null || response.data() == null) {
            return List.of();
        }
        return response.data();
    }
}