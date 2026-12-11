'use strict';

/**
 * Quedan dos plantillas, tanto para las marcas como para los vehículos:
 *   Marcas:    1 = Subaru (azul) · 2 = Suzuki (roja)
 *   Vehículos: 1 = ficha "Showroom" · 2 = ficha "Editorial" (los colores salen de la marca)
 * Las marcas que tenían la 3 pasan a la 1; los vehículos con la 3 o la 4 toman la de su marca.
 */
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.sequelize.query('UPDATE marcas SET plantilla = 1 WHERE plantilla IS NULL OR plantilla NOT IN (1, 2)');
    await queryInterface.sequelize.query(`
      UPDATE vehiculos v
         SET plantilla = COALESCE((SELECT m.plantilla FROM marcas m WHERE m.id = v."marcaId"), 1)
       WHERE v.plantilla IS NULL OR v.plantilla NOT IN (1, 2)
    `);
  },

  // No se puede saber qué plantilla vieja tenía cada uno: la vuelta atrás no cambia nada.
  down: async () => {},
};
