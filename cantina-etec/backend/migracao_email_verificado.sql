-- migracao_email_verificado.sql
--
-- O código do backend (routes/auth.js e routes/admin.js) já lia e
-- gravava na coluna `alunos.email_verificado`, mas essa coluna nunca
-- foi criada na tabela `alunos` do banco. Isso quebrava:
--   - a confirmação de email (rota GET /confirmar)
--   - a listagem de alunos no painel admin (GET /admin/alunos)
--
-- Rode este script uma vez no banco de dados para corrigir.

ALTER TABLE `alunos`
  ADD COLUMN `email_verificado` TINYINT(1) NOT NULL DEFAULT 0
  AFTER `status`;
