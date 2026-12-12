import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ContaService } from '../servicos/conta.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  usuario = '';
  senha = '';
  erro = '';
  ocupado = false;

  constructor(private router: Router, private conta: ContaService) {}

  async entrar() {
    if (this.ocupado) return;
    this.erro = '';
    if (!this.usuario.trim() || !this.senha) {
      this.erro = 'Preencha o usuário e a senha.';
      return;
    }
    this.ocupado = true;
    try {
      if (await this.conta.entrar(this.usuario, this.senha)) {
        this.senha = '';
        await this.router.navigate(['/home']);
      } else {
        this.erro = 'Usuário ou senha inválidos.';
      }
    } catch {
      this.erro = 'Não foi possível entrar neste navegador. Abra o aplicativo por um endereço https.';
    } finally {
      this.ocupado = false;
    }
  }
}
