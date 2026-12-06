# Translator RESTful Web Service — LLM Powered
 
> **English ↔ Moroccan Darija** translation powered by Google Gemini, delivered through a clean Jakarta EE REST API with multi-platform clients.
 
[![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)](https://openjdk.org/)
[![Jakarta EE](https://img.shields.io/badge/Jakarta%20EE-11-blue)](https://jakarta.ee/)
[![Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?logo=google)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
 
---
 
## Table of Contents
 
- [Overview](#-overview)
- [Project Structure](#️-project-structure)
- [Quick Start](#-quick-start)
- [API Reference](#-api-reference)
- [Clients](#-clients)
- [Tech Stack](#️-tech-stack)
- [Contributing](#-contributing)
- [License](#-license)
 
---
 
## Overview
 
A **RESTful translation service** specialized in **English ↔ Moroccan Darija**, using natural Darija expressions and Arabic script.
 
The backend is built with **Jakarta EE 11** (JAX-RS + CDI) and integrates **Google Gemini** as the translation engine. Around the core API you'll find ready-to-use clients for multiple platforms.
 
### Key Features
 
-  High-quality LLM-powered translation (Gemini)
-  Basic Authentication protection
-  Multiple clients out of the box:
  - Chrome Extension (side panel, context menu and voice)
  - React Native / Expo mobile app
  - Python CLI client
  - PHP client (CLI and simple web form)
-  Health check endpoint
-  Clean, modern architecture (Resource → Service → Client)
 
---
 
##  Project Structure
 
```text
Translator-RESTful-WebService-LLM-powered/
├── translator-restfull-webservice/     # Jakarta EE backend (WAR)
│   └── src/main/java/.../
│       ├── resource/                   # REST endpoints
│       ├── service/                    # Business logic
│       ├── client/                     # Gemini integration
│       └── dto/                        # Request/response models
│
└── clients/
    ├── darija-extension/               # Chrome Extension
    ├── react-native/translator-mobile/ # Expo mobile app
    ├── python/                         # Python client
    └── php/                            # PHP client
```
 
---
 
##  Quick Start
 
### Requirements
 
- Java 21+
- Maven 3.9+
- A Jakarta EE application server (WildFly, Payara or Open Liberty recommended)
- A Google Gemini API key
 
### 1. Clone the repository
 
```bash
git clone https://github.com/GuennounAbdellah/Translator-RESTful-WebService-LLM-powered.git
cd Translator-RESTful-WebService-LLM-powered
```
 
### 2. Set the environment variables
 
```bash
export GEMINI_API_KEY=your_gemini_api_key
export GEMINI_MODEL=gemini-3.6-flash   # optional (a default is set in code)
```
 
> These variables must be visible to the process that runs your application server.
 
### 3. Configure a user
 
Create a user with the role `USER` in your application server's security realm (`ApplicationRealm`).
 
### 4. Build and deploy
 
```bash
cd translator-restfull-webservice
./mvnw clean package
```
 
Deploy the generated WAR to your application server:
 
```text
target/translator-restfull-webservice-1.0-SNAPSHOT.war
```
 
---
 
##  API Reference
 
**Base URL** (local deployment):
 
```text
http://localhost:8080/translator-restfull-webservice-1.0-SNAPSHOT/api/translator
```
 
| Method | Endpoint     | Description      |
|--------|--------------|------------------|
| `POST` | `/translate` | Translate a text |
| `GET`  | `/health`    | Health check     |
 
### Translate
 
**Request body**
 
```json
{
  "text": "Hello, how are you?",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Darija"
}
```
 
**Response**
 
```json
{
  "originalText": "Hello, how are you?",
  "translatedText": "سلام، كيداير؟",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Darija"
}
```
 
**Example with cURL**
 
```bash
curl -X POST \
  http://localhost:8080/translator-restfull-webservice-1.0-SNAPSHOT/api/translator/translate \
  -u your_username:your_password \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello, how are you?","sourceLanguage":"English","targetLanguage":"Moroccan Darija"}'
```
 
### Health Check
 
```bash
curl http://localhost:8080/translator-restfull-webservice-1.0-SNAPSHOT/api/translator/health
```
 
```text
Translator API is running!
```
 
---
 
##  Clients
 
### Client Configuration
 
Copy the example environment file:
 
```bash
cp clients/.env.example clients/.env
```
 
Then fill in your values:
 
```properties
TR_URL=http://localhost:8080/translator-restfull-webservice-1.0-SNAPSHOT/api/translator/translate
TR_USER=your_username
TR_PASS=your_password
```
 
### 1. Chrome Extension
 
 `clients/darija-extension`
 
- Side panel translator
- Select text → right-click → **"Translate to Darija"**
- Voice input (dictation) and text-to-speech
- Automatic dark/light theme
- Keyboard shortcut: `Ctrl+Enter` / `Cmd+Enter`
 
**Installation:** open `chrome://extensions`, enable **Developer mode**, click **Load unpacked** and select the `clients/darija-extension` folder.
 
### 2. Mobile App
 
 `clients/react-native/translator-mobile`
 
Built with Expo and React Native, with a clean, modern UI for on-the-go English ↔ Darija translation.
 
```bash
cd clients/react-native/translator-mobile
npm install
npx expo start
```
 
> On a physical device, `localhost` refers to the device itself. Use your computer's local IP address in the API URL.
 
### 3. Python Client
 
 `clients/python`
 
```bash
cd clients/python
pip install requests python-dotenv
python client.py
```
 
### 4. PHP Client
 
 `clients/php`
 
Works both as a CLI tool and as a simple web form.
 
```bash
cd clients/php
php client.php
```
 
---
 
##  Tech Stack
 
| Layer    | Technology                            |
|----------|---------------------------------------|
| Language | Java 21                               |
| Backend  | Jakarta EE 11, JAX-RS, CDI            |
| LLM      | Google Gemini                         |
| Build    | Maven                                 |
| Security | Basic Auth + `@RolesAllowed`          |
| Clients  | Chrome Extension, Expo, Python, PHP   |
 
---
 
##  Contributing
 
Contributions, issues and feature requests are welcome!
Feel free to check the [issues page](https://github.com/GuennounAbdellah/Translator-RESTful-WebService-LLM-powered/issues).
 
---
 
##  License
 
This project is open source and available under the [MIT License](LICENSE).
 
---
 
<p align="center">
  Made with ❤️ in Morocco<br>
  <em>Bringing natural Moroccan Darija to the modern web</em>
</p>
 