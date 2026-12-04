import os, requests
from dotenv import load_dotenv

load_dotenv("../.env")
URL = "http://localhost:8080/translator-restfull-webservice-1.0-SNAPSHOT/api/translator/translate"
AUTH = (os.environ["TR_USER"], os.environ["TR_PASS"])

def translate(text, src="English", tgt="Moroccan Darija"):
    r = requests.post(URL, auth=AUTH, timeout=60,
                      json={"text": text, "sourceLanguage": src, "targetLanguage": tgt})
    r.raise_for_status()
    return r.json()["translatedText"]

if __name__ == "__main__":
    print(translate(input("Text: ")))