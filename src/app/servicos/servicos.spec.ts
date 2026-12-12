import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ClimaService, descreverTempo } from './clima.service';
import { ContaService } from './conta.service';

describe('ClimaService', () => {
  let clima: ClimaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    clima = TestBed.inject(ClimaService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('devolve lista vazia quando a cidade não existe', async () => {
    const busca = clima.buscarCidades('xyz');
    http.expectOne((r) => r.url.includes('geocoding')).flush({});
    expect(await busca).toEqual([]);
  });

  it('converte a resposta da previsão', async () => {
    const busca = clima.buscarPrevisao({ nome: 'A', regiao: '', latitude: -22.9, longitude: -43.2 });
    const pedido = http.expectOne((r) => r.url.endsWith('/forecast'));
    expect(pedido.request.params.get('latitude')).toBe('-22.9');
    pedido.flush({
      current: { temperature_2m: 24, apparent_temperature: 29, relative_humidity_2m: 99, weather_code: 0, wind_speed_10m: 6.6, is_day: 0 },
      daily: {
        time: ['2026-12-12'], weather_code: [95], temperature_2m_max: [28.8], temperature_2m_min: [23.7],
        precipitation_probability_max: [null],
      },
    });
    const previsao = await busca;
    expect(previsao.icone).toBe('moon');
    expect(previsao.dias[0]).toEqual({
      data: '2026-12-12', descricao: 'Trovoada', icone: 'thunderstorm', maxima: 28.8, minima: 23.7, chanceChuva: null,
    });
  });

  it('descreve os códigos de tempo', () => {
    expect(descreverTempo(3).descricao).toBe('Nublado');
    expect(descreverTempo(63).descricao).toBe('Chuva');
    expect(descreverTempo(81).descricao).toBe('Pancadas de chuva');
  });
});

describe('ContaService', () => {
  const nova = { usuario: 'Ana', email: 'ana@example.com', celular: '', senha: 'segredo-123' };
  const chaves = ['iclima.contas', 'iclima.sessao', 'users'];
  let conta: ContaService;

  beforeEach(() => {
    chaves.forEach((c) => localStorage.removeItem(c));
    localStorage.setItem('users', '[{"cpf":"000","password":"abc"}]');
    conta = new ContaService();
  });
  afterEach(() => chaves.forEach((c) => localStorage.removeItem(c)));

  it('apaga os dados inseguros da versão antiga', () => {
    expect(localStorage.getItem('users')).toBeNull();
  });

  it('não guarda a senha em texto puro', async () => {
    expect(await conta.cadastrar(nova)).toBeNull();
    expect(localStorage.getItem('iclima.contas')).not.toContain(nova.senha);
  });

  it('entra só com a senha certa e lembra o lugar', async () => {
    await conta.cadastrar(nova);
    expect(await conta.entrar('ana', 'errada')).toBeFalse();
    expect(conta.usuarioAtual).toBeNull();
    expect(await conta.entrar('ana', nova.senha)).toBeTrue();
    const lugar = { nome: 'Niterói', regiao: '', latitude: 1, longitude: 2 };
    conta.lembrarLugar(lugar);
    expect(conta.ultimoLugar).toEqual(lugar);
    conta.sair();
    expect(conta.usuarioAtual).toBeNull();
  });

  it('recusa usuário e e-mail repetidos', async () => {
    await conta.cadastrar(nova);
    expect(await conta.cadastrar({ ...nova, email: 'b@example.com' })).toContain('usuário');
    expect(await conta.cadastrar({ ...nova, usuario: 'Bia' })).toContain('e-mail');
  });
});
