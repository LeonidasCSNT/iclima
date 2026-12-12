import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { RodapeModule } from '../rodape/rodape.module';
import { CadastroPageRoutingModule } from './cadastro-routing.module';
import { CadastroPage } from './cadastro.page';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, RodapeModule, CadastroPageRoutingModule],
  declarations: [CadastroPage],
})
export class CadastroPageModule {}
