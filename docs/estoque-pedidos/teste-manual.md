# Pedidos com estoque baixo

Execute somente em ambiente de teste, depois de aplicar a alteração de banco aprovada separadamente.

1. Selecione um produto com estoque zero para o caixa e inicie o dia. Confira o aviso de estoque e crie um pedido pela loja e outro pelo balcão.
2. Crie um pedido cuja quantidade ultrapasse o estoque e edite outro para ultrapassar o saldo. Confira o saldo negativo e o total dos pedidos.
3. Cancele um pedido parcialmente reservado e outro sem reserva. Confira que o saldo retorna pela quantidade total cancelada, sem duplicar lotes.
4. Entregue um pedido com saldo insuficiente e registre uma reposição. Confira as movimentações, o saldo e a disponibilidade dos lotes.
5. Repita com pedidos simultâneos e recarregue a loja. Confira que o carrinho não perde itens por falta de estoque e que não há reserva duplicada.
