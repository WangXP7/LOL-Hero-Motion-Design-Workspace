const attackPeriod=47/30;
window.moves=[
 ['idle','待机呼吸','常态',2.8],['walk','行走','常态',2.4],
 ['attack','重劈','地面普攻',attackPeriod],['sweep','横扫','地面普攻',attackPeriod],['lift','上挑','地面普攻',attackPeriod],
 ['hit','受击','战斗反馈',1.2],['kill','击杀光束','战斗反馈',attackPeriod],
 ['morph','仰啸巨化','巨化形态',1.6],['guard','风暴守势','巨化形态',2.4],
 ['giant1','陨星重砸','巨化形态',attackPeriod],['giant2','裂空横扫','巨化形态',attackPeriod],['giant3','星潮上挑','巨化形态',attackPeriod],
 ['recast','二段爆发','巨化形态',1.6],['land','收势复原','巨化形态',1.4],
 ['victory','胜利','收场',3.2],['death','常态阵亡','收场',2.2],['fall','巨化阵亡','收场',2.2],['ult','完整大招','大招全程',6]
].map(([id,name,group,duration])=>({id,name,group,duration}));
