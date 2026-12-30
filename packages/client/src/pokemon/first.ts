// Os doze primeiros modelos, na escala do mundo. Os outros arquivos desta pasta são ajustados à altura da Espécie.
import { eyes, ivory, midnight, mirror, voxel, type AuroraCreature } from '../creature-parts.js';

const yellow = '#ffdc21', red = '#f13928', blue = '#2861b8';
function bulb(flower: boolean): AuroraCreature {
  const skin = flower ? '#45a6a4' : '#72d6b7', spot = '#227b74';
  return {
    body: [voxel(0,.47,.06,.82,.49,.98,skin), ...mirror(.41,.5,.2,.03,.14,.19,spot),
      voxel(0,.77,.15,.71,.32,.68,'#39804a'),
      ...(flower ? [voxel(0,1,.15,.23,.47,.23,'#925844'),
        voxel(0,1.15,.15,1.14,.16,.47,'#ea556b'), voxel(0,1.16,.15,.45,.18,1.05,'#ff7981'),
        voxel(0,1.3,.15,.31,.2,.32,'#f4c036'), ...mirror(.46,.86,.13,.46,.12,.53,'#68b53d')]
        : [voxel(0,.99,.15,.5,.21,.48,'#6eb944'),voxel(0,1.14,.15,.24,.12,.25,'#96d957')])],
    head: { y:.58,z:-.48,boxes:[voxel(0,0,0,.76,.49,.48,skin),
      ...mirror(.29,.26,0,.17,.2,.19,skin), ...mirror(.21,.04,-.25,.15,.17,.04,ivory),
      ...mirror(.19,.04,-.28,.083,.15,.03,'#ae2b45'),...mirror(.17,.078,-.3,.035,.046,.015,ivory),
      voxel(-.03,.145,-.25,.17,.09,.03,spot),voxel(0,-.11,-.25,.32,.023,.02,midnight),
      ...mirror(.14,-.138,-.26,.043,.05,.035,ivory)] },
    feet:{x:.27,z:.3,h:.32,w:.2,color:skin,tip:ivory},
  };
}

function flame(evolved: boolean): AuroraCreature {
  const skin = evolved ? '#d94333' : '#fa9337';
  return {
    body:[voxel(0,.54,0,.46,.61,.42,skin),voxel(0,.51,-.2,.32,.47,.08,'#ffe29b')],
    limbs:mirror(.29,.64,-.08,.15,.33,.18,skin),
    head:{y:.99,z:-.06,boxes:[voxel(0,0,0,.55,.48,.47,skin),
      voxel(0,-.11,-.23,.44,.18,.22,skin), ...eyes(.16,.04,-.244,.082),
      voxel(0,-.138,-.345,.28,.026,.016,'#842735'),
      ...(evolved ? [voxel(0,.25,.12,.15,.22,.2,skin),...mirror(.13,-.16,-.34,.04,.065,.03,ivory)] : [])]},
    feet:{x:.15,z:0,h:.31,w:.17,color:skin,tip:ivory},
    tail:{y:.36,z:.17,boxes:[voxel(0,0,.16,.16,.16,.42,skin),voxel(0,.12,.37,.14,.29,.14,skin),
      voxel(0,.33,.38,.21,.23,.18,red),voxel(.03,.49,.38,.11,.16,.11,'#ff8313'),
      voxel(0,.31,.38,.12,.17,.2,yellow)]},
  };
}

function turtle(cannons: boolean): AuroraCreature {
  const skin = cannons ? blue : '#78cde7';
  return {
    body:[voxel(0,.59,0,.69,.69,.55,ivory),voxel(0,.59,.18,.62,.64,.47,'#965332'),
      voxel(0,.58,-.25,.56,.57,.12,'#f1cd86'),voxel(0,.57,-.315,.56,.028,.02,'#bc8f55'),
      ...(cannons ? [...mirror(.35,1.04,.04,.18,.19,.77,'#c7d6e2'),...mirror(.35,1.04,-.35,.12,.12,.025,midnight)] : [])],
    head:{y:1.04,z:-.18,boxes:[voxel(0,0,0,.53,.44,.45,skin),...eyes(.155,.04,-.23,.095),
      voxel(0,-.113,-.228,.25,.035,.021,'#793953'), ...(cannons ? mirror(.2,.22,0,.12,.16,.14,skin) : [])]},
    limbs:mirror(.4,.61,-.08,.19,.35,.24,skin),
    feet:{x:.2,z:0,h:.35,w:.21,color:skin,tip:skin},
    tail:{y:.44,z:.39,boxes:[voxel(0,0,.1,.18,.16,.31,skin),voxel(0,.13,.21,.22,.21,.21,skin)]},
  };
}

// O pivô de cada asa fica no ombro. As duas silhuetas usam a mesma altura de sela.
function dragon(zekrom: boolean): AuroraCreature {
  const scales = zekrom ? '#333747' : '#eb792c';
  const ridge = zekrom ? '#555c70' : '#ff9b43';
  const belly = zekrom ? '#1b1c29' : '#ffe49c';
  const edge = zekrom ? '#181b27' : '#b44c23';
  const membrane = zekrom ? '#303446' : '#137889';
  const wing = [
    voxel(.27,.17,.02,.59,.16,.27,scales),
    voxel(.73,.35,.01,.46,.14,.29,ridge),
    voxel(1.13,.51,.02,.43,.14,.25,scales),
    voxel(1.46,.44,.04,.29,.13,.24,edge),
    voxel(1.68,.29,.06,.2,.16,.23,edge),
    voxel(.39,.06,.33,.47,.09,.58,membrane),
    voxel(.79,.21,.41,.42,.11,.81,membrane),
    voxel(1.2,.35,.55,.43,.11,1.02,membrane),
    voxel(1.5,.27,.38,.26,.1,.65,membrane),
    voxel(.95,.28,.48,.075,.12,.98,scales),
    voxel(1.44,.31,.49,.076,.14,.92,scales),
    ...(zekrom ? [voxel(1.33,.39,1.21,.28,.15,.52,edge),voxel(.78,.23,1.01,.21,.17,.49,edge),
      voxel(1.53,.31,.84,.055,.05,.58,'#62c5ee')] : [voxel(1.21,.61,-.04,.1,.16,.11,ivory)]),
  ];
  return {
    body: [voxel(0,.73,0,.88,.78,1.42,scales), voxel(0,.56,-.15,.72,.64,1.28,belly),
      voxel(0,1.04,-.53,.6,.63,.58,scales), voxel(0,1.31,-.73,.47,.5,.47,ridge),
      voxel(0,1.13,-.9,.33,.44,.18,belly), ...mirror(.46,.62,.31,.38,.52,.53,scales),
      ...mirror(.54,.87,-.45,.27,.31,.38,ridge), ...mirror(.63,.66,-.68,.23,.39,.27,scales),
      ...mirror(.64,.47,-.79,.18,.14,.25,ivory), voxel(0,1.105,.07,.59,.09,.61,'#593629')],
    wing,
    feet:{x:.46,z:0,h:.41,w:.28,color:scales,tip:ivory},
    head:{y:1.58,z:-.94,boxes:[voxel(0,0,0,.57,.45,.59,scales),
      voxel(0,-.08,-.33,.47,.23,.43,ridge),voxel(0,-.151,-.43,.48,.045,.25,edge),
      ...mirror(.17,.056,-.298,.145,.105,.045,ivory),
      ...mirror(.15,.057,-.326,.069,.088,.027,zekrom?'#e0233f':'#2481ab'),
      ...mirror(.15,.127,-.31,.19,.048,.07,scales),...mirror(.13,-.012,-.54,.04,.043,.028,edge),
      ...mirror(.18,-.17,-.489,.05,.094,.063,ivory),
      ...(zekrom ? [voxel(0,.206,.17,.21,.22,.61,ridge),voxel(0,.33,.48,.15,.15,.4,edge),
        ...mirror(.306,.087,.12,.12,.17,.55,edge)] :
        [...mirror(.194,.217,.19,.114,.235,.156,scales),...mirror(.194,.347,.259,.093,.111,.141,ridge)])]},
    tail:{y:.7,z:.61,boxes:zekrom ? [
      voxel(0,0,.26,.38,.34,.66,edge),voxel(0,.05,.74,.66,.64,.73,ridge),
      voxel(0,.05,.86,.73,.7,.15,'#39b8ef'),voxel(0,.05,1.11,.58,.55,.4,edge),
      voxel(0,.05,1.34,.35,.36,.15,'#2897cd'),voxel(0,.05,1.43,.19,.19,.09,'#91f6ff'),
      ...mirror(.31,.19,.66,.12,.41,.65,scales)] : [
      voxel(0,-.04,.23,.39,.33,.64,scales),voxel(0,-.11,.72,.25,.23,.51,ridge),
      voxel(0,.04,1.03,.16,.39,.24,scales),voxel(0,.35,1.05,.29,.4,.31,'#f14316'),
      voxel(.05,.6,1.05,.16,.23,.17,'#ff8c15'),voxel(0,.36,1.05,.17,.27,.33,yellow)]},
  };
}

export const models: Record<string, AuroraCreature> = {
  Pikachu: {
    body:[voxel(0,.43,0,.54,.57,.45,yellow),...mirror(.29,.46,-.14,.15,.31,.19,yellow),
      ...[.32,.47].map(y => voxel(0,y,.223,.43,.064,.021,'#985229'))],
    head:{y:.91,z:-.055,boxes:[voxel(0,0,0,.73,.56,.51,yellow),
      ...mirror(.23,.33,0,.14,.22,.14,yellow),...mirror(.31,.48,0,.14,.2,.14,yellow),
      ...mirror(.38,.625,0,.12,.16,.13,midnight),...mirror(.414,.719,0,.07,.07,.1,midnight),
      ...eyes(.16,.052,-.261,.091),...mirror(.278,-.082,-.26,.132,.132,.035,red),
      voxel(0,-.023,-.27,.046,.027,.025,midnight),voxel(0,-.115,-.266,.136,.093,.025,'#942635'),
      voxel(0,-.146,-.281,.095,.048,.012,'#ff8692')]},
    feet:{x:.16,z:0,h:.18,w:.15,color:yellow,tip:yellow},
    tail:{y:.26,z:.21,boxes:[voxel(.15,.02,.08,.32,.085,.12,'#8f4425'),
      voxel(.29,.115,.08,.105,.21,.13,'#a95b26'),voxel(.406,.22,.08,.34,.13,.13,yellow),
      voxel(.5,.36,.08,.15,.24,.13,yellow),voxel(.635,.53,.08,.37,.21,.14,yellow)]},
  },
  Bulbasaur: bulb(false), Venusaur: bulb(true),
  Charmander: flame(false), Charmeleon: flame(true),
  Squirtle: turtle(false), Blastoise: turtle(true),
  Kyogre: {
    body:[voxel(0,.2,0,.53,.29,.84,blue),voxel(0,.09,-.06,.5,.12,.77,ivory),
      ...mirror(.47,.2,0,.51,.08,.31,blue),...mirror(.49,.245,0,.44,.02,.048,red),
      ...mirror(.705,.2,0,.08,.09,.32,ivory),voxel(0,.36,.12,.092,.21,.2,blue),
      ...mirror(.19,.22,-.425,.065,.029,.02,yellow),voxel(0,.26,-.423,.29,.035,.02,red)],
    tail:{y:.2,z:.41,boxes:[voxel(0,0,.12,.15,.1,.29,blue),...mirror(.145,0,.26,.24,.07,.14,blue)]},
  },
  Charizard: dragon(false),
  Zekrom: dragon(true),
  Rattata: {
    body:[voxel(0,.32,.07,.44,.37,.72,'#9563b4'),voxel(0,.22,0,.45,.16,.6,ivory)],
    head:{y:.45,z:-.31,boxes:[voxel(0,0,0,.47,.37,.38,'#a478c1'),...mirror(.19,.21,0,.2,.2,.13,'#9063a9'),
      ...mirror(.19,.21,-.07,.13,.13,.022,'#f0a7ae'),...eyes(.13,.033,-.2),voxel(0,-.085,-.21,.29,.13,.12,ivory),
      voxel(0,-.03,-.28,.08,.05,.04,'#ef9eab'),...mirror(.035,-.16,-.25,.057,.09,.04,'#ffffff')]},
    feet:{x:.15,z:.25,h:.21,w:.11,color:'#9563b4',tip:ivory},
    tail:{y:.37,z:.39,boxes:[voxel(0,0,.21,.071,.071,.46,'#9351ab'),voxel(0,.12,.42,.07,.26,.07,'#9351ab'),voxel(0,.24,.34,.07,.07,.2,'#9351ab')]},
  },
  Caterpie: {
    body:[0,1,2,3].flatMap(i => [voxel(0,.22,.23*i-.18,.44,.36,.23,i%2?'#75bd40':'#96d04a'),
      ...mirror(.22,.22,.23*i-.18,.024,.12,.12,yellow)]),
    head:{y:.43,z:-.39,boxes:[voxel(0,0,0,.51,.48,.4,'#8bd446'),...mirror(.155,.04,-.21,.17,.21,.04,yellow),
      ...eyes(.155,.04,-.24,.119),voxel(0,.28,0,.085,.18,.085,red),...mirror(.072,.39,0,.115,.13,.09,red)]},
    feet:{x:.16,z:.21,h:.11,w:.1,color:ivory,tip:ivory},
  },
};
