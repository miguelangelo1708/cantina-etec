-- migracao_imagem_pratos.sql
--
-- O front (tela "Gerenciar Pratos") já tinha um campo de URL de imagem
-- por prato, mas a tabela `pratos` não tinha coluna pra isso. Rode este
-- script uma vez no banco para adicionar.

ALTER TABLE `pratos`
  ADD COLUMN `imagem_url` VARCHAR(500) NULL
  AFTER `categoria`;
