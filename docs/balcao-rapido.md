# Balcão rápido: primeira entrega

O controle fica na tela **Caixa e balcão**, durante a preparação ou com o caixa do dia aberto. A frase é processada no aparelho, sem mandar texto, áudio ou foto a um provedor de IA. Use o ditado do teclado para falar. A foto opcional é enviada ao armazenamento de produtos do próprio CEDA quando se confirma o cadastro.

- Caso de aceitação: “Hoje vão ter dez pães grandes ao preço de dez reais cada” gera **Pão grande · 10 un. · R$ 10,00 cada**.
- Sem “cada”, confirme se é o preço de uma unidade ou do lote. Um total que não se divide em centavos não é arredondado.
- Cadastro encontrado é reaproveitado; preço e estoque não são sobrescritos por ditado. Durante a preparação, retirar da seleção não exclui catálogo, estoque nem pedidos.
- Para novos produtos, a função do Supabase registra, em uma transação, cadastro, entrada de estoque e seleção do dia. A foto segue o armazenamento existente. Se a resposta da gravação se perder, o botão reutiliza o ID ao repetir sem editar a frase.
- Preparar o dia e iniciar vendas continuam nos botões do CEDA. O assistente não abre, encerra nem estorna vendas automaticamente.

## Ativação e teste

A opção fica **desativada por padrão**. Em ambiente isolado, aplique a migração `20261206195000_store_quick_entry.sql` e configure `NUXT_PUBLIC_STORE_QUICK_ENTRY_ENABLED=true`. Teste com um usuário de caixa, um membro comum sem permissão e um caixa em preparação. Confira também o saldo e a seleção depois de um erro, de um clique repetido e de dois operadores simultâneos; confira a foto e o ditado em um iPhone antes de habilitar em produção.

Esta versão não reconhece o conteúdo de fotos de cardápios, não transcreve arquivos de áudio, não processa vários itens em uma frase e não faz edição ampla de estoque por voz.
