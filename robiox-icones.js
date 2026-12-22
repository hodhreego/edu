/* RobIox — ícones SVG detalhados de console/referência antes do nome de cada jogo.
   Desenhos originais em código, sem logotipos de terceiros. */
(function(){
'use strict';
function svg(inner){return function(s){s=s||34;return '<svg width="'+s+'" height="'+Math.round(s*0.72)+'" viewBox="0 0 48 34" role="img" aria-hidden="true" style="vertical-align:-6px;flex:none">'+inner+'</svg>'}}
var C={
ps2:{nome:'Estilo PlayStation 2',svg:svg('<rect x="3" y="9" width="42" height="17" rx="3" fill="#23263a"/><rect x="3" y="9" width="42" height="5" rx="2" fill="#3a3f63"/><rect x="8" y="18" width="20" height="3" rx="1.5" fill="#12142a"/><circle cx="36" cy="19" r="2.4" fill="#57d977"/><circle cx="41" cy="19" r="2.4" fill="#f8e27a"/><path d="M10 29h28" stroke="#57d977" stroke-width="2.4" stroke-linecap="round"/><path d="M14 5l4 4M24 4v5M34 5l-4 4" stroke="#8b93d8" stroke-width="2" stroke-linecap="round"/>')},
blocos:{nome:'Servidor de blocos',svg:svg('<path d="M24 3l15 8-15 8L9 11z" fill="#7ed957"/><path d="M9 11l15 8v12L9 23z" fill="#8a5a2b"/><path d="M39 11L24 19v12l15-8z" fill="#6b4423"/><path d="M16 8l8 4 8-4M13 17l5 3M35 17l-5 3" stroke="#3f6212" stroke-width="1.6" fill="none"/><circle cx="18" cy="24" r="1.6" fill="#d6a15c"/><circle cx="31" cy="25" r="1.6" fill="#d6a15c"/>')},
gameboy:{nome:'Estilo Game Boy',svg:svg('<rect x="14" y="2" width="20" height="30" rx="3" fill="#c9c9b8"/><rect x="18" y="6" width="12" height="11" rx="1" fill="#9bbc0f"/><rect x="20" y="9" width="3" height="3" fill="#306230"/><rect x="25" y="12" width="3" height="3" fill="#306230"/><path d="M20 22h6M23 19v6" stroke="#333" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="21" r="2" fill="#b03060"/><circle cx="27" cy="25" r="2" fill="#b03060"/><path d="M19 29h4M26 29h4" stroke="#777" stroke-width="1.6" stroke-linecap="round"/>')},
gbc:{nome:'Estilo Game Boy Color',svg:svg('<rect x="14" y="2" width="20" height="30" rx="4" fill="#6a47b6"/><rect x="18" y="6" width="12" height="11" rx="1" fill="#bfe3ff"/><circle cx="22" cy="11" r="2.4" fill="#f8e27a"/><path d="M18 17l5-4 4 3 3-2v3z" fill="#57d977"/><path d="M20 23h6M23 20v6" stroke="#221133" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="22" r="2" fill="#ff5a76"/><circle cx="27" cy="26" r="2" fill="#ffd166"/>')},
gba:{nome:'Estilo Game Boy Advance',svg:svg('<rect x="4" y="8" width="40" height="19" rx="8" fill="#4b3f9e"/><rect x="16" y="12" width="16" height="11" rx="1" fill="#bfe3ff"/><path d="M18 21l5-5 4 3 3-2v4z" fill="#57d977"/><path d="M9 16h6M12 13v6" stroke="#17122e" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="16" r="2.2" fill="#ff5a76"/><circle cx="34" cy="21" r="2.2" fill="#ffd166"/><circle cx="8" cy="10" r="1.4" fill="#57d977"/>')},
ds:{nome:'Estilo Nintendo DS',svg:svg('<rect x="12" y="2" width="24" height="14" rx="2" fill="#39415e"/><rect x="15" y="4" width="18" height="10" fill="#bfe3ff"/><rect x="12" y="18" width="24" height="14" rx="2" fill="#4a5478"/><rect x="17" y="20" width="14" height="10" fill="#fff7d6"/><path d="M20 27l4-4 3 3 3-2" stroke="#e07a2f" stroke-width="1.8" fill="none"/><circle cx="33" cy="24" r="1.6" fill="#ff5a76"/><path d="M14 24h4M16 22v4" stroke="#17122e" stroke-width="1.8" stroke-linecap="round"/>')},
psp:{nome:'Estilo PSP',svg:svg('<rect x="3" y="8" width="42" height="19" rx="9" fill="#20222e"/><rect x="14" y="11" width="20" height="13" rx="1" fill="#7dd3fc"/><path d="M16 22l6-7 5 4 5-3v6z" fill="#2563eb"/><circle cx="9" cy="18" r="3" fill="#3a3f52"/><circle cx="39" cy="15" r="1.8" fill="#57d977"/><circle cx="42" cy="19" r="1.8" fill="#ff5a76"/><circle cx="39" cy="23" r="1.8" fill="#57a8ff"/><circle cx="36" cy="19" r="1.8" fill="#ffd166"/>')},
switchh:{nome:'Estilo Nintendo Switch',svg:svg('<rect x="13" y="7" width="22" height="20" rx="2" fill="#20222e"/><rect x="16" y="10" width="16" height="14" fill="#bfe3ff"/><rect x="5" y="7" width="8" height="20" rx="4" fill="#2f9be8"/><rect x="35" y="7" width="8" height="20" rx="4" fill="#e8452c"/><circle cx="9" cy="13" r="2" fill="#123"/><circle cx="39" cy="19" r="2" fill="#40150d"/><circle cx="9" cy="20" r="1.3" fill="#bfe3ff"/><circle cx="39" cy="12" r="1.3" fill="#ffd9d2"/>')},
arcade:{nome:'Arcade',svg:svg('<path d="M12 32V10l6-7h12l6 7v22z" fill="#2b2350"/><rect x="16" y="7" width="16" height="11" rx="1" fill="#0ea5e9"/><path d="M19 15l4-5 3 3 3-2v4z" fill="#f8e27a"/><path d="M14 22h20" stroke="#ff5a76" stroke-width="2.4"/><circle cx="20" cy="27" r="2.2" fill="#ffd166"/><circle cx="27" cy="27" r="2.2" fill="#57d977"/><path d="M33 24v5" stroke="#e5e7eb" stroke-width="2"/><circle cx="33" cy="23" r="2" fill="#ff5a76"/>')},
rpg:{nome:'RPG de ação',svg:svg('<path d="M36 3l4 4-16 16-5 1 1-5z" fill="#dbeafe"/><path d="M20 24l-6 6M15 20l5 5" stroke="#b45309" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="28" r="2.4" fill="#f59e0b"/><path d="M8 8c5-3 10 0 12 5-5 1-10-1-12-5z" fill="#7c3aed"/><circle cx="13" cy="8" r="1.6" fill="#f8e27a"/>')},
cidade:{nome:'Cidade aberta de blocos',svg:svg('<rect x="6" y="14" width="10" height="17" fill="#f59e0b"/><rect x="18" y="7" width="12" height="24" fill="#38bdf8"/><rect x="32" y="16" width="10" height="15" fill="#a78bfa"/><path d="M4 31h40" stroke="#374151" stroke-width="3"/><path d="M9 18h2M12 18h2M9 22h2M12 22h2M21 11h2M25 11h2M21 15h2M25 15h2M21 19h2M25 19h2M35 20h2M38 20h2M35 24h2M38 24h2" stroke="#fff7d6" stroke-width="1.8"/><circle cx="40" cy="6" r="3" fill="#f8e27a"/>')},
trofeu:{nome:'Ranking da turma',svg:svg('<path d="M16 4h16v7a8 8 0 0 1-16 0z" fill="#f8c832"/><path d="M16 6H9a6 6 0 0 0 8 6M32 6h7a6 6 0 0 1-8 6" fill="none" stroke="#d97706" stroke-width="2.6"/><path d="M24 19v5M17 30h14M20 24h8l1 6H19z" fill="#b45309"/><path d="M24 7l1.6 3.2 3.4.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4L19 10.7l3.4-.5z" fill="#fff7d6"/>')},
corrida:{nome:'Corrida 3D',svg:svg('<path d="M8 24l4-9h16l7 6 5 3v5H8z" fill="#e8452c"/><path d="M15 15l3-4h9l5 4z" fill="#bfe3ff"/><circle cx="15" cy="29" r="3.4" fill="#20222e"/><circle cx="34" cy="29" r="3.4" fill="#20222e"/><circle cx="15" cy="29" r="1.4" fill="#d1d5db"/><circle cx="34" cy="29" r="1.4" fill="#d1d5db"/><path d="M4 12h8M2 17h9" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>')},
obby:{nome:'Obby de plataformas',svg:svg('<rect x="4" y="26" width="13" height="5" rx="1" fill="#57d977"/><rect x="18" y="19" width="13" height="5" rx="1" fill="#38bdf8"/><rect x="31" y="12" width="13" height="5" rx="1" fill="#f59e0b"/><circle cx="24" cy="12" r="3" fill="#ffd166"/><path d="M24 15v5M20 18l4-2 4 2M22 24l2-4 3 4" stroke="#374151" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M40 12V4h6l-2 2.5L46 9h-6" fill="#ff5a76"/>')},
torre:{nome:'Torre no céu',svg:svg('<path d="M18 31l3-20h6l3 20z" fill="#a78bfa"/><path d="M20 24h8M21 18h6M22 12h4" stroke="#ede9fe" stroke-width="2"/><ellipse cx="13" cy="27" rx="8" ry="3.4" fill="#e0f2fe"/><ellipse cx="36" cy="22" rx="8" ry="3.4" fill="#e0f2fe"/><circle cx="39" cy="7" r="3.4" fill="#f8e27a"/><path d="M24 11V4h7l-2 2.2L31 8h-7" fill="#ff5a76"/>')}
};
var MAP={corrida3d:'ps2',rpgcinzas:'rpg',cidademissoes:'cidade',rankingturma:'trofeu',obbyplataformas:'obby',towersky:'torre',towersky200:'torre'};
function key(k,o){
 if(o&&o.console&&C[o.console])return o.console;
 if(MAP[k])return MAP[k];
 var n=((k||'')+' '+((o&&o.nome)||'')).toLowerCase();
 if(/corrida|kart|carrinho|pista/.test(n))return 'corrida';
 if(/torre|tower|sky/.test(n))return 'torre';
 if(/obby|plataforma|parkour|ponte|escorregador/.test(n))return 'obby';
 if(/cidade|tycoon|restaurante|banco/.test(n))return 'cidade';
 if(/ranking|quiz|duel|trivia|pergunta/.test(n))return 'arcade';
 if(/cobra|snake/.test(n))return 'gameboy';
 if(/fraç|colorido/.test(n))return 'gbc';
 if(/hibrido|switch/.test(n))return 'switchh';
 if(/rpg|reino|tesouro|ilhas|rafting|diluvio/.test(n))return 'rpg';
 return 'blocos';
}
window.RBX_CON=C;
window.RBX_NOVO='cidademissoes';
window.RBX_ICON=function(k,o,size){var c=C[key(k,o)];return '<i class="cn" title="'+c.nome+'" aria-label="'+c.nome+'" style="display:inline-flex;vertical-align:middle;margin-right:4px">'+c.svg(size||36)+'</i>'};
window.RBX_ICON_NOME=function(k,o){return C[key(k,o)].nome};
try{
 var st=document.createElement('style');
 st.textContent='@keyframes rbxNovoPisca{0%,100%{box-shadow:0 0 0 3px #f59e0b,0 0 18px #f8e27a;filter:brightness(1.12)}50%{box-shadow:0 0 0 3px #ff5a76,0 0 4px #fff;filter:brightness(1)}}.rbx-novo{animation:rbxNovoPisca 1s ease-in-out infinite!important;border-color:#ff5a76!important}.rbx-novo-badge{animation:rbxNovoPisca 1s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.rbx-novo,.rbx-novo-badge{animation:none!important;outline:3px solid #ff5a76;outline-offset:2px}}';
 document.head.appendChild(st);
}catch(e){}
})();
