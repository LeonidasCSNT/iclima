import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';

import { AppComponent } from './app.component';
import { CadastroPage } from './cadastro/cadastro.page';
import { CadastroPageModule } from './cadastro/cadastro.module';
import { HomePage } from './home/home.page';
import { HomePageModule } from './home/home.module';
import { LoginPage } from './login/login.page';
import { LoginPageModule } from './login/login.module';
import { ClimaService, Lugar, Previsao } from './servicos/clima.service';

const lugar = (nome: string): Lugar => ({ nome, regiao: '', latitude: 0, longitude: 0 });
const previsao = (temperatura: number) => ({ temperatura, dias: [] } as unknown as Previsao);

describe('Páginas', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        IonicModule.forRoot(), RouterTestingModule, HttpClientTestingModule,
        HomePageModule, LoginPageModule, CadastroPageModule,
      ],
      declarations: [AppComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    });
  });

  for (const pagina of [AppComponent, HomePage, LoginPage, CadastroPage]) {
    it(`cria ${pagina.name}`, () => {
      const tela = TestBed.createComponent<unknown>(pagina);
      tela.detectChanges();
      expect(tela.componentInstance).toBeTruthy();
    });
  }

  it('ignora a resposta atrasada de uma cidade anterior', async () => {
    const clima = TestBed.inject(ClimaService);
    let liberarPrimeira!: (p: Previsao) => void;
    spyOn(clima, 'buscarPrevisao').and.returnValues(
      new Promise<Previsao>((r) => (liberarPrimeira = r)),
      Promise.resolve(previsao(20))
    );
    const home = TestBed.createComponent(HomePage).componentInstance;
    const primeira = home.escolher(lugar('Lenta'));
    await home.escolher(lugar('Rápida'));
    liberarPrimeira(previsao(99));
    await primeira;
    expect(home.lugar?.nome).toBe('Rápida');
    expect(home.previsao?.temperatura).toBe(20);
    expect(home.carregando).toBeFalse();
  });

  it('mostra erro quando a previsão falha', async () => {
    spyOn(TestBed.inject(ClimaService), 'buscarPrevisao').and.rejectWith(new Error('rede'));
    const home = TestBed.createComponent(HomePage).componentInstance;
    await home.escolher(lugar('X'));
    expect(home.erro).toContain('internet');
    expect(home.carregando).toBeFalse();
  });

  it('não cadastra com senhas diferentes', async () => {
    const tela = TestBed.createComponent(CadastroPage).componentInstance;
    tela.dados = { usuario: 'Ana', email: 'ana@example.com', celular: '', senha: '12345678', confirmacao: '12345679' };
    await tela.cadastrar();
    expect(tela.erro).toContain('iguais');
  });
});
