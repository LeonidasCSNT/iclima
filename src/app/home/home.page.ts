import { Component } from '@angular/core';
import { ClimaService, Lugar, Previsao } from '../servicos/clima.service';
import { ContaService } from '../servicos/conta.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage {
  modo: 'atual' | 'personalizada' = 'personalizada';
  cidade = '';
  resultados: Lugar[] = [];
  lugar: Lugar | null = null;
  previsao: Previsao | null = null;
  carregando = false;
  erro = '';
  usuario: string | null = null;

  // Cada pedido ganha um número; respostas de pedidos antigos são ignoradas.
  private pedido = 0;

  constructor(private clima: ClimaService, private conta: ContaService) {}

  ionViewWillEnter() {
    this.usuario = this.conta.usuarioAtual;
    const ultimo = this.conta.ultimoLugar;
    if (ultimo && !this.lugar) this.escolher(ultimo);
  }

  usarCidade() {
    this.modo = 'personalizada';
    this.erro = '';
  }

  async usarLocalizacao() {
    this.modo = 'atual';
    await this.executar(async (valido) => {
      let lugar: Lugar;
      try {
        lugar = await this.clima.localizacaoAtual();
      } catch {
        if (valido()) this.erro = 'Não foi possível obter sua localização. Libere o acesso no navegador ou busque pela cidade.';
        return;
      }
      if (valido()) await this.carregar(lugar, valido);
    });
  }

  async buscar() {
    const nome = this.cidade.trim();
    if (nome.length < 2) {
      this.erro = 'Digite pelo menos 2 letras do nome da cidade.';
      return;
    }
    await this.executar(async (valido) => {
      const lugares = await this.clima.buscarCidades(nome);
      if (!valido()) return;
      if (lugares.length === 0) this.erro = `Nenhuma cidade encontrada com "${nome}". Confira a grafia.`;
      else if (lugares.length === 1) await this.carregar(lugares[0], valido);
      else this.resultados = lugares;
    });
  }

  async escolher(lugar: Lugar) {
    await this.executar((valido) => this.carregar(lugar, valido));
  }

  sair() {
    this.conta.sair();
    this.usuario = null;
  }

  nomeDoDia(data: string, indice: number): string {
    if (indice === 0) return 'Hoje';
    // Meio-dia evita que o fuso do aparelho mude o dia.
    const texto = new Date(`${data}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  private async carregar(lugar: Lugar, valido: () => boolean) {
    const previsao = await this.clima.buscarPrevisao(lugar);
    if (!valido()) return;
    this.lugar = lugar;
    this.previsao = previsao;
    this.conta.lembrarLugar(lugar);
  }

  private async executar(tarefa: (valido: () => boolean) => Promise<void>) {
    const numero = ++this.pedido;
    const valido = () => numero === this.pedido;
    this.carregando = true;
    this.erro = '';
    this.resultados = [];
    try {
      await tarefa(valido);
    } catch {
      if (valido()) this.erro = 'Não foi possível buscar a previsão. Verifique a internet e tente de novo.';
    } finally {
      if (valido()) this.carregando = false;
    }
  }
}
