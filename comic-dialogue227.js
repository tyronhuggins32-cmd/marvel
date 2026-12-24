// Dialogue adapted from Tyron's uploaded Fantastic Four Annual 17, by CBZ page.
// Spoken exchanges and selected thoughts are keyed to existing playable beats.
const cueHash=text=>{let h=2166136261;for(const c of text){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const make=(page,lines)=>Object.freeze(lines.map(([speaker,text])=>Object.freeze({id:'A17-'+String(page).padStart(2,'0')+'-'+cueHash(speaker+':'+text),page,speaker,text})));
export const OPENING_LINES227=Object.freeze([
 null,
 ['Sharon',"Take th’ Midget, she says. I’ve just had it gassed up, an’ I’ve never had a day’s trouble from it, she tells me. Hmph!"],
 ['Sharon',"Even these little Brit giants need oil once in a while, Jules. Let’s have a look at this crummy map an’ see how lost I really am."],
 ['Sharon',"A truck! Complete with your basic friendly farmer! Just the ticket for a damsel in distress... Yo! Hey! Hello!"],
 ['Sharon',"Of all the... He drove by like he didn’t even see me! That does it! I’ll never believe another country and western song again!"],
 ['Sharon',"Wait a minute..."],
 ['Sharon',"Wassat little smudge on the horizon? I can hardly even see it, but it’s gotta be a town. It must be too small to be on the map."],
 ['Sharon',"Any town has gotta have somebody who can fix trucks and tractors... an’ hopefully li’l foreign cars!"],
 ['Sharon',"The way these side roads duck an’ weave, it’d take forever to reach that town if I stuck to the road."],
 ['Sharon',"Wow. This sure doesn’t look like your standard issue farm fence. Wonder what’s in there that they don’t want anyone walkin’ through so bad?"],
 ['Sharon',"This is way too much t’ walk around... So, over we go!"],
 ['Sharon',"Hmm. Nothing too sinister. Looks like your basic boring farm. Acres and acres of nothing."],
 ['Sharon',"Whoops! Hold th’ phone! These don’t look like any of the usual variety of veggies."],
 ['Sharon',"And look at these fields. It’s so neat, so tidy. No stray grass, or dry leaves or anything. Regimented! That’s it!"],
 ['Sharon',"It looks like some kind of vegetable army. Wait up. What’s goin’ on here?"],
 ['Sharon',"Looks like a fancy irrigation system... But this isn’t water."],
 ['Sharon',"Oh, ick! It’s milk!"],
 ['Sharon',"I don’t believe it! Me with a major league allergy to dairy products, and I end up on a farm where they irrigate with milk!"],
 ['Sharon',"I gotta get outta this nut-hatch an’ back to civilization before I turn into one giant rash!"],
 ['Sharon',"This place is altogether too creepy for words. I haven’t seen anything but crops. No birds, no people."],
 ['Tiny',"What are you doing here? How did you get past the fence?"]
]);
export const TOWN_EXCHANGES227=Object.freeze({
 0:make(8,[
 ['Sharon',"Look, it’s really not all that hard to understand, is it? I’m lead singer with a rock band. I got lost looking for our latest gig. Then the car broke. Is that any reason for everyone to treat me like I was a Martian?"],
 ['Chief Rollins',"We don’t think you’re a Martian, Miss. Mars is unsuited for humanoid life. We just want to be sure you’re here accidentally."],
 ['Sharon',"Hey, Chief, no offense. D’you really think a big city girl like me would spend ten more minutes here than she has to?"],
 ['Chief Rollins',"Very well, Miss Selleck. I’ll arrange for your auto to be brought into town. In the meantime I suggest you take a room in the hotel across the street."],
 ['Sharon',"Hey, beautiful! That’s all I was ever after in the first place. And if one of your people could get my bag..."],
 ['Emmett',"We’ll take care of it."]
 ]),
 1:make(9,[
 ['Sharon',"Hiya. Chief Rollins said I could get a room here while my car is being fixed. But most of my cash is in my bag, and..."],
 ['Barney White',"Just sign the register. Pay when you leave."],
 ['Sharon',"The last guest checked in over five years ago! Umm... lissen, I’d sure like to get something to eat before I go up to my room. Is there a dining room, or..."],
 ['Barney White',"Not here. Kitchen’s closed. You might try the café up the street a ways."]
 ]),
 2:make(11,[
 ['Sharon',"I’d like a hamburger—very well done—an’ an iced tea, okay?"],
 ['Cook',"No hamburger. No tea."],
 ['Sharon',"They’re on th’ menu..."],
 ['Cook',"Menu’s out of date. Don’t use it much. No hamburger. No meat. Got hotcakes, corn..."],
 ['Sharon',"How about eggs? D’you think you could find me a couple of poached eggs—and some dry toast?"],
 ['Cook',"Got eggs. Got toast. You want something to drink? Milk? We got milk..."],
 ['Sharon',"No milk. Just a glass of water."]
 ]),
 3:make(11,[
 ['Sharon',"Whaddaya mean, the fuel pump? All it needed was oil!"],
 ['Jack',"No. Fuel pump shot. Don’t have one like it in stock. Can rig one, maybe. Come back later. Tomorrow. Come back tomorrow."],
 ['Sharon',"I do not believe this! It’s not as if I’m in any great hurry to get anywhere—except out of this burg."]
 ]),
 4:make(11,[['Sharon',"If my paranoia was any more finely tuned, I might get the feelin’ I was bein’ kept here..."]]),
 5:make(12,[['Sharon',"Uuhh... please God, don’t let me die. Don’t let me die in this awful place..."]]),
 6:make(12,[['Sharon',"Oh, fine! I really need this!"]]),
 7:make(13,[
 ['Sharon',"Okay, okay. I’m sorry. Sometimes my temper gets the better of me. But I have got to get out of here!"],
 ['Sharon',"I don’t even care if I have to have the car sent for. How about you, Chief? Can you give me a lift to the next town, or a bus stop, or..."],
 ['Chief Rollins',"Sorry, but my Jeep is in for maintenance. I suggest you just be patient, Miss."],
 ['Sharon',"Patient. Be patient, he says. Now the law is lying to me. What the heck is goin’ on here?"]
 ]),
 8:make(13,[['Sharon',"Well, these eggs are as inspired as yesterday’s. I wish I hadn’t wandered into Dairy City here..."],['Sharon',"I could just about murder for a nice greasy hamburger."]]),
 9:make(14,[['Sharon',"No! Get away! Get away from... me..."],['Sharon',"Ohh, that does it! I’m sick. I’m too sick t’ make it on my lonesome."]]),
 10:make(15,[['Sharon',"That’s it! I’m gone! That call cut off at altogether too convenient a moment."],['Sharon',"They can keep the car. They can keep th’ stuff in my bag... But they’re not gonna keep me!"]]),
 11:make(15,[['Sharon',"Not a soul in sight. That’s one thing to be grateful for... But... Oh no. Oh no no no!"]]),
 12:make(16,[['Sharon',"This isn’t happening! My stomach feels like it’s gonna burst! This can’t be happening! This is just a nightmare! All I’ve gotta do is wake up!"]]),
 13:make(17,[['Sharon',"Wait a minute. Is that what I think it is? It is! It’s a public phone booth! Now, if it’s just working..."]])
});
export const JULIE_CALL227=make(14,[
 ['Sharon',"Hello? Hello, operator? I want to place a credit card call. Yes, New York City."],
 ['Julie Angel',"Oh, hey, Sharon. You just caught me. What’s wrong, Shar? You sound just awful!"],
 ['Sharon',"I am just awful, Jules. I guess I must’ve angered all th’ wrong gods some time yesterday."],
 ['Sharon',"I’ve caught some kind of bug, I think. An’ your car died on me. Lissen, d’you think you could come an’ get me? I really need help!"],
 ['Julie Angel',"Hello? Hello, Sharon? Sharon, answer me! Oh, crud, we’ve been cut off!"]
]);
export const BAXTER_CALL227=make(18,[
 ['Operator',"Fantastic Four Incorporated. May I help you?"],
 ['Sharon',"Oh, thank God! Thank God! Lissen, I’m Sharon Selleck. I’m a friend of Johnny Storm’s. I’ve got to speak to him. Please. It’s an emergency."],
 ['Operator',"I’m sorry, Miss Selleck, but the Human Torch is out at the moment, and I don’t know where to reach him. If you could perhaps give me your number and location and the nature of your emergency, I could summon him with the FF flare signal..."],
 ['Sharon',"No, no. It doesn’t have to be Johnny. Reed Richards... the Thing... any one of the... No! No! Get away!"],
 ['Operator',"Miss Selleck? Hello? Hello?"]
]);
export const HERO_EXCHANGES227=Object.freeze({
 flight:make(19,[['Johnny',"Yah hoo! This has been the best coupla days in a long, long time!"],['Johnny',"The doctors say Franklin and Alicia are both gonna be no worse for wear. And sister Sue is pregnant again!"],['Johnny',"Reed says even though he and Sue are moving away to try to give their kids a normal life, we’re still gonna be the Fantastic Four!"]]),
 julie:make(19,[['Johnny',"Hey, Julie, it’s your favorite super-guy stopping by to make your day!"],['Julie Angel',"Johnny! Oh, wow, am I ever glad to see you."],['Johnny',"You look worried, Jules. What is it? Something wrong?"],['Julie Angel',"It’s Sharon, Johnny. I’ve been going out of my mind trying to find out where she could be..."]]),
 carry:make(20,[['Johnny',"Hey, no problem, babe. Come along with me, and we’ll take care of it!"],['Julie Angel',"Come along? Where? How?"],['Johnny',"How is by the Jonathan S. Storm personal people transportation system..."],['Julie Angel',"Johnny! Be careful!"],['Johnny',"And as to where... where else but the ever-popular Baxter Building?"]]),
 flare:make(20,[['Julie Angel',"Johnny, what’s that?!" ],['Johnny',"Our emergency flare. Sue and Reed are signalling..."]]),
 recorder:make(21,[['Julie Angel',"Sh-Sharon?"],['Reed',"At that point the call is abruptly terminated. Johnny, you confirm that you do, in fact, know Miss Selleck? That this is not likely to be a prank?"],['Julie Angel',"Know her? She’s my roommate!"],['Johnny',"Julie got a call from Sharon, too, Reed. It’s beginning to sound as if she’s in real trouble."],['Ben',"Hey, big brain, I saw th’ flare! What’s happened? Doc Doom blow up Yancy Street?"],['Reed',"Nothing quite that sinister, Thing. Nothing more than a phone-call, in fact. Yet I can’t shake a sense of foreboding."]]),
 map:make(22,[['Reed',"The line is still open. It shouldn’t take long to find where she called from."],['Ben',"King’s Crossing. King’s Crossing. That dingles a faint bell, don’t it?"],['Reed',"You’re right, Ben."],['Johnny',"Didn’t I read something about the Avengers having a big fight near there?"],['Ben',"Yeah, yeah, I remember that, Torchie. Some kinda t’do with Captain Mar-Vell an’ th’ Super-Skrull!"],['Sue',"Reed! Skrulls! The first Skrulls we fought!" ],['Ben',"Holy cats! Them three Skrulls you changed inta cows!" ],['Reed',"But... they were reported killed in the Kree-Skrull war!" ],['Sue',"But King’s Crossing is near where we left them!" ],['Johnny',"And that’s where Sharon is in trouble!" ]])
});
export function renderExchange227(doc,lines){
 const region=doc.createElement('div');region.className='comic-exchange227';region.setAttribute('role','group');region.setAttribute('aria-label','Comic dialogue');region.style.cssText='max-height:min(37vh,242px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;border-top:1px solid #bfa87855;margin:6px 0;padding:5px 4px;';
 for(const q of lines||[]){const row=doc.createElement('div');row.style.cssText='margin:4px 0 8px;padding:7px;border-radius:4px;background:#ffffff0b;line-height:1.35;';const who=doc.createElement('strong');who.textContent=q.speaker;who.style.cssText='display:block;color:#efc886;font-size:.84em;margin-bottom:3px';const speech=doc.createElement('span');speech.textContent=q.text;row.append(who,speech);region.append(row);}
 return region;
}
export const FARM_EXCHANGE227=make(7,[
 ['Sharon',"Uh... my name’s Sharon? Sharon Selleck? I got lost lookin’ for the town my band is playing in. I’m lead singer with the Rolling Dead, you know?"],
 ['Sharon',"Er, lissen, d’you think I could have that arm back when you’re finished with it?"],
 ['Tiny',"Emmett, this here’s a stranger. She got past the fence!"],
 ['Emmett',"A... stranger? But we haven’t seen a stranger around these parts since..."],
 ['Sharon',"Hi there! My car broke down on a service road about two miles from here."],
 ['Emmett',"Yep, she’s not one of us, for a fact. You’d better go check the fence, Tiny."],
 ['Sharon',"Wow. You grow all your boys so big around here? Now, if I could just get some help with my car I’ll be happy to..."],
 ['Emmett',"Best take her up and see Chief of Police Rollins. He’ll know what to do with her."],
 ['Sharon',"Do with me? I... Hey, my bag! Wait a minute!"]
]);
export const LATER_PAGES227=Object.freeze({
 23:make(23,[
 ['Barney White',"Nope. No rooms. No rooms t’all."],
 ['Reed',"I find that hard to believe, friend. Look, my brother-in-law and I have been driving all day. Surely, you must have something."],
 ['Chief Rollins',"Problem, Barney?"],
 ['Barney White',"Told these fellas I got no rooms, Chief. They don’t seem to listen none too good."],
 ['Reed',"Look, Chief, we’ve been driving a long haul and we’re both tired. I can promise we’ll be on our way again at first light."],
 ['Chief Rollins',"We’re a long ways off the usual interstate routes. Not used to seeing strangers. Mind if I ask your business in these parts?"],
 ['Reed',"Strictly passing through, Chief."],
 ['Chief Rollins',"Seems reasonable enough. Give ’em a room for the night, Barney. On the second floor."],
 ['Barney White',"Oh, all right. Here’s your key. Check-out’s at 9 A.M.—sharp!"]
 ]),
 24:make(24,[
 ['Johnny',"Well, they sure don’t get the congeniality award. Anybody’d think we had horns or something."],
 ['Reed',"In their eyes we very nearly do, Johnny, if my theory is correct. Sue, honey, are you with us?"],
 ['Sue',"Right here, darling. I’ve finished scouting the premises. It looks like we’re the only guests, although there are clothes and a bag in another room on this floor. The rest of the rooms are empty."],
 ['Sue',"But there’s one room on the fourth floor that’s locked. And it’s a good bet that’s where they’re keeping Sharon."],
 ['Johnny',"I’ll mosey up and see what’s going down."],
 ['Reed',"I started working on this equipment after our second encounter with the Super-Skrull. I’d hoped we’d never have to use it."],
 ['Sue',"Well, darling?"],
 ['Reed',"I’m afraid the tests are positive, Sue. We have inadvertently committed an almost unforgivable crime against the people of this community. An old ghost has come back to haunt us."]
 ]),
 25:make(25,[
 ['Ben',"I wuz beginnin’ ta think it wuz never gonna get dark enough."],
 ['Ben',"Hmph. Some fancy town Johnny’s pal got herself lost in. Sure don’t look like a Skrull hide-out."],
 ['Ben',"Well well. Lotsa sounds from inside. Looks like everybody ain’t gone beddy-bye after all."],
 ['Ben',"This factory complex looks newer than th’ town. Look at this! I think I just hit th’ jackpot!"]
 ]),
 26:make(26,[
 ['Ben',"All this hardware looks more up Reed’s street ta figger out, but one thing fer sure... a toy town like this ain’t got no use fer a complex this size."],
 ['Ben',"Now what’s goin’ on down there? They’ve drained all th’ milk outta that one tank, but I don’t see no feeder lines."],
 ['Ben',"How are they gonna refill... Wait a sec. What’s happenin’?! Holy cats! It filled itself! The milk is actually growing in the vat!"],
 ['Ben',"Aw, nuts..."]
 ]),
 27:make(27,[['Johnny',"No sign of guards. This is the only room that’s locked."],['Johnny',"No time to get all delicate. If they are holding Sharon, it’ll be in here."],['Johnny',"Flame on!"],['Johnny',"Sharon!"]]),
 28:make(28,[
 ['Sharon',"Ohh... Oh, Johnny, is it you? Is it really you?"],
 ['Johnny',"Take it easy, Shar, we’ll have you outta here in no time."],
 ['Johnny',"Easy now. Easy! Can you walk? I could carry you if..."],
 ['Sharon',"No... lemme... do it. My legs feel like they’ll never move again if they don’t now."],
 ['Sue',"Good grief! Is that Sharon? Get her to a bed, quickly."],
 ['Reed',"She looks almost dead!"],
 ['Sue',"Don’t worry now, dear. You’re safe with us! Here, drink this!"],
 ['Sharon',"Anything as long as it ain’t milk! I’m so glad you came... all of you! But what’s going on here? Do you know?"],
 ['Sue',"I’m afraid we do, Sharon. In many ways it’s all our fault! It started many years ago. We hadn’t been the Fantastic Four very long..."]
 ]),
 29:make(29,[
 ['Sue',"The effect of our bombardment by cosmic rays had not worked its full effect on poor Ben in those days. He did not look as he looks now, and was not as strong."],
 ['Sue',"Each of us was accused of crimes we had not committed. Only after we four had been hounded into captivity was the truth discovered."],
 ['Sue',"The Fantastic Four had not committed those crimes. Rather, it was a quartet of alien shape-changers! That was our first encounter with the Skrulls."]
 ]),
 30:make(30,[
 ['Sue',"Although one of the masqueraders escaped, we were able to capture the other three and learn of their plans."],
 ['Reed',"Those are some of Earth’s most powerful warriors."],
 ['Sue',"Our desperate gamble succeeded. The Skrull warship departed. Then we had to deal with our three prisoners."],
 ['Skrull',"Don’t kill us! Don’t! Don’t! We promise to cause no more harm! We’ll live in peace amongst you!"],
 ['Skrull',"We swear it!"],
 ['Reed',"So be it! But to be certain, you must undergo one last change."],
 ['Sue',"And so the Skrulls became the most peaceful creatures on Earth, grazing contentedly in a pasture."],
 ['Reed',"So ends the menace of the Skrulls!"],
 ['Ben',"Yeah, but I’ve got a feelin’ there’s even worse trouble ahead."]
 ]),
 31:make(31,[
 ['Sue',"The three transformed cows must have been mingled with a local farmer’s herd."],
 ['Sharon',"Wait a minute! Are you tellin’ me this whole town got whacko... from drinkin’ Skrull milk?!"],
 ['Reed',"Not exactly, Miss Selleck. I believe the problem arises from the fact that each Skrull is a living unstable molecule."],
 ['Reed',"This fictional milk could have a life of its own. Since the townsfolk are not true Skrulls, I believe we can rectify the situation."],
 ['Johnny',"Holy cow! We got company!"],
 ['Sue',"Johnny—flame on!"],
 ['Sharon',"Not again! Oh, not again!"]
 ]),
 32:make(32,[['Ben',"Hey, kiddies, do you know what time it is? It’s clobberin’ time!"]]),
 33:make(33,[['Ben',"That’s a little better. Now I can move at least. But I gotta be careful. Gotta keep remindin’ myself these ain’t real Skrulls."],['Ben',"These poor folks had no more choice in becomin’ what they’ve become than I had when th’ cosmic rays zapped me."]]),
 34:make(34,[['Johnny',"They’re wild—insane! We need to contain them without hurting them."],['Sue',"No good, Johnny. This one doesn’t seem bothered by your flame."],['Sharon',"Do something! Do anything!"],['Sue',"Don’t worry, Sharon. My force-field has held back the Hulk!"]]),
 35:make(35,[['Reed',"Incredible! Even the common flora has been affected by the Skrull milk."],['Reed',"Without the fictional treatment, I have no hope of quickly restoring these townspeople to human form."],['Reed',"It’s working! This is effective against the unnatural shape-changing influence."]]),
 36:make(36,[['Sue',"Is it over, darling? Are they going to be all right?"],['Reed',"They’re not harmed. The shock of being forced back to normal has simply knocked them out."],['Ben',"Not fer a while yet, Suzie. I got a whole factory fulla them freaks."],['Reed',"We must act fast to be sure this is ended, here and now, forever. Ben, get the Fantasticar ready."]]),
 37:make(37,[
 ['Ben',"Okay, Stretcho, the ol’ flyin’ bathtub’s ready."],
 ['Reed',"Keep alert, people."],
 ['Sue',"Don’t worry, darling. We’ll be ready."],
 ['Sharon',"Is that little canister gonna be enough t’do this whole area?"],
 ['Johnny',"Sure, Shar. According to Reed that stuff replicates, so the sprayer’s almost always full."],
 ['Sue',"That’s why Reed was so concerned about recovering the original container."],
 ['Sharon',"I’m not sure I understand how you had that stuff mixed up already anyway."],
 ['Sue',"Reed prepared it after we realized what the problem might be. We de-briefed Julie on your call to her and learned of your allergy to dairy products. Given that, and the locale, Reed put two and two together and came up cow Skrulls."]
 ]),
 38:make(38,[
 ['Reed',"And so, Chief, Fantastic Four Inc. will establish a trust fund to cover the rehabilitation and reorganization of King’s Crossing."],
 ['Chief Rollins',"I’m sure we all appreciate that, Mister Fantastic. But seems to me like there’s no way ’round the fact that we all come up a lot o’ years short on our lives."],
 ['Sue',"Not exactly, Chief. None of you were conscious of the passage of time in your pseudo-Skrull states, true..."],
 ['Reed',"My examinations have shown a happy side effect. None of you are any older than you were six years ago, and all of you are much healthier!"],
 ['Chief Rollins',"Well, then—guess we don’t have a whole lot to complain about, do we?"],
 ['Reed',"I’m glad to hear you say that, Chief. And with our help you’ll be back to contemporary status in no time."],
 ['Sue',"Good luck, Chief!"],
 ['Sharon',"So that’s how it all ends? Everything’s sweetness and light, and everyone’s happy?"],
 ['Reed',"There is a tendency to simply breathe a sigh of relief here. But we were in fact very, very lucky."],
 ['Guard',"Hi, Bob! Usual weekly delivery?"]
 ])
});
export const PAGE_BUNDLES227=Object.freeze({23:[23],24:[24],25:[25],26:[26],27:[27],28:[28],29:[29,30],31:[31],32:[32,33],34:[34],37:[35,36,37],38:[38]});
export const pageBundle227=page=>(PAGE_BUNDLES227[page]||[page]).flatMap(p=>LATER_PAGES227[p]||[]);
