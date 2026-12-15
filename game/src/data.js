// The twelve painted scenes. Each theme owns a palette, a cast of objects
// that belong in it, a difference count and a clock: later scenes hide
// more differences in busier pictures with less time to find them.

export const PANEL = { width: 580, height: 512 };

export const LEVELS = [
  {
    name: 'Sunrise Market', place: 'Lantern stalls at dawn',
    sky: ['#ffd98a', '#ff9d76'], ground: '#c65b39', hill: '#e8845c', accent: '#7c2d4e',
    cast: ['stall', 'lantern', 'sun', 'bird', 'apple', 'umbrella', 'cat', 'flower', 'kite', 'lamp'],
    differences: 5, seconds: 150, density: 24,
  },
  {
    name: 'Coral Beach', place: 'Tide pools and sailboats',
    sky: ['#8fe3ff', '#d8fbff'], ground: '#f6d68a', hill: '#7fd1c0', accent: '#0b6e8c',
    cast: ['boat', 'umbrella', 'shell', 'starfish', 'sun', 'cloud', 'fish', 'balloon', 'bird', 'flower'],
    differences: 5, seconds: 145, density: 25,
  },
  {
    name: 'Enchanted Garden', place: 'Mushrooms, bees and blooms',
    sky: ['#b8f1c8', '#eaffd8'], ground: '#4da653', hill: '#7cc96f', accent: '#5b2a86',
    cast: ['mushroom', 'flower', 'bee', 'butterfly', 'tree', 'sun', 'cloud', 'cat', 'apple', 'lantern'],
    differences: 6, seconds: 140, density: 27,
  },
  {
    name: 'Cozy Bakery Lane', place: 'Cupcakes and cottage roofs',
    sky: ['#ffe3ec', '#fff3d6'], ground: '#b08968', hill: '#ddb892', accent: '#8c3b54',
    cast: ['house', 'cupcake', 'lamp', 'tree', 'cat', 'flower', 'balloon', 'cloud', 'apple', 'bird'],
    differences: 6, seconds: 135, density: 27,
  },
  {
    name: 'Deep Aquarium', place: 'Coral towers and bright fish',
    sky: ['#0b3d91', '#1b7f9e'], ground: '#083b66', hill: '#146b8a', accent: '#ffd166',
    cast: ['fish', 'coral', 'shell', 'starfish', 'fish', 'coral', 'shell', 'starfish', 'boat', 'fish'],
    differences: 6, seconds: 130, density: 28,
  },
  {
    name: 'Autumn Forest', place: 'Pumpkins under copper leaves',
    sky: ['#ffb26b', '#ffe5b4'], ground: '#8a4b2a', hill: '#c96f3b', accent: '#5e2b1e',
    cast: ['pine', 'tree', 'pumpkin', 'mushroom', 'owl', 'apple', 'lantern', 'cloud', 'bird', 'flower'],
    differences: 6, seconds: 125, density: 28,
  },
  {
    name: 'Snowy Village', place: 'Snowmen and warm windows',
    sky: ['#a8c8ec', '#eaf6ff'], ground: '#f4faff', hill: '#cfe6f7', accent: '#33526e',
    cast: ['house', 'snowman', 'pine', 'lamp', 'star', 'cloud', 'cat', 'lantern', 'bird', 'balloon'],
    differences: 7, seconds: 125, density: 29,
  },
  {
    name: 'Desert Oasis', place: 'Palms around a blue mirror',
    sky: ['#ffd166', '#fff0c2'], ground: '#e8b04b', hill: '#f2cd7e', accent: '#146b6b',
    cast: ['palm', 'sun', 'camel', 'flower', 'kite', 'cloud', 'lamp', 'apple', 'bird', 'umbrella'],
    differences: 7, seconds: 120, density: 29,
  },
  {
    name: 'Candy Fair', place: 'Ferris sweets and balloons',
    sky: ['#ff8fc7', '#ffd0e8'], ground: '#e05292', hill: '#f78fb8', accent: '#7c2d6e',
    cast: ['balloon', 'cupcake', 'stall', 'star', 'kite', 'cat', 'flower', 'lantern', 'umbrella', 'bee'],
    differences: 7, seconds: 115, density: 30,
  },
  {
    name: 'Neon City Night', place: 'Rooftops under a violet moon',
    sky: ['#1d1b4b', '#4b2a85'], ground: '#241f4e', hill: '#352a6e', accent: '#ffd166',
    cast: ['house', 'lamp', 'star', 'moon', 'car', 'cat', 'lantern', 'balloon', 'bird', 'kite'],
    differences: 7, seconds: 110, density: 30,
  },
  {
    name: 'Rainbow Harbor', place: 'Boats, kites and striped sails',
    sky: ['#7fd8ff', '#e0fbff'], ground: '#2a9d8f', hill: '#57c4ad', accent: '#9d2a5c',
    cast: ['boat', 'kite', 'umbrella', 'fish', 'shell', 'sun', 'cloud', 'bird', 'balloon', 'starfish'],
    differences: 7, seconds: 105, density: 31,
  },
  {
    name: 'Starlight Station', place: 'Rockets, planets and satellites',
    sky: ['#101736', '#2b3a7a'], ground: '#1c2450', hill: '#2e3a75', accent: '#ffd166',
    cast: ['rocket', 'planet', 'star', 'moon', 'satellite', 'lamp', 'cat', 'balloon', 'kite', 'lantern'],
    differences: 7, seconds: 100, density: 31,
  },
];

export const TROPHIES = [
  { name: 'First Ring', note: 'Find your first difference', icon: '◎' },
  { name: 'Sharp Eye', note: 'Finish a scene with no mistakes', icon: '✦' },
  { name: 'Combo Keeper', note: 'Reach a five-find streak', icon: '♛' },
  { name: 'Halfway Hero', note: 'Clear six painted scenes', icon: '⚑' },
  { name: 'Hint Saver', note: 'Clear a scene using no hints', icon: '☀' },
  { name: 'Twin Master', note: 'Clear all twelve scenes', icon: '★' },
];

export const OBJECT_COLORS = [
  '#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5',
  '#f15bb5', '#00bbf9', '#fee440', '#fb8500', '#43aa8b',
];
