# Demo — B Fitness & Bronze

Demonstração de site com agendamento para a **B Fitness & Bronze**
(Rua Tocantins, 43, Jardim Gramacho, Duque de Caxias), criada pela
Andrade Vixtor para apresentação à dona do negócio.

## O que tem aqui

- **Aba Cliente** — vitrine da loja (preços, plano mensal de R$ 260,
  moda fitness, endereço e horários), agendamento online com serviço,
  extras, dia e horário livre com preço calculado, e consulta/cancelamento
  pelo WhatsApp.
- **Aba Dona** — agenda do dia, receita prevista, confirmar/concluir/
  faltou/cancelar, bloqueio de horários e reinício da demonstração.
- **Aba Google + Insta** — plano de captação com checklist e bio sugerida.

## Como funciona esta demo

É um site estático (HTML, CSS e JavaScript puro, sem build). Nesta
demonstração os agendamentos ficam salvos **no navegador** de quem abre
(localStorage), com agendamentos de exemplo para a apresentação.
Na versão oficial, os dados vão para um banco de dados de verdade e a
cliente e a dona enxergam a mesma agenda em qualquer aparelho.

## Estrutura

- `index.html` — página principal
- `css/style.css` — identidade preto + cobre rosé
- `js/app.js` — regras de preço/horário e as três visões (comentado)
- `assets/` — imagens da identidade

## Publicação

Publicado no Netlify a partir deste repositório: todo push na branch
principal republica o site automaticamente. Sem comando de build;
a pasta publicada é a raiz do repositório.
