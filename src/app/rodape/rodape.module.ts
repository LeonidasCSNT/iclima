import { CommonModule } from '@angular/common';
import { Component, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-rodape',
  template: `
    <ion-toolbar color="tertiary">
      <nav aria-label="Principal">
        <a *ngFor="let aba of abas" [routerLink]="aba.rota" routerLinkActive="ativa" ariaCurrentWhenActive="page">
          <ion-icon [name]="aba.icone" aria-hidden="true"></ion-icon>
          {{ aba.nome }}
        </a>
      </nav>
    </ion-toolbar>
  `,
  styles: [
    `
      nav { display: flex; max-width: 600px; margin: 0 auto; }
      a {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 8px 4px;
        color: inherit;
        text-decoration: none;
      }
      a.ativa { font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
      ion-icon { font-size: 28px; }
    `,
  ],
})
export class RodapeComponent {
  abas = [
    { rota: '/home', icone: 'partly-sunny', nome: 'Previsões' },
    { rota: '/login', icone: 'log-in', nome: 'Login' },
    { rota: '/cadastro', icone: 'list-circle', nome: 'Cadastro' },
  ];
}

@NgModule({
  imports: [CommonModule, RouterModule, IonicModule],
  declarations: [RodapeComponent],
  exports: [RodapeComponent],
})
export class RodapeModule {}
