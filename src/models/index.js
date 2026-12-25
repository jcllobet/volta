// Written by tools/catalogue.mjs. Do not edit.
import * as m0 from './aerobus.js';
import * as m1 from './ajuntament_bcn.js';
import * as m2 from './ambulance.js';
import * as m3 from './ambulance_bcn.js';
import * as m4 from './aparcabicis.js';
import * as m5 from './arc_de_triomf.js';
import * as m6 from './arenes_bcn.js';
import * as m7 from './armari.js';
import * as m8 from './banc_fanal.js';
import * as m9 from './banc_fusta.js';
import * as m10 from './barcelona_head.js';
import * as m11 from './beefeater.js';
import * as m12 from './belisha_beacon.js';
import * as m13 from './bellesguard.js';
import * as m14 from './bicing_bike.js';
import * as m15 from './bicing_dock.js';
import * as m16 from './bicing_totem.js';
import * as m17 from './bin_bags.js';
import * as m18 from './bin_lorry.js';
import * as m19 from './birch_tree.js';
import * as m20 from './bobby.js';
import * as m21 from './bollard.js';
import * as m22 from './boris_bike.js';
import * as m23 from './bowler_hat.js';
import * as m24 from './box_ball.js';
import * as m25 from './british_saloon.js';
import * as m26 from './british_van.js';
import * as m27 from './bunkers_carmel.js';
import * as m28 from './bus_stop.js';
import * as m29 from './bus_turistic.js';
import * as m30 from './busker.js';
import * as m31 from './bustia.js';
import * as m32 from './cadira.js';
import * as m33 from './cafe_set.js';
import * as m34 from './caganer.js';
import * as m35 from './caixaforum.js';
import * as m36 from './camel_bench.js';
import * as m37 from './camp_nou.js';
import * as m38 from './car_electric.js';
import * as m39 from './car_grand.js';
import * as m40 from './car_hatch.js';
import * as m41 from './car_saloon.js';
import * as m42 from './car_small.js';
import * as m43 from './car_suv.js';
import * as m44 from './cargo_bike.js';
import * as m45 from './carregador.js';
import * as m46 from './casa_amatller.js';
import * as m47 from './casa_batllo.js';
import * as m48 from './casa_fuster.js';
import * as m49 from './casa_les_altures.js';
import * as m50 from './casa_lleo_morera.js';
import * as m51 from './casa_mila.js';
import * as m52 from './casa_terrades.js';
import * as m53 from './casa_vicens.js';
import * as m54 from './cascada_ciutadella.js';
import * as m55 from './castell_montjuic.js';
import * as m56 from './castell_sash.js';
import * as m57 from './catedral_barcelona.js';
import * as m58 from './cava_bucket.js';
import * as m59 from './chelsea_pensioner.js';
import * as m60 from './cherry_tree.js';
import * as m61 from './clipped_tree.js';
import * as m62 from './coca_sant_joan.js';
import * as m63 from './colom.js';
import * as m64 from './contenidors.js';
import * as m65 from './corgi.js';
import * as m66 from './correus.js';
import * as m67 from './corte_ingles.js';
import * as m68 from './cosmocaixa.js';
import * as m69 from './cream_tea.js';
import * as m70 from './cypress.js';
import * as m71 from './delivery_moped.js';
import * as m72 from './disseny_hub.js';
import * as m73 from './dock_point.js';
import * as m74 from './dock_terminal.js';
import * as m75 from './dog_podenco.js';
import * as m76 from './dog_terrier.js';
import * as m77 from './dolphin_lamp.js';
import * as m78 from './drassanes.js';
import * as m79 from './duana_vella.js';
import * as m80 from './edward_post_box.js';
import * as m81 from './encants_bcn.js';
import * as m82 from './ensaimada.js';
import * as m83 from './estacio_franca.js';
import * as m84 from './estacio_sants.js';
import * as m85 from './estadi_olimpic.js';
import * as m86 from './estel_ferit.js';
import * as m87 from './fabra_i_coats.js';
import * as m88 from './fallen_leaves.js';
import * as m89 from './fanal_antic.js';
import * as m90 from './fanal_eixample.js';
import * as m91 from './fire_engine.js';
import * as m92 from './fish_and_chips.js';
import * as m93 from './fish_crate.js';
import * as m94 from './flower_bed.js';
import * as m95 from './flower_stall.js';
import * as m96 from './font_canaletes.js';
import * as m97 from './font_espanya.js';
import * as m98 from './font_ferro.js';
import * as m99 from './font_magica.js';
import * as m100 from './forum_building.js';
import * as m101 from './fruit_stall.js';
import * as m102 from './fundacio_miro.js';
import * as m103 from './giant_hand.js';
import * as m104 from './golden_bell.js';
import * as m105 from './gran_teatre_liceu.js';
import * as m106 from './guardia_urbana.js';
import * as m107 from './gull.js';
import * as m108 from './gutter_litter.js';
import * as m109 from './hanging_basket.js';
import * as m110 from './harbour_boat.js';
import * as m111 from './hedge.js';
import * as m112 from './hire_cyclist.js';
import * as m113 from './holly_tree.js';
import * as m114 from './holm_oak.js';
import * as m115 from './hospital_sant_pau.js';
import * as m116 from './hospital_vall_hebron.js';
import * as m117 from './hotel_arts.js';
import * as m118 from './hotel_w.js';
import * as m119 from './human_statue.js';
import * as m120 from './illa_diagonal.js';
import * as m121 from './ivy_wall.js';
import * as m122 from './jacaranda.js';
import * as m123 from './jardinera.js';
import * as m124 from './k2.js';
import * as m125 from './k6.js';
import * as m126 from './kings_guard.js';
import * as m127 from './la_monumental.js';
import * as m128 from './laberint_horta.js';
import * as m129 from './leaf_drift.js';
import * as m130 from './life_guard.js';
import * as m131 from './lime_tree.js';
import * as m132 from './litter_bin.js';
import * as m133 from './mercat_boqueria.js';
import * as m134 from './mercat_born.js';
import * as m135 from './mercat_santa_caterina.js';
import * as m136 from './metro_entrada.js';
import * as m137 from './mini.js';
import * as m138 from './modern_bus.js';
import * as m139 from './monestir_pedralbes.js';
import * as m140 from './monk_parakeet.js';
import * as m141 from './moto_parked.js';
import * as m142 from './moto_scooter.js';
import * as m143 from './narrowboat.js';
import * as m144 from './nettle_tree.js';
import * as m145 from './news_stand.js';
import * as m146 from './obelisc_diagonal.js';
import * as m147 from './old_town_cat.js';
import * as m148 from './oleander.js';
import * as m149 from './orange_tree.js';
import * as m150 from './orange_tub.js';
import * as m151 from './paella.js';
import * as m152 from './pagoda_tree.js';
import * as m153 from './palau_generalitat.js';
import * as m154 from './palau_musica.js';
import * as m155 from './palau_nacional.js';
import * as m156 from './palau_pedralbes.js';
import * as m157 from './palau_sant_jordi.js';
import * as m158 from './palm.js';
import * as m159 from './paperera.js';
import * as m160 from './parada_bus.js';
import * as m161 from './parc_espanya_industrial.js';
import * as m162 from './park_bench.js';
import * as m163 from './park_guell.js';
import * as m164 from './park_tree.js';
import * as m165 from './parked_motorbike.js';
import * as m166 from './parked_scooter.js';
import * as m167 from './parquimetre.js';
import * as m168 from './patinet.js';
import * as m169 from './pavello_mies.js';
import * as m170 from './pavellons_guell.js';
import * as m171 from './ped_city.js';
import * as m172 from './ped_man.js';
import * as m173 from './ped_woman.js';
import * as m174 from './ped_young.js';
import * as m175 from './pedicab.js';
import * as m176 from './peix_gehry.js';
import * as m177 from './pelican.js';
import * as m178 from './pigeon.js';
import * as m179 from './pillar_box.js';
import * as m180 from './pilona.js';
import * as m181 from './pittosporum.js';
import * as m182 from './placa_catalunya.js';
import * as m183 from './placa_fotovoltaica.js';
import * as m184 from './placa_reial_font.js';
import * as m185 from './plan_tube.js';
import * as m186 from './plane_tree.js';
import * as m187 from './planter.js';
import * as m188 from './poble_espanyol.js';
import * as m189 from './police_car.js';
import * as m190 from './pont_bac_de_roda.js';
import * as m191 from './pont_del_bisbe.js';
import * as m192 from './pont_vallcarca.js';
import * as m193 from './poplar.js';
import * as m194 from './pub_front.js';
import * as m195 from './quiosc.js';
import * as m196 from './quiosc_once.js';
import * as m197 from './rambla_de_mar.js';
import * as m198 from './raven.js';
import * as m199 from './red_fox.js';
import * as m200 from './river_bus.js';
import * as m201 from './road_works.js';
import * as m202 from './rose_and_book.js';
import * as m203 from './routemaster.js';
import * as m204 from './royal_crown.js';
import * as m205 from './sagrada_familia.js';
import * as m206 from './sailing_barge.js';
import * as m207 from './sailing_boat.js';
import * as m208 from './sant_andreu_palomar.js';
import * as m209 from './santa_maria_del_mar.js';
import * as m210 from './santa_maria_del_pi.js';
import * as m211 from './sardana_ring.js';
import * as m212 from './scaffold.js';
import * as m213 from './semafor.js';
import * as m214 from './sentry_box.js';
import * as m215 from './senyal.js';
import * as m216 from './shrub.js';
import * as m217 from './skip.js';
import * as m218 from './squirrel.js';
import * as m219 from './steam_vent.js';
import * as m220 from './stone_pine.js';
import * as m221 from './street_guitarist.js';
import * as m222 from './street_lamp.js';
import * as m223 from './swan.js';
import * as m224 from './tanca_obra.js';
import * as m225 from './taxi_bcn.js';
import * as m226 from './taxi_classic.js';
import * as m227 from './taxi_electric.js';
import * as m228 from './teapot.js';
import * as m229 from './telefonica_bcn.js';
import * as m230 from './terrassa.js';
import * as m231 from './tibidabo_parc.js';
import * as m232 from './tibidabo_temple.js';
import * as m233 from './tipuana.js';
import * as m234 from './tmb_bus.js';
import * as m235 from './tmb_bus_long.js';
import * as m236 from './torre_aigues_dos_rius.js';
import * as m237 from './torre_calatrava.js';
import * as m238 from './torre_collserola.js';
import * as m239 from './torre_glories.js';
import * as m240 from './torre_jaume_i.js';
import * as m241 from './torre_mapfre.js';
import * as m242 from './torre_sant_sebastia.js';
import * as m243 from './torres_colon.js';
import * as m244 from './torres_trade.js';
import * as m245 from './torres_venecianes.js';
import * as m246 from './tourist.js';
import * as m247 from './trafalgar_lamp.js';
import * as m248 from './traffic_light.js';
import * as m249 from './tree_pit.js';
import * as m250 from './tube_entrance.js';
import * as m251 from './universitat_bcn.js';
import * as m252 from './van_white_bcn.js';
import * as m253 from './vermouth_tray.js';
import * as m254 from './violin_case.js';
import * as m255 from './white_van.js';
import * as m256 from './willow.js';
import * as m257 from './window_box.js';
import * as m258 from './yellow_legged_gull.js';
export const CAT = { aerobus: m0, ajuntament_bcn: m1, ambulance: m2, ambulance_bcn: m3, aparcabicis: m4, arc_de_triomf: m5, arenes_bcn: m6, armari: m7, banc_fanal: m8, banc_fusta: m9, barcelona_head: m10, beefeater: m11, belisha_beacon: m12, bellesguard: m13, bicing_bike: m14, bicing_dock: m15, bicing_totem: m16, bin_bags: m17, bin_lorry: m18, birch_tree: m19, bobby: m20, bollard: m21, boris_bike: m22, bowler_hat: m23, box_ball: m24, british_saloon: m25, british_van: m26, bunkers_carmel: m27, bus_stop: m28, bus_turistic: m29, busker: m30, bustia: m31, cadira: m32, cafe_set: m33, caganer: m34, caixaforum: m35, camel_bench: m36, camp_nou: m37, car_electric: m38, car_grand: m39, car_hatch: m40, car_saloon: m41, car_small: m42, car_suv: m43, cargo_bike: m44, carregador: m45, casa_amatller: m46, casa_batllo: m47, casa_fuster: m48, casa_les_altures: m49, casa_lleo_morera: m50, casa_mila: m51, casa_terrades: m52, casa_vicens: m53, cascada_ciutadella: m54, castell_montjuic: m55, castell_sash: m56, catedral_barcelona: m57, cava_bucket: m58, chelsea_pensioner: m59, cherry_tree: m60, clipped_tree: m61, coca_sant_joan: m62, colom: m63, contenidors: m64, corgi: m65, correus: m66, corte_ingles: m67, cosmocaixa: m68, cream_tea: m69, cypress: m70, delivery_moped: m71, disseny_hub: m72, dock_point: m73, dock_terminal: m74, dog_podenco: m75, dog_terrier: m76, dolphin_lamp: m77, drassanes: m78, duana_vella: m79, edward_post_box: m80, encants_bcn: m81, ensaimada: m82, estacio_franca: m83, estacio_sants: m84, estadi_olimpic: m85, estel_ferit: m86, fabra_i_coats: m87, fallen_leaves: m88, fanal_antic: m89, fanal_eixample: m90, fire_engine: m91, fish_and_chips: m92, fish_crate: m93, flower_bed: m94, flower_stall: m95, font_canaletes: m96, font_espanya: m97, font_ferro: m98, font_magica: m99, forum_building: m100, fruit_stall: m101, fundacio_miro: m102, giant_hand: m103, golden_bell: m104, gran_teatre_liceu: m105, guardia_urbana: m106, gull: m107, gutter_litter: m108, hanging_basket: m109, harbour_boat: m110, hedge: m111, hire_cyclist: m112, holly_tree: m113, holm_oak: m114, hospital_sant_pau: m115, hospital_vall_hebron: m116, hotel_arts: m117, hotel_w: m118, human_statue: m119, illa_diagonal: m120, ivy_wall: m121, jacaranda: m122, jardinera: m123, k2: m124, k6: m125, kings_guard: m126, la_monumental: m127, laberint_horta: m128, leaf_drift: m129, life_guard: m130, lime_tree: m131, litter_bin: m132, mercat_boqueria: m133, mercat_born: m134, mercat_santa_caterina: m135, metro_entrada: m136, mini: m137, modern_bus: m138, monestir_pedralbes: m139, monk_parakeet: m140, moto_parked: m141, moto_scooter: m142, narrowboat: m143, nettle_tree: m144, news_stand: m145, obelisc_diagonal: m146, old_town_cat: m147, oleander: m148, orange_tree: m149, orange_tub: m150, paella: m151, pagoda_tree: m152, palau_generalitat: m153, palau_musica: m154, palau_nacional: m155, palau_pedralbes: m156, palau_sant_jordi: m157, palm: m158, paperera: m159, parada_bus: m160, parc_espanya_industrial: m161, park_bench: m162, park_guell: m163, park_tree: m164, parked_motorbike: m165, parked_scooter: m166, parquimetre: m167, patinet: m168, pavello_mies: m169, pavellons_guell: m170, ped_city: m171, ped_man: m172, ped_woman: m173, ped_young: m174, pedicab: m175, peix_gehry: m176, pelican: m177, pigeon: m178, pillar_box: m179, pilona: m180, pittosporum: m181, placa_catalunya: m182, placa_fotovoltaica: m183, placa_reial_font: m184, plan_tube: m185, plane_tree: m186, planter: m187, poble_espanyol: m188, police_car: m189, pont_bac_de_roda: m190, pont_del_bisbe: m191, pont_vallcarca: m192, poplar: m193, pub_front: m194, quiosc: m195, quiosc_once: m196, rambla_de_mar: m197, raven: m198, red_fox: m199, river_bus: m200, road_works: m201, rose_and_book: m202, routemaster: m203, royal_crown: m204, sagrada_familia: m205, sailing_barge: m206, sailing_boat: m207, sant_andreu_palomar: m208, santa_maria_del_mar: m209, santa_maria_del_pi: m210, sardana_ring: m211, scaffold: m212, semafor: m213, sentry_box: m214, senyal: m215, shrub: m216, skip: m217, squirrel: m218, steam_vent: m219, stone_pine: m220, street_guitarist: m221, street_lamp: m222, swan: m223, tanca_obra: m224, taxi_bcn: m225, taxi_classic: m226, taxi_electric: m227, teapot: m228, telefonica_bcn: m229, terrassa: m230, tibidabo_parc: m231, tibidabo_temple: m232, tipuana: m233, tmb_bus: m234, tmb_bus_long: m235, torre_aigues_dos_rius: m236, torre_calatrava: m237, torre_collserola: m238, torre_glories: m239, torre_jaume_i: m240, torre_mapfre: m241, torre_sant_sebastia: m242, torres_colon: m243, torres_trade: m244, torres_venecianes: m245, tourist: m246, trafalgar_lamp: m247, traffic_light: m248, tree_pit: m249, tube_entrance: m250, universitat_bcn: m251, van_white_bcn: m252, vermouth_tray: m253, violin_case: m254, white_van: m255, willow: m256, window_box: m257, yellow_legged_gull: m258 };
export const CREDITS = [
 {
  "id": "british_saloon",
  "name": "British Compact '67 - Low poly model",
  "by": "Daniel Zhabotinsky",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/1269720ec7b84c899eac77c1d325141e",
  "changed": "lengthened into a saloon with a boot, mirrored to right-hand drive, recoloured, badges and rally lamps removed, new grille, wheels and number plates",
  "usedBy": [
   "british_saloon"
  ]
 },
 {
  "id": "british_van",
  "name": "British van - Low poly model",
  "by": "Daniel Zhabotinsky",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/1c9a72bc6c77450194ad55c4b7ff7b5b",
  "changed": "repainted, shortened, new wheels, lamps and trim",
  "usedBy": [
   "british_van"
  ]
 },
 {
  "id": "camel_bench",
  "name": "Victoria Embankment Camel Bench",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/ec4cc34bee7242fb8b660e147b952bee",
  "changed": "cut into parts, thinned, timber slats rebuilt, camel end mirrored",
  "usedBy": [
   "camel_bench"
  ]
 },
 {
  "id": "camel_bench_base",
  "name": "Victoria Embankment Camel Bench",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/ec4cc34bee7242fb8b660e147b952bee",
  "changed": "cut into parts, thinned, timber slats rebuilt, camel end mirrored",
  "usedBy": [
   "camel_bench"
  ]
 },
 {
  "id": "camel_bench_far",
  "name": "Victoria Embankment Camel Bench",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/ec4cc34bee7242fb8b660e147b952bee",
  "changed": "cut into parts, thinned, timber slats rebuilt, camel end mirrored",
  "usedBy": [
   "camel_bench"
  ]
 },
 {
  "id": "camel_bench_mid",
  "name": "Victoria Embankment Camel Bench",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/ec4cc34bee7242fb8b660e147b952bee",
  "changed": "cut into parts, thinned, timber slats rebuilt, camel end mirrored",
  "usedBy": [
   "camel_bench"
  ]
 },
 {
  "id": "edward_post_box",
  "name": "Edward VII Post Box",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/0c19bbe155ac495f8a3f26c6f4d7e174",
  "changed": "stood upright, thinned, its texture repacked, slots and notices remade",
  "usedBy": [
   "edward_post_box"
  ]
 },
 {
  "id": "edward_post_box_far",
  "name": "Edward VII Post Box",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/0c19bbe155ac495f8a3f26c6f4d7e174",
  "changed": "stood upright, thinned and its texture repacked",
  "usedBy": [
   "edward_post_box"
  ]
 },
 {
  "id": "env-icgc",
  "name": "LiDAR Territorial (laser scan of Catalonia, 2021 to 2023)",
  "by": "Institut Cartogràfic i Geològic de Catalunya (ICGC)",
  "licence": "CC BY 4.0",
  "url": "https://datacloud.icgc.cat/datacloud/lidar-territorial/",
  "changed": "used to measure the monuments; no points are shipped",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "mini",
  "name": "British compact car - Low poly model",
  "by": "Daniel Zhabotinsky",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/f1e9c43c61bb492a9b15d84f9a16c0f7",
  "changed": "recoloured, maker badge removed, split into paint, chrome, glass and wheels, new lamps, number plates and driver",
  "usedBy": [
   "mini"
  ]
 },
 {
  "id": "mini_far",
  "name": "British compact car - Low poly model",
  "by": "Daniel Zhabotinsky",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/f1e9c43c61bb492a9b15d84f9a16c0f7",
  "changed": "recoloured, maker badge removed, split into paint, chrome, glass and wheels, new lamps, number plates and driver, thinned",
  "usedBy": [
   "mini"
  ]
 },
 {
  "id": "police_car",
  "name": "Generic passenger car pack",
  "by": "Comrade1280",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5",
  "changed": "estate car: resized, repainted in police livery, with lights and equipment added",
  "usedBy": [
   "police_car"
  ]
 },
 {
  "id": "sky-golden",
  "name": "Qwantani Sunset (Pure Sky)",
  "by": "Greg Zaal and Jarod Guest",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/qwantani_sunset_puresky",
  "changed": "kept the sky half, raised the sun by three degrees, warmed, brightest parts held back and the sun itself smoothed away, saved as a small picture",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "sky-morning",
  "name": "Syferfontein 18d Clear (Pure Sky)",
  "by": "Greg Zaal and Jarod Guest",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/syferfontein_18d_clear_puresky",
  "changed": "kept the sky half, raised the sun by two degrees, warmed a little, brightest parts held back and the sun itself smoothed away, saved as a small picture",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "sky-night",
  "name": "Kloppenheim 07 (Pure Sky)",
  "by": "Greg Zaal and Jarod Guest",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/kloppenheim_07_puresky",
  "changed": "kept the sky half, coloured cooler, darkened, brightest parts held back, saved as a small picture",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "sky-noon",
  "name": "Kloofendal 43d Clear (Pure Sky)",
  "by": "Greg Zaal",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/kloofendal_43d_clear_puresky",
  "changed": "kept the sky half, raised the sun to a midday height, colours a little stronger, brightest parts held back and the sun itself smoothed away, saved as a small picture",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "sky-rain",
  "name": "Overcast Soil (Pure Sky)",
  "by": "Jarod Guest and Sergej Majboroda",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/overcast_soil_puresky",
  "changed": "kept the sky half, colours muted, darkened to match the rain, saved as a small picture",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "trafalgar_lamp",
  "name": "Trafalgar Square Street Lamp",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/e50a861d8838458e92372f09d0ec2919",
  "changed": "column only: cut out, straightened, thinned and its texture repacked; arms and lanterns remodelled by hand",
  "usedBy": [
   "trafalgar_lamp"
  ]
 },
 {
  "id": "trafalgar_lamp_far",
  "name": "Trafalgar Square Street Lamp",
  "by": "artfletch",
  "licence": "CC BY 4.0",
  "url": "https://sketchfab.com/3d-models/e50a861d8838458e92372f09d0ec2919",
  "changed": "column only: cut out, straightened, thinned and its texture repacked; arms and lanterns remodelled by hand",
  "usedBy": [
   "trafalgar_lamp"
  ]
 },
 {
  "id": "tx-asphalt-02",
  "name": "Asphalt 02",
  "by": "Rob Tuytel",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/asphalt_02",
  "changed": "pieces without cracks laid over each other into a seamless 4 m road surface, turned greyer; also the grit between the paving slabs",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-bark-platanus",
  "name": "Bark Platanus",
  "by": "Dimitrios Savva",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/bark_platanus",
  "changed": "recoloured with pale and dark patches for the distant plane trees",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-concrete-pavement",
  "name": "Concrete Pavement",
  "by": "Charlotte Baglioni",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/concrete_pavement",
  "changed": "single slabs cut out, recoloured and laid among the flagstones",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-grass004",
  "name": "Grass 004",
  "by": "ambientCG (Lennart Demes)",
  "licence": "CC0",
  "url": "https://ambientcg.com/a/Grass004",
  "changed": "pieces laid over each other into a seamless 2 m lawn, colour adjusted",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-medieval-blocks-03",
  "name": "Medieval Blocks 03",
  "by": "Rob Tuytel",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/medieval_blocks_03",
  "changed": "weathering of single blocks used faintly on the Portland stone",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-people",
  "name": "MakeHuman base mesh, body and face targets, and rig weights (MPFB2)",
  "by": "the MakeHuman community",
  "licence": "CC0",
  "url": "https://github.com/makehumancommunity/mpfb2",
  "changed": "26 bodies shaped from the targets, posed and thinned; all clothes, hair, skin and colours are made by our own code",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-red-sandstone-pavement",
  "name": "Red Sandstone Pavement",
  "by": "Amal Kumar",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/red_sandstone_pavement",
  "changed": "single slabs cut out, recoloured as York stone and laid in a new pattern of flagstones",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-sandstone-blocks-08",
  "name": "Sandstone Blocks 08",
  "by": "Rob Tuytel",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/sandstone_blocks_08",
  "changed": "single blocks cut out, colour removed, laid again as Portland stone",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-stadium-limestone-gravel-floor",
  "name": "Stadium Limestone Gravel Floor",
  "by": "Dimitrios Savva",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/stadium_limestone_gravel_floor",
  "changed": "evened out and recoloured for the park paths",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-stone-pavers",
  "name": "Stone Pavers",
  "by": "Amal Kumar",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/stone_pavers",
  "changed": "single slabs cut out, recoloured and laid among the flagstones",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-stone-tile-wall",
  "name": "Stone Tile Wall",
  "by": "Charlotte Baglioni",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/stone_tile_wall",
  "changed": "single tiles cut out, enlarged, colour removed, laid again as Portland stone",
  "usedBy": [
   "photograph"
  ]
 },
 {
  "id": "tx-yellow-brick",
  "name": "Yellow Brick",
  "by": "Rob Tuytel",
  "licence": "CC0",
  "url": "https://polyhaven.com/a/yellow_brick",
  "changed": "single bricks cut out and laid again in Flemish bond, most of the colour removed so that each house can tint them",
  "usedBy": [
   "photograph"
  ]
 }
];
