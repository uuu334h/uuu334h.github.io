import sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
R={
'gender':'Last letter: consonant or -й = он, -а/-я = она, -о/-е = оно. Words for men are он. Words in -ь: learn each one.',
'plural':'-ы, or -и after к г х ж ш ч щ and for soft words. Оно words: -о → -а, -е → -я. Some very common words are irregular.',
'poss':'Мой, твой, наш, ваш agree with the thing owned. Его, её, их never change.',
'eto':'“This is…” = это, always. “This + noun” = этот, эта, это, эти.',
'adj':'он -ый/-ий/-ой, она -ая/-яя, оно -ое/-ее, они -ые/-ие.',
'adv':'How? Where the weather or a place is described? Use the -о word. Describing a thing: use the adjective.',
'quest':'где = in what place, куда = to where, откуда = from where. Чей agrees with the thing.',
'umenya':'У + owner in the genitive (меня, тебя, него, неё, нас, вас, них). The thing owned stays nominative.',
'v1':'-ю, -ешь, -ет, -ем, -ете, -ют',
'v2':'-ю/-у, -ишь, -ит, -им, -ите, -ят/-ат',
'v2mut':'Only the я form changes: д, з → ж · т → ч · с → ш · б п в м → + л',
'v1b':'Learn я and ты together; the other forms follow ты. Stressed ending: ё.',
'virr':'хочу, хочешь, хочет, хотим, хотите, хотят · ем, ешь, ест, едим, едите, едят',
'vova':'-овать → -ую, -уешь. Давать, вставать, уставать → -аю, -аёшь.',
'vrefl':'Conjugate as usual, then add -ся after a consonant and -сь after a vowel.',
'uchit':'учиться = be a student; учить = memorise something; изучать = study a subject; заниматься = sit down to study, do an activity.',
'past':'-л he, -ла she, -ло it, -ли several and вы.',
'pastirr':'идти → шёл, шла, шли · мочь → мог, могла · есть → ел, ела',
'budu':'буду, будешь, будет, будем, будете, будут + plain infinitive.',
}
out=[]
for l in t.split('\n'):
    out.append(l)
    if l.startswith('## '):
        i=l[3:].split(' | ')[0]
        if i in R and '\nR ' not in t.split('## '+i+' |')[1].split('\n## ')[0]: out.append('R '+R[i])
t='\n'.join(out)
t=t.replace('Где моло́ко́?','Где молоко́?').replace('поня́л, поняла́ · был','по́нял, поняла́ · был')
t=t.replace("- Мы {=у́чим|у́чимся|занима́емся} стихи́.","-* Мы {=у́чим|у́чимся|занима́емся} стихи́.")
open(p,'w',encoding='utf-8').write(t)
