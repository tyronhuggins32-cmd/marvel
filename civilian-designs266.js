// Dress and portrait art only. No behavior, gameplay state, equipment or
// response data lives in this module. The first five generic designs and six
// named County story roles are kept compatible with their prior IDs.
const d=(style,label,base,shirt,pants,hair,skin,w,h,wardrobe,hairMode,options={})=>Object.freeze({style,label,base,shirt,pants,hair,skin,w,h,wardrobe,hairMode,...options});
const originals=[
 d(0,'Broad collared worker',0,0xb99765,0x514c43,0x242321,0xd6a17d,1.15,1.05,'legacy',0),
 d(1,'Blue formal jacket',1,0x637b92,0x4a515a,0x775139,0xe2b391,.91,1.03,'legacy',3),
 d(2,'Red tailored blouse',2,0xb96059,0x344a65,0x29232b,0xe7b596,.83,.94,'legacy',5),
 d(3,'Olive older resident',3,0x75804d,0x514738,0x9d9b92,0xc99778,1.08,.96,'legacy',2),
 d(4,'Gold tailored blouse',4,0xd3ad50,0x536d7e,0xd6b35e,0xefbb94,.86,.99,'legacy',5)
];
const residents=[
 d(6,'Floral shopkeeper',2,0x6a997d,0x514a3b,0x322a25,0xd3a37d,.96,.92,'apron',5,{accent:0xb86752,bun:true,earrings:true,iris:0x66523a}),
 d(7,'Commuter with linen waistcoat',1,0xa28c79,0x465662,0x2d2524,0xb78362,1.01,1.09,'waistcoat',3,{accent:0x426e88,glasses:'square',iris:0x634b34}),
 d(8,'Student in striped knit',4,0x829bb5,0x3d4d68,0x925b3d,0xe6b390,.86,.98,'striped',5,{accent:0xd9cc9e,hairRise:.010,iris:0x657d78}),
 d(9,'Retired bookseller',3,0x916d5a,0x514d60,0xb8afa0,0xe7bb98,1.11,.94,'cardigan',2,{accent:0xd1b188,glasses:'round',iris:0x586b74}),
 d(10,'Gallery visitor in draped shawl',2,0x4f7184,0x5e525b,0x231f2a,0x97664e,.91,1.055,'shawl',5,{accent:0xd6a54b,bun:true,earrings:true,iris:0x3b2e28}),
 d(11,'Café regular in corduroy jacket',0,0x9c5b38,0x444c56,0x77604a,0xd6aa81,1.13,.99,'corduroy',0,{accent:0xd2b48b,cap:true,iris:0x6c7465})
];
// Story role names are comic dialogue labels only: none of the models carry
// a weapon, face covering, gear or crime-related gameplay properties.
const troublemakers=[
 d(12,'Rook · contrast-panel jacket',0,0x765b98,0x575263,0x262434,0xe3b28f,1.03,1.04,'contrast',3,{accent:0xe5b868,hairRise:.012,iris:0x5b716a}),
 d(13,'Patch · checked cardigan',4,0x596d75,0x75624d,0x9d3f28,0xba815e,.97,.97,'checked',5,{accent:0xe3ae72,earrings:true,iris:0x54443a}),
 d(14,'Vesper · scarf-collar jumper',1,0x4f596e,0x665759,0x4e4038,0xd4b395,.98,1.10,'scarf',0,{accent:0xc46568,iris:0x5c667c})
];
export const CIVILIAN_DESIGNS266=Object.freeze([...originals,...residents]);
export const COUNTY_ADDITIONAL_DESIGNS266=Object.freeze(residents);
export const COMIC_TROUBLEMAKER_DESIGNS266=Object.freeze(troublemakers);
const all=new Map([...residents,...troublemakers].map(d=>[d.style,d]));
export const extraCivilianDesign266=id=>all.get(Math.floor(Number(id)))||null;
export const COUNTY_CAST266_ROLES=Object.freeze([...residents,...troublemakers].map(d=>d.label));
