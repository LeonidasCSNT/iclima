import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ContaService } from '../servicos/conta.service';

const VAZIO = { usuario: '', email: '', celular: '', senha: '', confirmacao: '' };

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.page.html',
  styleUrls: ['./cadastro.page.scss'],
})
export class CadastroPage {
  dados = { ...VAZIO };
  erro = '';
  ocupado = false;

  constructor(private router: Router, private alertas: AlertController, private conta: ContaService) {}

  async cadastrar() {
    if (this.ocupado) return;
    this.erro = this.validar();
    if (this.erro) return;

    this.ocupado = true;
    try {
      const { usuario, email, celular, senha } = this.dados;
      this.erro = (await this.conta.cadastrar({ usuario, email, celular, senha })) ?? '';
      if (this.erro) return;

      this.dados = { ...VAZIO };
      const alerta = await this.alertas.create({
        header: 'Conta criada',
        message: 'Agora entre com seu usuário e senha.',
        buttons: ['OK'],
      });
      await alerta.present();
      await alerta.onDidDismiss();
      await this.router.navigate(['/login']);
    } catch {
      this.erro = 'Não foi possível cadastrar neste navegador. Abra o aplicativo por um endereço https.';
    } finally {
      this.ocupado = false;
    }
  }

  private validar(): string {
    const { usuario, email, senha, confirmacao } = this.dados;
    if (usuario.trim().length < 3) return 'O usuário precisa ter pelo menos 3 letras.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Digite um e-mail válido, como nome@exemplo.com.';
    if (senha.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
    if (senha !== confirmacao) return 'As senhas não são iguais.';
    return '';
  }
}
