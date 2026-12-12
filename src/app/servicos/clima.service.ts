import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

export interface Lugar {
  nome: string;
  regiao: string;
  latitude: number;
  longitude: number;
}

export interface Dia {
  data: string;
  descricao: string;
  icone: string;
  maxima: number;
  minima: number;
  chanceChuva: number | null;
}

export interface Previsao {
  temperatura: number;
  sensacao: number;
  umidade: number;
  vento: number;
  descricao: string;
  icone: string;
  dias: Dia[];
}

interface RespostaCidades {
  results?: {
    name: string;
    admin1?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }[];
}

interface RespostaPrevisao {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
    is_day: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
  };
}

const LIMITE_MS = 15000;

/** Traduz o código de tempo da OMM (WMO) usado pela Open-Meteo. */
export function descreverTempo(codigo: number, dia = true): { descricao: string; icone: string } {
  if (codigo === 0) return { descricao: 'Céu limpo', icone: dia ? 'sunny' : 'moon' };
  if (codigo <= 2) return { descricao: 'Parcialmente nublado', icone: dia ? 'partly-sunny' : 'cloudy-night' };
  if (codigo === 3) return { descricao: 'Nublado', icone: 'cloudy' };
  if (codigo === 45 || codigo === 48) return { descricao: 'Neblina', icone: 'cloud' };
  if (codigo >= 51 && codigo <= 57) return { descricao: 'Garoa', icone: 'rainy' };
  if (codigo >= 61 && codigo <= 67) return { descricao: 'Chuva', icone: 'rainy' };
  if (codigo >= 71 && codigo <= 77) return { descricao: 'Neve', icone: 'snow' };
  if (codigo >= 80 && codigo <= 82) return { descricao: 'Pancadas de chuva', icone: 'rainy' };
  if (codigo === 85 || codigo === 86) return { descricao: 'Pancadas de neve', icone: 'snow' };
  if (codigo >= 95) return { descricao: 'Trovoada', icone: 'thunderstorm' };
  return { descricao: 'Tempo indefinido', icone: 'cloud' };
}

@Injectable({ providedIn: 'root' })
export class ClimaService {
  constructor(private http: HttpClient) {}

  async buscarCidades(nome: string): Promise<Lugar[]> {
    const resposta = await firstValueFrom(
      this.http
        .get<RespostaCidades>('https://geocoding-api.open-meteo.com/v1/search', {
          params: { name: nome, count: 6, language: 'pt', format: 'json' },
        })
        .pipe(timeout(LIMITE_MS))
    );
    return (resposta.results ?? []).map((r) => ({
      nome: r.name,
      regiao: [r.admin1, r.country].filter(Boolean).join(', '),
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  }

  async buscarPrevisao(lugar: Lugar): Promise<Previsao> {
    const { current, daily } = await firstValueFrom(
      this.http
        .get<RespostaPrevisao>('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude: lugar.latitude,
            longitude: lugar.longitude,
            current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
            daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
            timezone: 'auto',
            forecast_days: 7,
          },
        })
        .pipe(timeout(LIMITE_MS))
    );

    return {
      temperatura: current.temperature_2m,
      sensacao: current.apparent_temperature,
      umidade: current.relative_humidity_2m,
      vento: current.wind_speed_10m,
      ...descreverTempo(current.weather_code, current.is_day === 1),
      dias: daily.time.map((data, i) => ({
        data,
        ...descreverTempo(daily.weather_code[i]),
        maxima: daily.temperature_2m_max[i],
        minima: daily.temperature_2m_min[i],
        chanceChuva: daily.precipitation_probability_max[i],
      })),
    };
  }

  /** Pede a posição ao aparelho e arredonda para cerca de 1 km antes de usar. */
  async localizacaoAtual(): Promise<Lugar> {
    const posicao = await new Promise<GeolocationPosition>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: LIMITE_MS, maximumAge: 600000 })
    );
    const arredondar = (n: number) => Math.round(n * 100) / 100;
    return {
      nome: 'Sua localização',
      regiao: '',
      latitude: arredondar(posicao.coords.latitude),
      longitude: arredondar(posicao.coords.longitude),
    };
  }
}
