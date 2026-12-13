# Vertice

Uma plataforma de ensino de investimentos, com aulas e simulações feitas com **dinheiro fictício**.

---

## Integrantes do grupo

| Nome completo | Função no projeto |
| --- | --- |
| Iago E. Escobar | Desenvolvimento |
| Jaqueline de S. da Costa | CSS |
| Débora Alves de Castro | JavaScript |

---

## Tema escolhido e descrição do site

**Tema:** educação financeira e ensino de investimentos.

O Vertice foi criado para quem quer aprender de forma prática a investir, em vez de apenas ler, a pessoa treina com um saldo virtual de R$ 10.000: faz aulas curtas, e depois testa o que aprendeu em simulações. Errar não custa nada, e esse é o objetivo.

Cada aula tem uma parte didática com explicações simples e uma simulação com gráfico que ao completar uma aula, o usuário ganha XP e libera a próxima e dependedo de seu propio desempenho pode errecardar altos valores nas aulas há também um simulador de bolsa com preços que mudam a cada segundo, aonde se pode investir para aumentar ainda seu saldo virtual.

Este é o nosso **primeiro trabalho em grupo** e o nosso **primeiro site feito em HTML, CSS e JavaScript**.

> Aviso: o conteúdo é educativo. As simulações usam dinheiro e taxas de exemplo e **não são recomendação de investimento**.

---

## Formulário escolhido

**Formulário de cadastro** (`cadastro.html`), com os campos e-mail, usuário, senha e confirmação de senha.

Validações implementadas:
---
- todos os campos obrigatórios;
> Aviso: quando nao a o preenchimento de todos os campos no formulario
---
- senha e confirmação precisam ser iguais;
> Aviso: quando a senha e a senha de confirmação nao sao iguais
---
- não permite usuário nem e-mail já cadastrados;
> Aviso: quando o ususario ou o e-mail ja foram cadastrados
---
- mensagens de erro e de sucesso em caixas coloridas (vermelha e verde);
> Aviso: quando a operaçao e bem sucedida ou mal sucedida
---
- botão de mostrar e ocultar a senha.
> Aviso: quando é de vontade do usuario visualizar a propia senha
---

O site também tem o **formulário de login** (`login.html`), com os campos de e-mail ou usuário e confirma a senha.

---

## Funcionalidades implementadas

**Acesso**
- Cadastro de usuários e login, com os dados salvos no `localStorage` do navegador.
- Conta de demonstração.
- Botão de sair.

**Mascote animado (o "V" roxo)**
- Os olhos seguem o mouse e piscam de vez em quando.
- Mostra um exemplo no balão de fala quando o usuário clica em e-mail ou usuário.
- Ao digitar a senha oculta, fecha os olhos e saem gotas.
- Pula de alegria quando o cadastro ou o login dá certo.

**Telas do sistema**
- **Início:** saldo virtual, nível e XP, barra de progresso e a lista de aulas (concluída ou falta concluir).
- **Aprender:** cards de todas as aulas com **barra de pesquisa** por nome. (as aulas abrem em ordem).
- **Simulador:** bolsa fictícia com 4 ativos, preços ao vivo e gráfico, compra e venda e tabela de posições com lucro ou prejuízo.
- **Carteira:** saldo, valor investido, total e **extrato** de todas as movimentações.
- **Configurações:** troca entre tema **escuro e claro** (salvo separadamente para cada usuário) e reinício do progresso.
- **Sobre:** texto de agradecimento e cards dos integrantes com foto redonda, função, Instagram e GitHub.

**Aulas (parte didática + simulação)**
1. **Primeiros passos:** o que é investir, risco e retorno. Simulação de resgate, em que o gráfico sobe com o tempo e pode despencar a qualquer momento.
2. **Juros compostos:** compara guardar sem render, juros simples e juros compostos em um gráfico animado, com uma pergunta final.
3. **Poupança vs. renda fixa:** compara poupança, CDB e Tesouro Selic, com imposto de renda e inflação, e uma pergunta final.

**Progresso e dados**
- Saldo, XP, aulas concluídas, posições e extrato ficam salvos por usuário no `localStorage`.
- Cada movimento de dinheiro (aula ou simulador) vira uma linha do extrato.

**Interface e experiência**
- Menu lateral igual em todas as telas, com rodapé em todas as páginas.
- Transição suave entre páginas.
- Cursor personalizado com rastro e efeito de clique.
- Layout responsivo.
