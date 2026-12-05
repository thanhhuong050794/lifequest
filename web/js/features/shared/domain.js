let pending;
/** Display selectors come from the same pure domain used by commands. */
export function loadDomain() {
  pending ??= Promise.all([
    import('../../domain/types.js'), import('../../domain/rules.js'), import('../../domain/catalog/classes.js'),
    import('../../domain/catalog/items.js'), import('../../domain/catalog/skills.js'), import('../../domain/catalog/campaign.js'),
    import('../../domain/services/characterService.js'), import('../../domain/services/statsService.js'),
    import('../../domain/services/skillService.js'), import('../../domain/services/levelService.js'),
    import('../../domain/services/equipmentService.js'), import('../../domain/services/combatService.js'),
  ]).then(([types, rules, classes, items, skills, campaign, characterService, stats, skillService, levelService, equipment, combat]) =>
    ({ types, rules, classes, items, skills, campaign, characterService, stats, skillService, levelService, equipment, combat }))
    .catch((error) => { pending = null; throw error; });
  return pending;
}
