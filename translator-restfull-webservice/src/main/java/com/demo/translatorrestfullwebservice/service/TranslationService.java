package com.demo.translatorrestfullwebservice.service;

import com.demo.translatorrestfullwebservice.client.GeminiClient;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

@ApplicationScoped
public class TranslationService {

    @Inject
    private GeminiClient geminiClient;

    public String translate(
            String text,
            String sourceLanguage,
            String targetLanguage) {

        String prompt = """
                You are a professional translator.

                Translate the following text from %s to %s.

                Rules:
                - Preserve the original meaning.
                - Do not add explanations.
                - Return only the translation.
                - For Moroccan Darija, use natural Moroccan
                  expressions and Arabic script.

                Text:
                %s
                """.formatted(
                sourceLanguage,
                targetLanguage,
                text
        );

        return geminiClient.generateTranslation(prompt);
    }
}