import { useMemo, useState } from "react";
import "./CountryOfDay.css";

const countries = [
  {
    name: "Japan",
    flag: "🇯🇵",
    capital: "Tokyo",
    currency: "Japanese Yen (JPY)",
    language: "Japanese",
    food: "Sushi 🍣",
    word: "こんにちは",
    pronunciation: "Konnichiwa",
    meaning: "Hello",
    facts: [
      "Japan is famous for its bullet trains.",
      "Mount Fuji is Japan's highest mountain.",
      "Cherry blossom season is celebrated across Japan.",
    ],
  },
  {
    name: "France",
    flag: "🇫🇷",
    capital: "Paris",
    currency: "Euro (EUR)",
    language: "French",
    food: "Croissant 🥐",
    word: "Bonjour",
    pronunciation: "Bon-zhoor",
    meaning: "Hello",
    facts: [
      "Paris is known as the City of Light.",
      "France is famous for its art and fashion.",
      "The Eiffel Tower is one of its best-known landmarks.",
    ],
  },
  {
    name: "Brazil",
    flag: "🇧🇷",
    capital: "Brasília",
    currency: "Brazilian Real (BRL)",
    language: "Portuguese",
    food: "Feijoada 🍲",
    word: "Olá",
    pronunciation: "Oh-la",
    meaning: "Hello",
    facts: [
      "Brazil is home to a large part of the Amazon rainforest.",
      "Football is extremely popular in Brazil.",
      "Rio de Janeiro is famous for its Carnival.",
    ],
  },
  {
    name: "India",
    flag: "🇮🇳",
    capital: "New Delhi",
    currency: "Indian Rupee (INR)",
    language: "Hindi and many other languages",
    food: "Biryani 🍛",
    word: "नमस्ते",
    pronunciation: "Namaste",
    meaning: "Hello",
    facts: [
      "India has 22 constitutionally recognized scheduled languages.",
      "The Taj Mahal is a UNESCO World Heritage Site.",
      "India is famous for its diverse festivals and traditions.",
    ],
  },
  {
    name: "Italy",
    flag: "🇮🇹",
    capital: "Rome",
    currency: "Euro (EUR)",
    language: "Italian",
    food: "Pizza 🍕",
    word: "Ciao",
    pronunciation: "Chow",
    meaning: "Hello / Goodbye",
    facts: [
      "Rome is home to the ancient Colosseum.",
      "Italy is famous for pizza and pasta.",
      "The country has many historic art cities.",
    ],
  },
  {
    name: "South Korea",
    flag: "🇰🇷",
    capital: "Seoul",
    currency: "South Korean Won (KRW)",
    language: "Korean",
    food: "Kimchi 🥬",
    word: "안녕하세요",
    pronunciation: "Annyeonghaseyo",
    meaning: "Hello",
    facts: [
      "South Korea is famous for K-pop and Korean dramas.",
      "Seoul combines modern buildings with historic palaces.",
      "Kimchi is a well-known Korean fermented food.",
    ],
  },
  {
    name: "Germany",
    flag: "🇩🇪",
    capital: "Berlin",
    currency: "Euro (EUR)",
    language: "German",
    food: "Pretzel 🥨",
    word: "Hallo",
    pronunciation: "Ha-lo",
    meaning: "Hello",
    facts: [
      "Germany is famous for engineering and automobiles.",
      "Berlin is its capital and largest city.",
      "The country is known for its Christmas markets.",
    ],
  },
  {
    name: "Australia",
    flag: "🇦🇺",
    capital: "Canberra",
    currency: "Australian Dollar (AUD)",
    language: "English",
    food: "Meat Pie 🥧",
    word: "G'day",
    pronunciation: "Guh-day",
    meaning: "Hello",
    facts: [
      "Australia is home to kangaroos and koalas.",
      "The Great Barrier Reef is off its northeast coast.",
      "Canberra, not Sydney, is Australia's capital.",
    ],
  },
  {
    name: "Canada",
    flag: "🇨🇦",
    capital: "Ottawa",
    currency: "Canadian Dollar (CAD)",
    language: "English and French",
    food: "Poutine 🍟",
    word: "Bonjour",
    pronunciation: "Bon-zhoor",
    meaning: "Hello in French",
    facts: [
      "Canada has ten provinces and three territories.",
      "The maple leaf is a national symbol.",
      "Canada is known for its lakes and natural landscapes.",
    ],
  },
  {
    name: "Egypt",
    flag: "🇪🇬",
    capital: "Cairo",
    currency: "Egyptian Pound (EGP)",
    language: "Arabic",
    food: "Koshari 🍲",
    word: "مرحبا",
    pronunciation: "Marhaban",
    meaning: "Hello",
    facts: [
      "Egypt is home to the ancient pyramids of Giza.",
      "The Nile is one of the world's longest rivers.",
      "Ancient Egyptian civilization developed along the Nile.",
    ],
  },
  {
    name: "Mexico",
    flag: "🇲🇽",
    capital: "Mexico City",
    currency: "Mexican Peso (MXN)",
    language: "Spanish",
    food: "Tacos 🌮",
    word: "Hola",
    pronunciation: "Oh-la",
    meaning: "Hello",
    facts: [
      "Mexico is known for its rich cultural heritage.",
      "Chichén Itzá is an important ancient Maya site.",
      "Mexican cuisine is famous around the world.",
    ],
  },
  {
    name: "United States",
    flag: "🇺🇸",
    capital: "Washington, D.C.",
    currency: "US Dollar (USD)",
    language: "English (widely spoken)",
    food: "Burger 🍔",
    word: "Hello",
    pronunciation: "Heh-low",
    meaning: "Hello",
    facts: [
      "The United States has 50 states.",
      "The Grand Canyon is a famous natural landmark.",
      "The country has many different cultures and communities.",
    ],
  },
];

function getIndiaDateKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};
  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
}

function CountryOfDay({ onBack }) {
  const [selectedDay, setSelectedDay] = useState(0);

  const dateKey = getIndiaDateKey();

  const dailyCountries = useMemo(() => {
    const [year, month, day] = dateKey.split("-").map(Number);
    const today = Date.UTC(year, month - 1, day);
    const start = Date.UTC(2026, 0, 1);
    const dayNumber = Math.floor((today - start) / 86400000);

    return Array.from({ length: 7 }, (_, index) => {
      const countryIndex =
        ((dayNumber - index) % countries.length + countries.length) %
        countries.length;

      return {
        ...countries[countryIndex],
        date: new Date(today - index * 86400000)
          .toISOString()
          .slice(0, 10),
      };
    });
  }, [dateKey]);

  const country = dailyCountries[selectedDay];

  return (
    <div className="country-day-page">
      <header className="country-day-header">
        <button className="country-back-button" onClick={onBack}>
          ← Back
        </button>
        <span>🌍 GlobeTalk</span>
      </header>

      <main className="country-day-main">
        <div className="country-day-intro">
          <p>DISCOVER OUR WORLD</p>
          <h1>🌍 Country of the Day</h1>
          <span>One day. One country. A world of discovery.</span>
        </div>

        <section className="country-day-card">
          <div className="country-day-top">
            <span>{selectedDay === 0 ? "TODAY'S COUNTRY" : "PREVIOUS COUNTRY"}</span>
            <span>📅 {country.date}</span>
          </div>

          <div className="country-day-flag">{country.flag}</div>
          <h2>{country.name}</h2>

          <div className="country-day-details">
            <div>
              <span>🏛️ Capital</span>
              <strong>{country.capital}</strong>
            </div>
            <div>
              <span>💰 Currency</span>
              <strong>{country.currency}</strong>
            </div>
            <div>
              <span>🗣️ Language</span>
              <strong>{country.language}</strong>
            </div>
            <div>
              <span>🍽️ Famous Food</span>
              <strong>{country.food}</strong>
            </div>
          </div>

          <div className="country-day-facts">
            <h3>💡 Interesting Facts</h3>
            {country.facts.map((fact, index) => (
              <p key={index}>🌟 {fact}</p>
            ))}
          </div>

          <div className="country-day-word">
            <h3>🗣️ Learn a Word</h3>
            <strong>{country.word}</strong>
            <p>{country.pronunciation}</p>
            <span>{country.meaning}</span>
          </div>
        </section>

        <section className="country-history">
          <h3>🗺️ Explore Recent Countries</h3>
          <p>Discover today's and the previous six days' countries.</p>

          <div className="country-history-list">
            {dailyCountries.map((item, index) => (
              <button
                key={`${item.date}-${item.name}`}
                className={selectedDay === index ? "selected" : ""}
                onClick={() => setSelectedDay(index)}
              >
                <span>{item.flag}</span>
                <strong>{item.name}</strong>
                <small>{index === 0 ? "Today" : item.date}</small>
              </button>
            ))}
          </div>
        </section>

        <p className="country-day-footer">
          🌍 Different countries. Different cultures. One connected world.
        </p>
      </main>
    </div>
  );
}

export default CountryOfDay;