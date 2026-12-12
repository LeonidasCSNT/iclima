import { Injectable } from '@angular/core';
import { Lugar } from './clima.service';

export interface NovaConta {
  usuario: string;
  email: string;
  celular: string;
  senha: string;
}

interface ContaSalva {
  usuario: string;
  email: string;
  celular: string;
  sal: string;
  hash: string;
  ultimoLugar?: Lugar;
}

const CHAVE_CONTAS = 'iclima.contas';
const CHAVE_SESSAO = 'iclima.sessao';
const CHAVE_ANTIGA = 'users'; // versão antiga: guardava CPF e senha em texto puro
const ITERACOES = 600000;

const paraTexto = (bytes: Uint8Array) => btoa(String.fromCharCode(...Array.from(bytes)));
const paraBytes = (texto: string) => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));
const igual = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Contas de demonstração, guardadas só neste aparelho.
 * A senha nunca é salva: fica apenas um hash PBKDF2 com sal aleatório.
 * Isto não substitui um servidor de autenticação.
 */
@Injectable({ providedIn: 'root' })
export class ContaService {
  constructor() {
    localStorage.removeItem(CHAVE_ANTIGA);
  }

  get usuarioAtual(): string | null {
    return this.contaAtual()?.usuario ?? null;
  }

  get ultimoLugar(): Lugar | null {
    return this.contaAtual()?.ultimoLugar ?? null;
  }

  /** Devolve uma mensagem de erro, ou null quando a conta foi criada. */
  async cadastrar(nova: NovaConta): Promise<string | null> {
    const contas = this.ler();
    if (contas.some((c) => igual(c.usuario, nova.usuario))) return 'Este nome de usuário já existe.';
    if (contas.some((c) => igual(c.email, nova.email))) return 'Este e-mail já está cadastrado.';

    const sal = crypto.getRandomValues(new Uint8Array(16));
    contas.push({
      usuario: nova.usuario.trim(),
      email: nova.email.trim(),
      celular: nova.celular.trim(),
      sal: paraTexto(sal),
      hash: await this.gerarHash(nova.senha, sal),
    });
    this.salvar(contas);
    return null;
  }

  async entrar(usuario: string, senha: string): Promise<boolean> {
    const conta = this.ler().find((c) => igual(c.usuario, usuario));
    if (!conta || (await this.gerarHash(senha, paraBytes(conta.sal))) !== conta.hash) return false;
    localStorage.setItem(CHAVE_SESSAO, conta.usuario);
    return true;
  }

  sair(): void {
    localStorage.removeItem(CHAVE_SESSAO);
  }

  lembrarLugar(lugar: Lugar): void {
    const atual = this.usuarioAtual;
    if (!atual) return;
    this.salvar(this.ler().map((c) => (c.usuario === atual ? { ...c, ultimoLugar: lugar } : c)));
  }

  private contaAtual(): ContaSalva | undefined {
    const sessao = localStorage.getItem(CHAVE_SESSAO);
    return sessao ? this.ler().find((c) => c.usuario === sessao) : undefined;
  }

  private ler(): ContaSalva[] {
    try {
      const contas = JSON.parse(localStorage.getItem(CHAVE_CONTAS) ?? '[]');
      return Array.isArray(contas) ? contas : [];
    } catch {
      return [];
    }
  }

  private salvar(contas: ContaSalva[]): void {
    localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas));
  }

  private async gerarHash(senha: string, sal: Uint8Array): Promise<string> {
    const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: ITERACOES },
      chave,
      256
    );
    return paraTexto(new Uint8Array(bits));
  }
}
