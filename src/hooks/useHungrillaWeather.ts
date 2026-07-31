import { useEffect, useState } from "react";

export interface WeatherStatus {
  temperature: number;
  isRaining: boolean;
  message: string;
  bannerColor: string;
}

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    rain: number;
    weather_code: number;
  };
}

export function useHungrillaWeather(lat?: number, lon?: number) {
  const [weather, setWeather] = useState<WeatherStatus | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return;
    }

    const fetchWeather = async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,rain,weather_code`
        );

        if (!response.ok) {
          throw new Error(`Weather API Error: ${response.status}`);
        }

        const data: OpenMeteoResponse = await response.json();

        const temperature = data.current.temperature_2m;
        const rain = data.current.rain;
        const weatherCode = data.current.weather_code;

        let weatherData: WeatherStatus = {
          temperature,
          isRaining: false,
          message: "Hungry? Order your favorite meal now! 🍔",
          bannerColor: "#FFFFFF",
        };

        if (weatherCode >= 95) {
          weatherData = {
            temperature,
            isRaining: true,
            message:
              "⛈️ Thunderstorm outside! Stay safe—we'll deliver to your doorstep.",
            bannerColor: "#FECACA",
          };
        } else if (
          rain > 0 ||
          (weatherCode >= 51 && weatherCode <= 67) ||
          (weatherCode >= 80 && weatherCode <= 82)
        ) {
          weatherData = {
            temperature,
            isRaining: true,
            message:
              "🌧️ It's raining! Perfect weather for hot chai & crispy snacks.",
            bannerColor: "#DBEAFE",
          };
        } else if (temperature >= 35) {
          weatherData = {
            temperature,
            isRaining: false,
            message:
              "☀️ Beat the heat with refreshing drinks & desserts.",
            bannerColor: "#FEF3C7",
          };
        } else if (temperature <= 18) {
          weatherData = {
            temperature,
            isRaining: false,
            message:
              "🥣 Cold outside? Warm up with soup or biryani.",
            bannerColor: "#F3F4F6",
          };
        } else if (temperature >= 22 && temperature <= 30) {
          weatherData = {
            temperature,
            isRaining: false,
            message:
              "🌤️ Perfect weather to enjoy your favorite meal!",
            bannerColor: "#ECFCCB",
          };
        }

        setWeather(weatherData);
      } catch (error) {
        console.error("Weather fetch failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lon]);

  return {
    weather,
    loading,
  };
}