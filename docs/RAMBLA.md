# La Rambla, planned 2027 layout

The game shows the finished plan, not the temporary construction layout. The [Ajuntament’s July 2023 executive project](https://barcelona.cat/larambla/sites/default/files/2023-10/Projecte%20Rambla_juliol%202023.pdf) gives the typical section on pages 5–7, the three shared squares on pages 8–10, stone and tree pits on pages 11–13, and the walk to Colom on page 17. See also [La nova Rambla](https://ajuntament.barcelona.cat/ciutatvella/ca/lajuntament/estrategia-i-accio-de-govern/el-pacte-ciutat-vella/eix-espai-public/la-nova-rambla).

`src/rambla/plan.js` measures metres towards the port (`s`) and towards the Gòtic (`t`) from world `(0, 150)`. The points fit the packed walk, street trees and façades. They approximate the plan, not an as-built survey. The centre varies in width. Each side has one 3.5 m traffic lane. The lane rises 4 cm from the centre kerb to the side kerb, giving steps of 12 and 8 cm. At crossings and squares it rises to the pavement. The 2.8 m service strip shares the side walk.

For a bike view towards the port, use these world coordinates and compass headings. The [Pla de l’Os mosaic](https://ajuntament.barcelona.cat/arqueologiabarcelona/mosaics/mosaic/la-rambla-sn/) is a stylised 8 m inset with 10 cm joints.

| View | x | z | Heading |
| --- | ---: | ---: | ---: |
| Canaletes | 6.77 | 165.72 | 154° |
| Moja–Betlem | 142.75 | 441.71 | 156° |
| Approach to Pla de la Boqueria | 252.86 | 616.00 | 147° |
| Mosaic | 267.00 | 637.86 | 147° |
| Approach to Carrer Nou de la Rambla | 378.87 | 811.14 | 147° |
| Pla del Teatre | 448.53 | 909.48 | 144° |
| Looking towards Colom | 599.37 | 1178.05 | 142° |
