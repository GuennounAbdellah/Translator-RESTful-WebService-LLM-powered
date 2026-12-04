package com.demo.translatorrestfullwebservice.resource;

import com.demo.translatorrestfullwebservice.dto.TranslationRequest;
import com.demo.translatorrestfullwebservice.dto.TranslationResponse;
import com.demo.translatorrestfullwebservice.service.TranslationService;

import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.logging.Level;
import java.util.logging.Logger;

@Path("/translator")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    private static final Logger LOGGER =
            Logger.getLogger(TranslatorResource.class.getName());

    @Inject
    private TranslationService translationService;


    @POST
    @Path("/translate")
    @RolesAllowed("USER")
    public Response translate(TranslationRequest request) {

        LOGGER.info("========== TRANSLATION ENDPOINT REACHED ==========");
        if (request == null
                || request.getText() == null
                || request.getText().isBlank()) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("Text cannot be empty")
                    .type(MediaType.TEXT_PLAIN)
                    .build();
        }

        String source = request.getSourceLanguage() == null
                || request.getSourceLanguage().isBlank()
                ? "English" : request.getSourceLanguage();

        String target = request.getTargetLanguage() == null
                || request.getTargetLanguage().isBlank()
                ? "Moroccan Darija" : request.getTargetLanguage();

        try {
            String translatedText =
                    translationService.translate(
                            request.getText(),
                            source,
                            target
                    );
            TranslationResponse result =
                    new TranslationResponse(
                            request.getText(),
                            translatedText,
                            source,
                            target
                    );
            return Response.ok(result).build();
        } catch (Exception e) {
            LOGGER.log(
                    Level.SEVERE,
                    "Translation failed. Actual exception:",
                    e
            );
            return Response.status(
                            Response.Status.BAD_GATEWAY)
                    .entity("Translation service is temporarily unavailable")
                    .type(MediaType.TEXT_PLAIN)
                    .build();
        }
    }

    @GET
    @Path("/health")
    @Produces(MediaType.TEXT_PLAIN)
    public String healthCheck() {
        return "Translator API is running!";
    }
}