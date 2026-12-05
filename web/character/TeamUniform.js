const fits = {
  scientist: [255, 330, 1.95, 2.25],
  broomMaid: [78, 176, .85, 1.04],
  candyMaid: [89, 171, .93, 1.07],
  witch: [110, 174, 1.02, 1.06],
  cat: [77, 184, .92, 1],
};

export function teamUniformBody(preset, team) {
  const [x, y, sx, sy] = fits[preset];
  const [shirt, accent] = team.colors;
  return skin => `<g data-team-uniform="${team.id}" transform="translate(${x} ${y}) scale(${sx} ${sy})"
    stroke="#211c26" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-12-8H12L14 15H-14ZM-47 37l19 8-10 46q-2 7-10 5-6-2-5-10Zm94 0-19 8 10 46q2 7 10 5 6-2 5-10Z" fill="${skin}"/>
    <path d="M-25 134h16v35h-16Zm34 0h16v35H9Z" fill="${skin}"/>
    <path d="M-25 151h16v18h-16Zm34 0h16v18H9Z" fill="${shirt}"/>
    <path d="M-25 153h16m18 0h16" stroke="${accent}"/>
    <path d="M-25 166h16l2 10q0 3-5 3h-18q-5 0-5-4 0-4 10-9Zm50 0H9l-2 10q0 3 5 3h18q5 0 5-4 0-4-10-9Z" fill="#272431"/>
    <image href="${team.wearSource}" x="-80" y="-82" width="160" height="243" preserveAspectRatio="none"/>
  </g>`;
}
