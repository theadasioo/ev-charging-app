# EV Charging Planner

Aplikacja dla kierowcy auta elektrycznego, zrobiona jako zadanie rekrutacyjne do Codibly IT Academy 2026.

- Aplikacja: https://ev-charging-app-nine.vercel.app/
- Backend (API): https://ev-charging-app-uvbe.onrender.com/api/chargers (pozostałe endpointy w sekcji API)

Backend stoi na darmowym planie Rendera, który usypia usługę po ok. 15 minutach bez ruchu. Pierwsze wejście po przerwie może trwać do minuty, potem działa normalnie. Frontend pokazuje w tym czasie informację o ładowaniu.

## Co robi aplikacja

1. Pokazuje średni udział każdego źródła w produkcji prądu w Wielkiej Brytanii dla dzisiaj, jutra i pojutrza oraz łączny udział czystych źródeł (biomass, nuclear, hydro, wind, solar). Najczystszy dzień jest oznaczony.
2. Dla podanego czasu ładowania (1-6 h) wyznacza termin z najwyższym średnim udziałem czystych źródeł.
3. Pozwala zarezerwować jedną z trzech ładowarek na wybrany termin, przejrzeć rezerwacje w tabeli i w kalendarzu tygodniowym oraz je anulować.

Dane o miksie pochodzą z publicznego API Carbon Intensity (`/generation/{from}/{to}`).

## Technologie

| Część | Technologie |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA (Hibernate), Bean Validation |
| Baza | PostgreSQL na Neon |
| Frontend | React 19, TypeScript, Vite, Mantine (komponenty, wykresy, wybór daty, powiadomienia), FullCalendar 6 |
| Testy | JUnit 5 + Mockito, Vitest + React Testing Library |
| Wdrożenie | Render (backend w kontenerze Docker), Vercel (frontend) |

Repozytorium to monorepo z dwiema niezależnymi aplikacjami:

```
backend/    Spring Boot, pakiety podzielone wg funkcji: energy, charger, reservation, common
frontend/   React + Vite
```

## Uruchomienie lokalnie

### Backend

Wymagany JDK 21 (sam JRE nie wystarczy, Maven potrzebuje kompilatora). Adres bazy i użytkownik są w `backend/src/main/resources/application.properties`, a hasło jest czytane ze zmiennej środowiskowej `DB_PASSWORD`.

Żeby użyć własnej bazy PostgreSQL, wystarczy nadpisać ustawienia zmiennymi środowiskowymi (zmienne środowiskowe mają w Springu pierwszeństwo przed application.properties):

```
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/ev
SPRING_DATASOURCE_USERNAME=postgres
DB_PASSWORD=haslo
```

Tabele tworzą się same przy starcie, a przy pustej tabeli ładowarek dodawane są trzy przykładowe.

```
cd backend
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
./mvnw test                   # testy nie potrzebują bazy ani internetu
```

Backend działa na `http://localhost:8080`. W `backend/requests.http` są gotowe zapytania do wszystkich endpointów (klient HTTP w IntelliJ), łącznie z przypadkami błędów.

### Frontend

Wymagany Node.js 20 lub nowszy.

```
cd frontend
npm install
npm run dev     # http://localhost:5173, łączy się z backendem z .env.development
npm test
```

## API

| Metoda | Ścieżka                        | Opis |
|---|--------------------------------|---|
| GET | `/api/energy-mix`               | miks na 3 dni |
| GET | `/api/charging-window?hours=3` | najlepsze okno ładowania (1-6 h) |
| GET | `/api/chargers`                | lista ładowarek |
| GET | `/api/reservations?chargerId=1` | rezerwacje, filtr po ładowarce opcjonalny |
| POST | `/api/reservations`            | `{ "chargerId": 1, "start": "2027-06-01T10:00:00Z", "durationHours": 2 }` |
| DELETE | `/api/reservations/{id}`       | anulowanie |

Błędy mają zawsze postać `{ "status": 409, "message": "..." }`. Komunikaty są po polsku, więc frontend wyświetla je bez tłumaczenia.

## Decyzje projektowe

**Podział dni w miksie.** Dane dotyczą Wielkiej Brytanii, więc dni liczę według strefy **Europe/London**. Przedział trafia do dnia według swojego pola `from`. API przy zapytaniu od północy zwraca też przedział 23:30-00:00 z poprzedniego dnia i dzięki temu po prostu odpada. Każdy dzień ma w odpowiedzi `intervalCount`. Prognoza sięga ok. 48 h do przodu, więc dla pojutrza często jest np. 19 z 48 przedziałów. Zamiast to ukrywać, frontend pokazuje informację o niepełnych danych.

**Zakres szukania okna ładowania.** Szukam od najbliższej pełnej półgodziny przez kolejne 48 godzin, czyli tylko w przyszłych przedziałach. Okno ma `2 * godziny` przedziałów i przesuwam je po jednej ciągłej liście, więc może zaczynać się jednego dnia i kończyć następnego. Dla każdego położenia sprawdzam też, czy przedziały faktycznie następują po sobie (`to` jednego równa się `from` następnego). Jeśli API pominie jakiś przedział, okno nie przeskoczy przez tę dziurę. Przy równych średnich wygrywa wcześniejszy termin.

**Rezerwacja to początek i liczba godzin, a nie początek i koniec.** Koniec liczy backend. Dzięki temu nie da się w ogóle wysłać rezerwacji na 2,5 h i jest jedna reguła mniej do walidowania. Czas jest przechowywany jako `Instant` (UTC), a na czas lokalny przelicza go przeglądarka.

**Nakładanie się rezerwacji.** Rezerwacje [s1, e1) i [s2, e2) tej samej ładowarki kolidują, gdy `s1 < e2` i `e1 > s2`. Rezerwacja 12:00-14:00 nie koliduje więc z 10:00-12:00. Kolizja zwraca 409.

**Równoczesne rezerwacje.** Gdyby dwie osoby w tej samej chwili zarezerwowały ten sam termin, obie mogłyby przejść sprawdzenie kolizji. Żeby tego uniknąć, przy tworzeniu rezerwacji blokuję w bazie wiersz ładowarki (`@Lock(PESSIMISTIC_WRITE)`), więc drugie żądanie czeka na pierwsze i dostaje 409.

**Ładowarki startowe** dodaje `CommandLineRunner`, tylko gdy tabela jest pusta. Wybrałem to zamiast `data.sql`, bo nie zależy od ustawień inicjalizacji SQL i nie dubluje danych przy restartach.

**Obsługa błędów.** Jeden `@RestControllerAdvice` zamienia wyjątki na ten sam format JSON, także błędy walidacji (`@Min`, `@Max`, `@NotNull`) i źle podane parametry. Gdy Carbon Intensity nie odpowiada, backend zwraca 503 z czytelnym komunikatem zamiast ogólnego 500.

**Zapytania do Carbon Intensity.** Adres zapytania składam ręcznie, bo przy szablonie `RestClient` kodował dwukropek w godzinie i API zwracało błąd.

**Frontend.** Użyłem Mantine, bo ma gotowy wykres, wybór daty z godziną, powiadomienia i tryb ciemny, więc mogłem skupić się na logice zamiast na stylach. FullCalendar jest w wersji 6, bo wtyczka timegrid nie ma jeszcze wersji zgodnej z 7.

## Testy

**Backend (JUnit + Mockito, 14 testów).** Testy obejmują obliczenia i reguły, w których najłatwiej o błąd:

- **okno ładowania:** wybór najlepszego okna, okno przechodzące przez północ, pomijanie okien z brakującymi przedziałami, za mało danych, zakres godzin,
- **miks:** średnie, suma pięciu czystych źródeł, brakujące dni, odrzucanie przedziału z poprzedniego dnia,
- **rezerwacje:** poprawne wyliczenie końca, termin w przeszłości, kolizja, nieistniejąca ładowarka, anulowanie nieistniejącej rezerwacji.

Testy nie łączą się z bazą ani z API (dane wpisane ręcznie, repozytoria zastąpione mockami). Dzięki temu są szybkie i zawsze dają ten sam wynik. Nie testuję tego, co robi za mnie Spring i Hibernate, np. samego zapisu encji.

**Frontend (Vitest + Testing Library, 13 testów).**

- **klient API:** czy komunikat błędu z backendu trafia do interfejsu i czy brak połączenia daje czytelny komunikat,
- **widok miksu:** znaczek najczystszego dnia na właściwej karcie, oznaczenie niepełnych i brakujących danych, błąd pobierania,
- **okno ładowania:** czy wybrana liczba godzin trafia do zapytania, czy wynik się wyświetla i czy przycisk "Zarezerwuj ten termin" przekazuje do formularza właściwy termin i długość,
- **lista rezerwacji:** anulować można tylko przyszłe rezerwacje.

Komponenty testuję przez to, co widzi użytkownik (tekst, przyciski), a API jest zastąpione atrapą.

## Dodatki

- tryb jasny i ciemny,
- przycisk "Zarezerwuj ten termin" przy wyniku najlepszego okna, który przenosi do formularza z wpisaną datą i długością,
- kalendarz po wybraniu ładowarki w formularzu pokazuje tylko jej zajęte terminy, więc od razu widać wolne godziny,
- oznaczanie dni z niepełną prognozą zamiast pokazywania zaniżonych średnich bez komentarza,
- układ działający na telefonie (karty jedna pod drugą, przewijana tabela),
- plik **requests.http** z przykładowymi zapytaniami do API.

## Co można by poprawić

- Kolizje rezerwacji można dodatkowo zabezpieczyć w samej bazie ograniczeniem `EXCLUDE` na zakresie czasu.
- Schemat bazy tworzy teraz Hibernate (`ddl-auto=update`). W większym projekcie użyłbym migracji (Flyway).
- Testy integracyjne z prawdziwym PostgreSQL (Testcontainers), np. dla zapytania o kolizje.
- Cache odpowiedzi z Carbon Intensity na 30 minut, bo dane i tak są w przedziałach półgodzinnych.
- Konta dla użytkowników.