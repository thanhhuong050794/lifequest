import { el, AppText, Screen, Panel, Button, InlineFeedback, Icon, formatNumber as n } from '../../ui/index.js';
import { mountFeature, createView, featureHeader, loadStyle, commandError } from '../shared/view.js';
import { SKILL_ICONS } from './icons.js';

export function mountScreen(container, context) {
  const styleReady = loadStyle('../character/style.css');
  return mountFeature(container, context, (domain) => {
    const { t } = context.i18n;
    let selectedId = null, busy = false, error = null, view;
    const select = (id) => { selectedId = id; view.render(); };
    view = createView(container, context, (state) => {
      const game = state.game;
      if (!game?.character) return Screen({ children: featureHeader(context, 'character', { subtitle: t('character.saveNotReady') }) });
      const { character, skills } = game, tree = domain.skillService.skillsForTree(character.classId);
      const minX = Math.min(0, ...tree.map((skill) => skill.gridX)), maxX = Math.max(0, ...tree.map((skill) => skill.gridX));
      const minY = Math.min(0, ...tree.map((skill) => skill.gridY)), maxY = Math.max(0, ...tree.map((skill) => skill.gridY));
      const selected = tree.find((skill) => skill.id === selectedId) ?? tree.find((skill) => skill.gridX === 0 && skill.gridY === 0) ?? tree[0];
      const metrics = innerWidth >= 1100 ? { cell: 112, pad: 52 } : innerWidth >= 768 ? { cell: 100, pad: 40 } : { cell: 88, pad: 28 };
      const width = 2 * metrics.pad + (maxX - minX + 1) * metrics.cell, height = 2 * metrics.pad + (maxY - minY + 1) * metrics.cell;
      const canvas = el('div', { className: 'skill-tree-canvas', style: { '--tree-cols': maxX - minX + 1, '--tree-rows': maxY - minY + 1 }, 'aria-label': t('character.skillTree') });
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.classList.add('skill-tree-edges'); svg.setAttribute('viewBox', `0 0 ${width} ${height}`); svg.setAttribute('aria-hidden', 'true');
      for (const skill of tree) {
        const parent = tree.find((entry) => entry.id === skill.requiresSkillId);
        if (!parent) continue;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        for (const [key, value] of Object.entries({ x1: metrics.pad + (parent.gridX - minX + .5) * metrics.cell, y1: metrics.pad + (parent.gridY - minY + .5) * metrics.cell, x2: metrics.pad + (skill.gridX - minX + .5) * metrics.cell, y2: metrics.pad + (skill.gridY - minY + .5) * metrics.cell })) line.setAttribute(key, String(value));
        if (domain.skillService.ownedSkill(skills, parent.id)) line.classList.add('is-open'); svg.append(line);
      }
      canvas.append(svg);
      for (const skill of tree) {
        const rank = domain.skillService.ownedSkill(skills, skill.id)?.level ?? 0, available = domain.skillService.canRaiseSkill(character, skills, skill.id);
        const nodeState = rank >= skill.maxLevel ? 'maxed' : rank > 0 ? 'owned' : available ? 'available' : 'locked';
        canvas.append(el('button', { type: 'button', className: `skill-node skill-node--${nodeState} ${skill.category === 'stat' ? 'skill-node--stat' : ''}`, 'aria-pressed': String(selected?.id === skill.id), 'aria-label': `${t(`skills.${skill.id}.name`)} · ${rank > 0 ? t('character.skillRankShort', { level: n(rank) }) : t('character.skillLocked')}`, 'data-focus': `skill-${skill.id}`, style: { '--node-x': skill.gridX - minX, '--node-y': skill.gridY - minY }, on: { click: () => select(skill.id) } }, [Icon({ name: SKILL_ICONS[skill.id] ?? 'ribbon-outline', size: innerWidth >= 1100 ? 24 : 20 }), rank ? el('span', { className: 'skill-node__rank', 'aria-hidden': 'true', text: n(rank) }) : null]));
      }
      const level = selected ? domain.skillService.ownedSkill(skills, selected.id)?.level ?? 0 : 0;
      const detail = selected ? Panel({ children: [AppText({ text: t(`character.skillCategory.${selected.category}`), variant: 'label' }), AppText({ text: t(`skills.${selected.id}.name`), variant: 'heading', tag: 'h2' }), AppText({ text: t(`skills.${selected.id}.description`), variant: 'caption' }),
        AppText({ text: selected.category === 'stat' && selected.statKey ? t('character.statNodeEffect', { stat: t(`stats.abbr.${selected.statKey}`), value: n(selected.statPerRank) }) : t(`skills.${selected.id}.effect`), variant: 'caption', color: 'var(--color-gold)' }),
        AppText({ text: level ? t('character.skillRank', { level: n(level), max: n(Math.min(selected.maxLevel, domain.rules.SKILL_MAX_LEVEL)) }) : t('character.skillLocked'), variant: 'caption' }),
        selected.requiresSkillId && !level ? AppText({ text: t('character.skillRequires', { name: t(`skills.${selected.requiresSkillId}.name`) }), variant: 'caption' }) : null,
        Button({ label: t(level <= 0 ? 'character.skillUnlock' : level >= selected.maxLevel ? 'character.skillMaxed' : 'character.skillRaise'), disabled: busy || !domain.skillService.canRaiseSkill(character, skills, selected.id), onPress: async () => {
          if (busy) return; busy = true; error = null; view.render();
          try { await context.commands.raiseSkillRank(selected.id); } catch (caught) { error = commandError(caught, t); }
          finally { busy = false; view.render(); }
        } })] }) : null;
      const scroll = el('div', { className: 'skill-tree-scroll', tabIndex: 0, role: 'region', 'aria-label': t('character.skillTree'), 'data-scroll-key': 'skill-tree' }, canvas);
      let drag = null;
      scroll.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return;
        drag = { x: event.clientX, y: event.clientY, left: scroll.scrollLeft, top: scroll.scrollTop };
        scroll.setPointerCapture(event.pointerId); event.preventDefault();
      });
      scroll.addEventListener('pointermove', (event) => { if (drag) { scroll.scrollLeft = drag.left + drag.x - event.clientX; scroll.scrollTop = drag.top + drag.y - event.clientY; } });
      scroll.addEventListener('pointerup', () => { drag = null; });
      scroll.addEventListener('pointercancel', () => { drag = null; });
      return Screen({ children: [featureHeader(context, 'character', { eyebrow: character.classId ? t(`classes.${character.classId}.name`) : t('character.unchosen'), title: t('character.skillTree'), subtitle: t('character.skillTreeBranchHint') }),
        el('div', { className: 'row' }, [el('div', { className: 'skill-points-orb' }, AppText({ text: n(character.unspentSkillPoints), variant: 'stat' })), el('div', { className: 'grow' }, [AppText({ text: t('character.skillPoints', { count: n(character.unspentSkillPoints) }), variant: 'caption' }), AppText({ text: t('character.skillTreeLegend'), variant: 'caption' })])]),
        InlineFeedback({ message: error, tone: 'danger' }), Panel({ children: scroll }), detail,
        Button({ label: t('onboarding.back'), tone: 'secondary', onPress: () => context.router.back('/character') })] });
    });
    void styleReady.then(() => {
      if (context.signal.aborted) return;
      const node = container.querySelector('.skill-node[aria-pressed=true]'), scroll = container.querySelector('.skill-tree-scroll');
      if (node && scroll) { scroll.scrollLeft = node.offsetLeft - (scroll.clientWidth - node.offsetWidth) / 2; scroll.scrollTop = node.offsetTop - (scroll.clientHeight - node.offsetHeight) / 2; }
    });
    window.addEventListener('resize', view.render, { signal: context.signal });
    return view.dispose;
  });
}
