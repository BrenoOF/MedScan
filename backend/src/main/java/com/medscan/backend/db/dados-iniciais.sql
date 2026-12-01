SET NAMES utf8mb4;

DELIMITER $$
BEGIN NOT ATOMIC
    DECLARE funcao_paciente_id BIGINT;
    DECLARE total_funcoes_paciente INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    IF EXISTS (SELECT 1 FROM nivelacesso WHERE id = 3) THEN
        IF NOT EXISTS (
            SELECT 1
            FROM nivelacesso n
            JOIN funcao f ON f.id = n.funcaoid
            WHERE n.id = 3 AND LOWER(TRIM(f.nome)) = 'paciente'
        ) THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'O nível 3 já existe e não pertence à função Paciente.';
        END IF;
    ELSE
        SELECT COUNT(*), MIN(id)
        INTO total_funcoes_paciente, funcao_paciente_id
        FROM funcao
        WHERE LOWER(TRIM(nome)) = 'paciente';

        IF total_funcoes_paciente > 1 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Há mais de uma função Paciente. Revise os vínculos antes de inicializar o nível 3.';
        ELSEIF total_funcoes_paciente = 0 THEN
            INSERT INTO funcao (nome) VALUES ('Paciente');
            SET funcao_paciente_id = LAST_INSERT_ID();
        END IF;

        INSERT INTO nivelacesso (id, descricao, funcaoid)
        VALUES (3, 'Paciente', funcao_paciente_id);
    END IF;

    COMMIT;
END$$
DELIMITER ;
