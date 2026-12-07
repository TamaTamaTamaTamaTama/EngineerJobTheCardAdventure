# The Card Adventure

**Temat pracy dyplomowej:** Aplikacja internetowa dla fanów kolekcjonowania wirtualnych kart

Aplikacja webowa, w której użytkownik zdobywa walutę w grze typu clicker, kupuje i otwiera paczki kart, a następnie rozwija swoją kolekcję.

## Funkcje

- Rejestracja i logowanie (sesja w ciasteczkach HttpOnly + token XSRF)
- Clicker do zdobywania waluty, sklep z ulepszeniami i zabezpieczenie przed autoclickerami
- Kupowanie i otwieranie paczek kart z animacją oraz systemem „pity timer”
- Kolekcja kart z wyszukiwaniem, filtrowaniem po słowach kluczowych, craftingiem i rozbijaniem kart
- Panel administratora (CRUD kart, paczek i ulepszeń, upload i kadrowanie grafik)

## Stack

| Warstwa | Technologie |
|---|---|
| Frontend | React 19, TypeScript, React Router, Tailwind CSS |
| Backend | ASP.NET Core 8 Web API (C#), Entity Framework Core, ASP.NET Core Identity, JWT |
| Baza danych | PostgreSQL 15 |
| Testy | xUnit, Moq, FluentAssertions, Bogus, SQLite in-memory |
| Uruchamianie | Docker, Docker Compose |

## Testy

Testy backendu znajdują się w projekcie `backend.Tests`:

- **jednostkowe** – `AuthService` (zależności zamockowane w Moq) i `ImageService`,
- **integracyjne** – serwisy działające na prawdziwym schemacie bazy w SQLite in-memory: otwieranie paczek, pity timer, ekwipunek, statystyki, ulepszenia, przypadki brzegowe kart.

Dane testowe generowane są przez Bogus.

```bash
dotnet test backend.Tests
```

## Uruchomienie

```bash
cp .env.example .env    # ustaw własny JWT_SECRET_KEY
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000
