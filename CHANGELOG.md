# Changelog

## 0.11.0 — 2026-12-30

- O aplicativo responde mais rápido: curtir, salvar mensagem, marcar aviso como lido e guardar preferência mudam na hora e são desfeitos, com aviso, se o envio falhar.
- Todo botão que envia algo mostra que está trabalhando e não aceita toque repetido.
- Os formulários avisam o erro ao lado do campo assim que a pessoa sai dele, e o telefone pode ser digitado em qualquer formato.
- As listas mostram o formato do conteúdo enquanto carregam. As fotos são reduzidas antes do envio.
- Ao pedir visita a uma célula, compartilhar o telefone passa a ser uma escolha da pessoa.

## 0.10.2 — 2026-12-28

- Os avisos do Início ficam empilhados, com um toque para ver todos, e ocupam menos espaço no celular.

## 0.10.1 — 2026-12-28

- O aplicativo usa só o tema Padrão, também para quem tinha escolhido outro. O modo claro e escuro continua.

## 0.10.0 — 2026-12-28

- A janela de instalar o aplicativo ganha um tutorial animado, com os passos no iPhone e no Android. Ela abre no aparelho da pessoa e acompanha a versão do Safari.

## 0.9.0 — 2026-12-28

- Os encontros semanais das células aparecem em Eventos, com cor própria, a partir da volta das férias, em 11/02/2027. Entram as células ativas com dia e horário preenchidos.

## 0.8.1 — 2026-12-28

- Em Eventos, os dias com encontro ganham a cor do tipo no calendário, e os encontros aparecem em grade de 2 ou 3 colunas em telas maiores.

## 0.8.0 — 2026-12-28

- O menu do membro ganha **Escola de Crescimento**, com a página das matrículas e o caminho para a inscrição.

## 0.7.0 — 2026-12-28

- Ao abrir o aplicativo e trocar de página, a logo aparece grande e encolhe até o topo quando termina de carregar.

## 0.6.2 — 2026-12-27

- A tela de carregamento usa a logo original da CEDA, com o coração pulsando e a chama em movimento.

## 0.6.1 — 2026-12-27

- Página inicial, Início e Horários de Culto avisam que não haverá culto no domingo, 03/01/2027. O aviso some sozinho depois dessa data.
- Início avisa que os livros “A Guerra do Coração”, de Leandro Schubert, já chegaram.
- Início mostra o horário do Culto de Celebração em Próximos encontros e, como Horários de Culto, leva às transmissões no YouTube.

## 0.6.0 — 2026-12-23

- A gestão inicia o cadastro de alguém e envia um link pessoal, de uso único e válido por 7 dias, para a pessoa completar os dados e criar a senha. Ela já entra aprovada.
- Em Minha família, o convite passa a ser pessoal e já abre com os dados preenchidos; esse cadastro espera a aprovação da gestão.
- Perfil permite trocar o e-mail de acesso, com a senha atual. A gestão troca na hora; os membros confirmam pelo e-mail novo.
- Depende da migração `20261223230000_member_drafts.sql`. Sem ela, o convite da família continua usando o link geral.

## 0.5.0 — 2026-12-23

- Página inicial com a frase da igreja, "Onde a Fé se torna Amor", e o Culto de Celebração aos domingos, às 19h, mesmo sem programação publicada.
- Social e Sobre Nós reúnem os perfis oficiais dos ministérios no Instagram; Social também leva à área de cada um no aplicativo.
- Contato e Social têm o link com todos os canais da igreja, e Social leva à gravação do Culto de Natal de 2026.
- Células mostram o aviso de férias até 11/02/2027, e o pedido de visita só aceita datas a partir do retorno.
- A gestão cadastra e edita grupos e ministérios, com descrição e liderança, em Grupos e ministérios.
- Ícone da aba do navegador redondo, com o símbolo maior.
- Início avisa das matrículas abertas da Escola de Crescimento, com inscrição pelo link oficial da igreja.

## 0.4.0 — 2026-12-23

- Convite por link em Pessoas pode ser permanente ou temporário, com data e hora para expirar.
- No computador, o botão **Novo membro** fica ao lado de Filtros; no celular, continua flutuante.
- Avisos explicativos podem ser fechados ou marcados com "Não mostrar novamente"; mensagens de retorno também fecham.
- O aplicativo procura versão nova ao voltar para a tela e a cada cinco minutos, sem depender de recarregar.

## 0.3.1 — 2026-12-23

- Avisos sem estilo definido deixam de aparecer com fundo branco ou cor sólida no tema escuro.
- O cartão "Instalar aplicativo" do Perfil aparece só no celular.
- Tema Essencial em branco e laranja no claro e preto e laranja no escuro, sem os tons de vinho e marrom.

## 0.3.0 — 2026-12-23

- Pessoas ganhou o botão **Novo membro**: cadastrar com senha provisória ou enviar o link de autocadastro (copiar, compartilhar ou QR Code).
- Quem se cadastra pelo link espera a aprovação da gestão, com aviso no painel e bloqueio também no banco e nos arquivos.
- Perfil permite trocar a senha.
- Estoque: a quantidade inicial informada no cadastro do produto volta a ser registrada.
- Relatórios usam o dia de São Paulo (vendas após as 21h caíam no dia errado) e uma falha momentânea de conexão não desativa mais o caixa.
- Agenda administrativa mostra os eventos mais recentes; página de erro em português; páginas indicam o manifesto do aplicativo instalado.
- Migração `20261223203000_member_approvals`: aplicar antes de publicar. Contas existentes continuam liberadas.

## 0.2.3 — 2026-10-18

- Menu mobile refeito em tela cheia com grade de três colunas, busca e botão de fechar sempre acessíveis e rolagem vertical apenas na lista.
- Atalhos da barra inferior também aparecem no menu completo, com uma seção de conta e ações de administração e saída sem rótulos cortados.
- Recentes compactos excluem a página atual; limpar a busca mantém o campo pronto para digitar. Fechamento, foco do teclado e permissões foram preservados.

Validação: lint, typecheck, build e 295 testes unitários aprovados; menu conferido na versão compilada em 320, 390, 412 e 667 px, temas claro/escuro, perfis de membro/caixa/administrador e simulação de viewport reduzido para teclado. Nenhuma alteração de banco nesta versão.

## 0.2.2 — 2026-10-18

- Caixa e balcão unificados em uma função, com acesso a pagamentos, entregas, estoque e relatórios; contas anteriores continuam compatíveis.
- Endereço oficial da igreja atualizado nas páginas de visita e nos links de localização do mapa.
- A sessão salva é verificada na entrada do site e do aplicativo, com uma tela de carregamento até o perfil e o destino estarem prontos, sem exigir navegação adicional.
- Falhas de verificação mantêm as informações públicas acessíveis e oferecem uma nova tentativa; os fluxos de recuperação de senha continuam independentes.
- O fundo de seleção, hover e foco dos menus acompanha o formato arredondado de cada botão.

Validação: lint, typecheck e build aprovados; 295 testes unitários, 76 assertivas SQL em PostgreSQL isolado e conferência de pagamentos, entregas, estoque e relatórios para os dois perfis antigos em celular e desktop. A API administrativa pareada e a migração `20261018214842_unify_store_operator_role` devem ser publicadas na mesma janela.

## 0.2.1 — 2026-10-18

- Corrigido o espaçamento do ícone no cartão do próximo culto: agora ele aparece em uma linha própria abaixo do selo, no celular e no desktop.

## 0.2.0 — 2026-10-18

- Padronização da interface com Nuxt UI, contraste acessível, controles móveis maiores, busca de navegação e data digitável.
- Recuperação de senha, confirmação de cadastro e retorno à tarefa após autenticar, com mensagens em português.
- Agenda e publicações consultam os registros reais; calendário mensal, filtros, preferências de aviso e exportação para calendário.
- Participação em grupos, mensagens salvas, publicações, curtidas e comentários persistidos por conta.
- Carrinho recuperável durante a sessão, proteção de rascunhos e confirmações para permissões elevadas e entrega de pedidos.
- Estados de erro e carregamento explícitos e proteção contra respostas antigas após trocar de conta.
- Migração `20261018194729_usability_member_actions`: lista privada de mensagens salvas, regras de acesso para interações e leitura pública restrita dos cultos.

Validação: lint, typecheck e build aprovados; 251 testes unitários; 33 assertivas SQL em PostgreSQL isolado; 36 verificações responsivas de páginas públicas. Recuperação por e-mail, dados da recepção, fluxos autenticados completos e experiência em aparelho físico exigem homologação no ambiente apropriado.
