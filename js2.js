'use strict';
/* BONKSTORM v3.1 — js2: ДАННЫЕ И БАЛАНС (всё тюнится здесь) */
B.DATA = {
  RARITIES: [
    { id: 'common',    name: 'Обычная',     c: '#9fb4c8', w: 62, m: 1 },
    { id: 'rare',      name: 'Редкая',      c: '#3fd9ff', w: 26, m: 1.6 },
    { id: 'epic',      name: 'Эпическая',   c: '#ff3fa4', w: 9,  m: 2.3 },
    { id: 'legendary', name: 'Легендарная', c: '#ffb02e', w: 3,  m: 3.2 },
    { id: 'evolution', name: 'ЭВОЛЮЦИЯ',    c: '#ffd700', w: 0,  m: 5 }
  ],
  HEROES: [
    { id: 'knight', name: 'Бонк-Рыцарь', tag: 'Танк • ближний бой', icon: '🛡️', hp: 130, spd: 205, weapon: 'sword', color: '#ffb02e', color2: '#8fa8c8',
      passiveName: 'Латы', passiveDesc: '+2 брони. Рывок таранит врагов (15 урона).', traits: { armor: 2, dashDmg: 15 } },
    { id: 'mage', name: 'Астральный Маг', tag: 'Маг • урон по площади', icon: '🔮', hp: 85, spd: 215, weapon: 'fireball', color: '#8b5cf6', color2: '#3fd9ff',
      passiveName: 'Поток', passiveDesc: 'Перезарядка −10%, область +10%.', traits: { cd: .9, area: 1.1 } },
    { id: 'archer', name: 'Лучница Ветра', tag: 'Стрелок • криты', icon: '🏹', hp: 95, spd: 235, weapon: 'arrows', color: '#3fae6a', color2: '#ffb02e',
      passiveName: 'Соколиный глаз', passiveDesc: '+10% крит, радиус подбора +25%.', traits: { crit: .10, mag: 1.25 } },
    { id: 'shadow', name: 'Тень', tag: 'Ассасин • скорость', icon: '🥷', hp: 90, spd: 260, weapon: 'daggers', color: '#a855f7', color2: '#c4b5fd',
      passiveName: 'Мираж', passiveDesc: 'Рывок лечит 5 HP. +15% скорость бега.', traits: { dashHeal: 5, spdBonus: .15 } },
    { id: 'engineer', name: 'Инженер', tag: 'Техно • турели', icon: '🔫', hp: 110, spd: 190, weapon: 'turret', color: '#f59e0b', color2: '#fbbf24',
      passiveName: 'Оверклок', passiveDesc: '+25% урона по боссам.', traits: { bossDmg: .25 } },
    { id: 'necro', name: 'Некромант', tag: 'Призыв • миньоны', icon: '🩸', hp: 100, spd: 200, weapon: 'summon', color: '#10b981', color2: '#6ee7b7',
      passiveName: 'Жнец', passiveDesc: 'Убийства дают +1 к макс. HP (до +30).', traits: { vampirism: 1 } }
  ],
  WEAPONS: {
    sword: { name: 'Клинок Бонка', icon: '🗡️', desc: 'Рубящая дуга, отбрасывает врагов.', evoReq: 'dmg', evoName: 'Клинок Тысячи Истин', lv: [
      { cd: .95, dmg: 14, range: 100, arc: 2.0 }, { cd: .88, dmg: 19, range: 110, arc: 2.2 }, { cd: .80, dmg: 26, range: 120, arc: 2.5 },
      { cd: .72, dmg: 34, range: 132, arc: 2.8 }, { cd: .62, dmg: 45, range: 145, arc: 3.1, double: true } ] },
    fireball: { name: 'Огненный шар', icon: '🔥', desc: 'Самонаведение и взрыв по площади.', evoReq: 'area', evoName: 'Солнечная Вспышка', lv: [
      { cd: 1.5, dmg: 24, splash: 60, n: 1, sp: 340 }, { cd: 1.4, dmg: 32, splash: 70 }, { cd: 1.3, dmg: 40, splash: 80, n: 2 },
      { cd: 1.15, dmg: 52, splash: 92 }, { cd: 1.0, dmg: 68, splash: 110, n: 3 } ] },
    arrows: { name: 'Стрелы Ветра', icon: '🏹', desc: 'Быстрые пробивающие стрелы.', evoReq: 'crit', evoName: 'Дождь Артемиды', lv: [
      { cd: .60, dmg: 10, n: 1, pierce: 1, sp: 540 }, { cd: .55, dmg: 13, n: 2 }, { cd: .50, dmg: 17, pierce: 2 },
      { cd: .44, dmg: 22, n: 3 }, { cd: .38, dmg: 29, pierce: 3 } ] },
    orbit: { name: 'Орбитальные клинки', icon: '🌀', desc: 'Клинки вращаются вокруг героя.', evoReq: 'haste', evoName: 'Пила Судьбы', lv: [
      { n: 2, r: 85, dmg: 12, rot: 2.6 }, { n: 2, r: 95, dmg: 17, rot: 2.8 }, { n: 3, r: 105, dmg: 22, rot: 3.0 },
      { n: 3, r: 115, dmg: 30, rot: 3.2 }, { n: 4, r: 128, dmg: 40, rot: 3.5 } ] },
    lightning: { name: 'Цепная молния', icon: '⚡', desc: 'Бьёт и перескакивает по цепочке.', evoReq: 'luck', evoName: 'Гнев Зевса', lv: [
      { cd: 2.3, dmg: 20, chains: 3, range: 280, jump: 190 }, { cd: 2.1, dmg: 28, chains: 4 }, { cd: 1.9, dmg: 38, chains: 5 },
      { cd: 1.7, dmg: 50, chains: 6 }, { cd: 1.5, dmg: 66, chains: 8 } ] },
    frost: { name: 'Ледяная нова', icon: '❄️', desc: 'Волна холода: урон и замедление.', evoReq: 'armor', evoName: 'Абсолютный Ноль', lv: [
      { cd: 4.2, dmg: 10, r: 150, slow: .42, dur: 2 }, { cd: 3.9, dmg: 15, r: 170, slow: .48 }, { cd: 3.6, dmg: 21, r: 190, slow: .54 },
      { cd: 3.2, dmg: 28, r: 215, slow: .60 }, { cd: 2.8, dmg: 38, r: 245, slow: .68 } ] },
    daggers: { name: 'Теневые кинжалы', icon: '🔪', desc: 'Быстрый веер ножей.', evoReq: 'spd', evoName: 'Танец Теней', lv: [
      { cd: .40, dmg: 8, n: 2, sp: 420, spread: .4 }, { cd: .38, dmg: 11, n: 2 }, { cd: .35, dmg: 14, n: 3 },
      { cd: .32, dmg: 18, n: 3 }, { cd: .28, dmg: 24, n: 4 } ] },
    turret: { name: 'Боевая турель', icon: '🔫', desc: 'Ставит турель, она стреляет сама.', evoReq: 'bossDmg', evoName: 'Лазерная Установка', lv: [
      { cd: 4.0, dmg: 12, range: 260, hp: 40, dur: 12, fire: 1.1 }, { cd: 3.8, dmg: 16, hp: 60, fire: 1.0 }, { cd: 3.6, dmg: 22, hp: 90, fire: .9 },
      { cd: 3.4, dmg: 30, hp: 130, fire: .8 }, { cd: 3.2, dmg: 40, hp: 180, fire: .65 } ] },
    summon: { name: 'Призыв скелета', icon: '💀', desc: 'Скелеты сами бегут и бьют врагов.', evoReq: 'vampirism', evoName: 'Армия Мертвых', lv: [
      { cd: 3.0, dmg: 8, hp: 30, dur: 18, max: 2 }, { cd: 2.8, dmg: 12, hp: 45, max: 3 }, { cd: 2.5, dmg: 16, hp: 60, max: 4 },
      { cd: 2.2, dmg: 22, hp: 80, max: 5 }, { cd: 1.8, dmg: 30, hp: 110, max: 6 } ] },
    scythe: { name: 'Коса Жнеца', icon: '🌙', desc: 'Широкий размашистый удар.', evoReq: 'greed', evoName: 'Жатва Душ', lv: [
      { cd: 1.4, dmg: 18, range: 130, arc: 3.0 }, { cd: 1.3, dmg: 24, range: 140 }, { cd: 1.2, dmg: 32, range: 150 },
      { cd: 1.1, dmg: 42, range: 165 }, { cd: 1.0, dmg: 55, range: 180, arc: 4.0, double: true } ] },
    aura: { name: 'Токсичная аура', icon: '☣️', desc: 'Постоянный урон вокруг героя.', evoReq: 'regen', evoName: 'Чумной Шторм', lv: [
      { cd: 1.0, dmg: 5, r: 85 }, { cd: .9, dmg: 7, r: 95 }, { cd: .8, dmg: 10, r: 105 },
      { cd: .7, dmg: 14, r: 118 }, { cd: .6, dmg: 19, r: 132 } ] }
  },
  PASSIVES: [
    { id: 'hp',        n: 'Сердце Титана',     icon: '❤️', base: 20, max: 5, d: v => `+${v} макс. HP (и лечение)` },
    { id: 'dmg',       n: 'Ярость Бонка',      icon: '💪', base: 12, max: 5, d: v => `+${v}% урона всего оружия` },
    { id: 'haste',     n: 'Берсерк-ритм',      icon: '⏱️', base: 7,  max: 5, d: v => `+${v}% скорость атаки` },
    { id: 'spd',       n: 'Сапоги Ветра',      icon: '👟', base: 6,  max: 5, d: v => `+${v}% скорость бега` },
    { id: 'mag',       n: 'Магнит Душ',        icon: '🧲', base: 25, max: 5, d: v => `+${v}% радиус подбора` },
    { id: 'armor',     n: 'Обсидиановая кожа', icon: '🛡️', base: 1,  max: 5, d: v => `+${v} брони` },
    { id: 'crit',      n: 'Точный удар',       icon: '🎯', base: 6,  max: 5, d: v => `+${v}% шанс крита (×2)` },
    { id: 'regen',     n: 'Живая кровь',       icon: '💚', base: 6,  max: 5, d: v => `+${(v / 10).toFixed(1)} HP/сек` },
    { id: 'xp',        n: 'Древняя мудрость',  icon: '📖', base: 10, max: 5, d: v => `+${v}% опыта` },
    { id: 'luck',      n: 'Клевер Хаоса',      icon: '🍀', base: 8,  max: 5, d: v => `+${v}% удачи (редкости)` },
    { id: 'area',      n: 'Расширение',        icon: '💥', base: 10, max: 5, d: v => `+${v}% область атак` },
    { id: 'bossDmg',   n: 'Охотник',           icon: '👹', base: 15, max: 5, d: v => `+${v}% урона боссам` },
    { id: 'greed',     n: 'Жадность',          icon: '💰', base: 20, max: 5, d: v => `+${v}% золота` },
    { id: 'vampirism', n: 'Вампиризм',         icon: '🩸', base: 1,  max: 3, d: v => `+${v} HP за каждое убийство` },
    { id: 'thorns',    n: 'Шипы Возмездия',    icon: '🌵', base: 10, max: 5, d: v => `Отражает ${v} урона атакующему` },
    { id: 'revive',    n: 'Второе дыхание',    icon: '😇', base: 1,  max: 1, d: v => `Один раз спасает от смерти (+50% HP)` }
  ],
  ENEMIES: {
    slime:  { hp: 22, sp: 70,  dmg: 8,  xp: 1, r: 14, gold: .14, mass: 1 },
    imp:    { hp: 13, sp: 150, dmg: 6,  xp: 1, r: 11, gold: .14, mass: .7 },
    brute:  { hp: 95, sp: 46,  dmg: 16, xp: 3, r: 22, gold: .32, mass: 3 },
    shaman: { hp: 34, sp: 58,  dmg: 10, xp: 3, r: 13, gold: .32, mass: 1, shoot: { cd: 2.6, sp: 215 } }
  },
  LOCATIONS: [
    { name: 'Изумрудные Руины', sub: 'Мшистые камни помнят старых богов', icon: '🌿', dur: 150, hpM: 1, dmgM: 1, decor: 'ruins', music: 'f0',
      ground: { base: '#101d15', tile: '#16281c', stone: '#1f3a28', accent: '#4ade80', rune: '#86efac' },
      ecol: { slime: '#4ade80', imp: '#a3e635', brute: '#2f855a', shaman: '#34d399' },
      boss: { name: 'Древний Корень', title: 'Хранитель Руин', hp: 2400, dmg: 18, r: 54, color: '#4ade80', color2: '#a3e635', kind: 'root',
        phases: [ { iv: 3.4, list: ['radial', 'summon'] }, { iv: 2.7, list: ['fan', 'charge', 'radial'] }, { iv: 2.1, list: ['spiral', 'meteors', 'ring'] } ] } },
    { name: 'Пепельные Пустоши', sub: 'Здесь даже камни горят', icon: '🌋', dur: 165, hpM: 1.7, dmgM: 1.45, decor: 'ash', music: 'f1',
      ground: { base: '#1d1114', tile: '#291619', stone: '#3a1d1e', accent: '#fb923c', rune: '#fbbf24' },
      ecol: { slime: '#f87171', imp: '#fb923c', brute: '#b45309', shaman: '#fbbf24' },
      boss: { name: 'Пепельный Титан', title: 'Сердце Вулкана', hp: 4200, dmg: 24, r: 60, color: '#f87171', color2: '#fbbf24', kind: 'titan',
        phases: [ { iv: 3.2, list: ['radial', 'meteors'] }, { iv: 2.6, list: ['fan', 'charge', 'ring'] }, { iv: 2.0, list: ['spiral', 'meteors', 'charge', 'radial'] } ] } },
    { name: 'Ледяной Разлом', sub: 'Тишина, от которой звенит в ушах', icon: '🧊', dur: 180, hpM: 2.6, dmgM: 1.9, decor: 'ice', music: 'f2',
      ground: { base: '#0e1626', tile: '#141f33', stone: '#1b2c47', accent: '#38bdf8', rune: '#7dd3fc' },
      ecol: { slime: '#38bdf8', imp: '#818cf8', brute: '#0ea5e9', shaman: '#a5f3fc' },
      boss: { name: 'Ледяная Королева', title: 'Голос Вечной Зимы', hp: 6400, dmg: 30, r: 52, color: '#38bdf8', color2: '#a5f3fc', kind: 'queen',
        phases: [ { iv: 3.0, list: ['fan', 'blink'] }, { iv: 2.4, list: ['ring', 'nova', 'summon'] }, { iv: 1.9, list: ['spiral', 'fan', 'blink', 'meteors'] } ] } },
    { name: 'Ржавый Механизм', sub: 'Шестерни времени скрипят', icon: '⚙️', dur: 190, hpM: 3.5, dmgM: 2.4, decor: 'tech', music: 'f3',
      ground: { base: '#1c1917', tile: '#292524', stone: '#44403c', accent: '#d97706', rune: '#f59e0b' },
      ecol: { slime: '#a8a29e', imp: '#d97706', brute: '#78350f', shaman: '#fbbf24' },
      boss: { name: 'Главный Инженер', title: 'Архитектор Хаоса', hp: 9000, dmg: 38, r: 58, color: '#d97706', color2: '#fbbf24', kind: 'mech',
        phases: [ { iv: 2.8, list: ['radial', 'summon'] }, { iv: 2.2, list: ['fan', 'charge', 'ring'] }, { iv: 1.8, list: ['spiral', 'meteors', 'blink'] } ] } },
    { name: 'Бездна Теней', sub: 'Свет здесь умирает', icon: '🌑', dur: 200, hpM: 4.5, dmgM: 3.0, decor: 'void', music: 'f4',
      ground: { base: '#0f0720', tile: '#1e1b4b', stone: '#312e81', accent: '#a855f7', rune: '#c084fc' },
      ecol: { slime: '#818cf8', imp: '#a855f7', brute: '#4c1d95', shaman: '#e879f9' },
      boss: { name: 'Пожиратель Света', title: 'Тень Без Дна', hp: 13000, dmg: 45, r: 62, color: '#a855f7', color2: '#e879f9', kind: 'void',
        phases: [ { iv: 2.5, list: ['blink', 'fan'] }, { iv: 2.0, list: ['nova', 'summon', 'ring'] }, { iv: 1.6, list: ['spiral', 'meteors', 'charge', 'blink'] } ] } },
    { name: 'Солнечный Шпиль', sub: 'Финальное испытание', icon: '☀️', dur: 220, hpM: 6.0, dmgM: 4.0, decor: 'spire', music: 'f5',
      ground: { base: '#422006', tile: '#713f12', stone: '#a16207', accent: '#fde047', rune: '#fef08a' },
      ecol: { slime: '#fde047', imp: '#facc15', brute: '#ca8a04', shaman: '#fef9c3' },
      boss: { name: 'Солнечный Бог', title: 'Конец Пути', hp: 20000, dmg: 55, r: 66, color: '#fde047', color2: '#ffffff', kind: 'sun',
        phases: [ { iv: 2.2, list: ['radial', 'fan'] }, { iv: 1.8, list: ['charge', 'ring', 'summon'] }, { iv: 1.4, list: ['spiral', 'meteors', 'blink', 'nova'] } ] } }
  ],
  DIFFS: [
    { n: 'Лёгкий',  icon: '🌿', hp: .75,  dmg: .7,  gold: .8,  spawn: .9 },
    { n: 'Обычный', icon: '⚔️', hp: 1,    dmg: 1,   gold: 1,   spawn: 1 },
    { n: 'Кошмар',  icon: '💀', hp: 1.35, dmg: 1.3, gold: 1.5, spawn: 1.2 }
  ],
  META: [
    { id: 'hp',   n: 'Живучесть',   icon: '❤️', d: '+12 макс. HP за уровень',    max: 5 },
    { id: 'dmg',  n: 'Сила',        icon: '💪', d: '+5% урона за уровень',       max: 5 },
    { id: 'spd',  n: 'Прыть',       icon: '👟', d: '+3% скорость за уровень',    max: 5 },
    { id: 'mag',  n: 'Магнетизм',   icon: '🧲', d: '+15% радиус подбора за ур.', max: 5 },
    { id: 'luck', n: 'Удача',       icon: '🍀', d: '+10% удачи за уровень',      max: 5 },
    { id: 'rer',  n: 'Второй шанс', icon: '🎲', d: '+1 реролл в каждом забеге',  max: 5 }
  ],
  META_COST: l => Math.round(40 * Math.pow(l + 1, 1.7)),
  BAL: {
    xpNeed: l => Math.floor(6 + 4 * l + Math.pow(l, 1.55)),
    enemyCap: 130, gemCap: 260, coinCap: 220, worldR: 1300, arenaR: 520, portalDist: 720,
    elites: [45, 105], minis: [60, 120], waves: [30, 60, 90, 120],
    dashCd: 2.2, dashT: .16, dashSp: 620, playerR: 16, pickupR: 24,
    baseRerolls: 3, weaponSlots: 4, turretCap: 6, minionHardCap: 8,
    shotCap: 420, bulletCap: 600, slashCap: 60, novaCap: 30, zapCap: 40, teleCap: 80, delayCap: 240,
    minWeaponCd: .07
  },
  CHEATS: [
    { id: 'god',        name: 'Бессмертие (God Mode)', desc: 'Урон по вам не проходит' },
    { id: 'x10dmg',     name: 'Урон ×10',              desc: 'Уничтожай всё с одного удара' },
    { id: 'magnet',     name: 'Мега-Магнит',           desc: 'Лут летит со всей карты' },
    { id: 'fastportal', name: 'Быстрый портал',        desc: 'Портал открывается через 5 секунд' },
    { id: 'nocd',       name: 'Без перезарядки',       desc: 'Оружие палит почти без пауз' },
    { id: 'xpgain',     name: 'Опыт ×5',               desc: 'Уровни сыпятся дождём' }
  ],
  DEATH_LINES: [
    'Хаос победил… на этот раз.', 'Сферы опыта рассыпались в пыль…',
    'Даже легенды падают. Вставай!', 'Арена запомнит этот бонк.', 'Не хватило одного рывка…'
  ],
  WIN_LINES: [
    'Корень повержен. Пустоши дышат жаром…', 'Титан остыл. Впереди — вечная зима…',
    'Королева растаяла. Механизм просыпается…', 'Инженер пал. Бездна зовёт…',
    'Тьма рассеялась. Солнце ждёт!', 'Бог пал. Ты — новая легенда!'
  ]
};