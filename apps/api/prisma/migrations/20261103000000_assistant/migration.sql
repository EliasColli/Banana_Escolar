-- CreateTable
CREATE TABLE `faq_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pregunta` VARCHAR(300) NOT NULL,
    `respuesta` TEXT NOT NULL,
    `palabras_clave` VARCHAR(300) NULL,
    `orden` INTEGER NOT NULL DEFAULT 0,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `actualizado_en` DATETIME(3) NOT NULL,

    INDEX `idx_faq_activo_orden`(`activo`, `orden`),
    FULLTEXT INDEX `idx_faq_pregunta_palabras`(`pregunta`, `palabras_clave`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- CreateTable
CREATE TABLE `assistant_queries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuario_id` INTEGER NOT NULL,
    `texto_pregunta` VARCHAR(300) NULL,
    `tipo` ENUM('faq', 'report_status', 'no_match') NOT NULL,
    `faq_id` INTEGER NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `idx_assistant_usuario_fecha`(`usuario_id`, `creado_en` DESC),
    INDEX `idx_assistant_tipo_fecha`(`tipo`, `creado_en` DESC),
    INDEX `idx_assistant_faq`(`faq_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- AddForeignKey
ALTER TABLE `assistant_queries` ADD CONSTRAINT `assistant_queries_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `assistant_queries` ADD CONSTRAINT `assistant_queries_faq_id_fkey` FOREIGN KEY (`faq_id`) REFERENCES `faq_entries`(`id`) ON DELETE SET NULL ON UPDATE RESTRICT;
