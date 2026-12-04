package com.demo.translatorrestfullwebservice.client;

import jakarta.enterprise.context.ApplicationScoped;

import jakarta.json.Json;
import jakarta.json.JsonArray;
import jakarta.json.JsonObject;
import jakarta.json.JsonReader;

import java.io.StringReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.logging.Logger;

@ApplicationScoped
public class GeminiClient {

    private static final Logger LOGGER =
            Logger.getLogger(GeminiClient.class.getName());
    private static final String MODEL =
            System.getenv().getOrDefault(
                    "GEMINI_MODEL", "gemini-3.5-flash");


    private static final String API_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/"
                    + MODEL + ":generateContent";

    private final HttpClient httpClient =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(20))
                    .build();
    public String generateTranslation(String prompt) {
        LOGGER.info("GeminiClient.generateTranslation() reached");


        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            LOGGER.severe("GEMINI_API_KEY is missing from WildFly environment");
            throw new IllegalStateException(
                    "GEMINI_API_KEY environment variable is missing");
        }
        LOGGER.info("Gemini API key is available.");
        LOGGER.info("Using Gemini model: " + MODEL);


        // 1. Construct Gemini request JSON
        JsonObject requestBody = Json.createObjectBuilder()
                .add("contents", Json.createArrayBuilder()
                        .add(Json.createObjectBuilder()
                                .add("parts", Json.createArrayBuilder()
                                        .add(Json.createObjectBuilder()
                                                .add("text", prompt)))))
                .build();

        // 2. Construct HTTP request
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(API_URL))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(
                        requestBody.toString()))
                .build();

        try {
            LOGGER.info("Sending translation request to Gemini...");
            // 3. Send request to Gemini
            HttpResponse<String> response =
                    httpClient.send(
                            request,
                            HttpResponse.BodyHandlers.ofString());
            LOGGER.info("Gemini HTTP status: " + response.statusCode());
            // 4. Check HTTP status
            if (response.statusCode() < 200
                    || response.statusCode() >= 300) {

                throw new RuntimeException(
                        "Gemini API error. HTTP status: "
                                + response.statusCode());
            }

            // 5. Parse Gemini JSON response
            try (JsonReader reader =
                         Json.createReader(
                                 new StringReader(response.body()))) {

                JsonObject json = reader.readObject();

                JsonArray candidates = json.getJsonArray("candidates");

                if (candidates == null || candidates.isEmpty()) {
                    throw new RuntimeException(
                            "Gemini returned no translation");
                }

                JsonArray parts = candidates
                        .getJsonObject(0)
                        .getJsonObject("content")
                        .getJsonArray("parts");

                StringBuilder result = new StringBuilder();

                for (int i = 0; i < parts.size(); i++) {
                    JsonObject part = parts.getJsonObject(i);

                    if (part.containsKey("text")) {
                        result.append(part.getString("text"));
                    }
                }

                if (result.isEmpty()) {
                    throw new RuntimeException(
                            "Gemini returned an empty response");
                }

                return result.toString().trim();
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException(
                    "Gemini request was interrupted", e);

        } catch (java.io.IOException e) {
            throw new RuntimeException(
                    "Could not communicate with Gemini", e);
        }
    }
}