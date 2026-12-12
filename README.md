# iClima

Aplicativo de previsão do tempo feito com Ionic, Angular e TypeScript.

**Testar:** https://leonidascsnt.github.io/iclima/

## O que faz

- Busca a previsão de 7 dias pelo nome da cidade ou pela localização do aparelho.
- Permite criar uma conta de demonstração, que guarda a última cidade aberta.

As contas ficam só no navegador de quem usa. A senha não é salva: fica apenas um hash PBKDF2 com sal. Isso é uma demonstração e não substitui um servidor de autenticação.

## Rodar no computador

Precisa do Node.js 22.

```
npm ci
npm start
```

Depois, abra http://localhost:4200.

## Testes

```
npm test -- --watch=false --browsers=ChromeHeadless
```

## Publicar

```
npm run publicar
```

O comando gera a versão web na pasta `docs`, que o GitHub Pages publica.

## Organização

- `src/app/home`: tela de previsões
- `src/app/login` e `src/app/cadastro`: conta de demonstração
- `src/app/servicos`: acesso à Open-Meteo e às contas

Dados do tempo: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
