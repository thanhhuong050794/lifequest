const makePets = (species, folder, singularVi, singularEn) => Array.from({ length: 5 }, (_, index) => {
  const number = index + 1;
  const id = `${species}-${number}`;
  return {
    id,
    species,
    name: { vi: `${singularVi} ${number}`, en: `${singularEn} ${number}` },
    source: new URL(`../assets/pets/${folder}/${id}.png`, import.meta.url).href,
  };
});

export const petGroups = [
  { id: 'cats', name: { vi: 'Mèo', en: 'Cats' }, pets: makePets('cat', 'cats', 'Mèo tiên', 'Fairy Cat') },
  { id: 'dogs', name: { vi: 'Chó', en: 'Dogs' }, pets: makePets('dog', 'dogs', 'Chó tiên', 'Fairy Dog') },
  { id: 'rabbits', name: { vi: 'Thỏ', en: 'Rabbits' }, pets: makePets('rabbit', 'rabbits', 'Thỏ tiên', 'Fairy Rabbit') },
];

export const pets = petGroups.flatMap(group => group.pets);
export const petIds = pets.map(pet => pet.id);

export function findPet(id) {
  return pets.find(pet => pet.id === id) ?? null;
}
