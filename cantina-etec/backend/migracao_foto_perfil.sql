-- migracao_foto_perfil.sql
--
-- Necessária para a nova rota POST /perfil/foto (upload de foto de
-- perfil do aluno). Rode uma vez no banco.

ALTER TABLE `alunos`
  ADD COLUMN `foto_url` VARCHAR(500) NULL
  AFTER `periodo`;
