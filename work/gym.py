# -*- coding: utf-8 -*-
# data for endless practice: noun and adjective tables, verb tables, sentence frames
import sys,json,re
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *; from stresser import Stresser
R=load(W+'/dl/russian-dictionary'); st=Stresser(W+'/data/stress.pkl',W+'/content/over.txt')
rank={(k,ix):i for i,(k,b,ix,v) in enumerate(json.load(open(W+'/data/rank.json')))}
def one(v): return tidy(re.split(r'[,/;]',v)[0].strip()) if v else ''
def get(k,w):
    c=[(rank.get((k,i),99999),i) for i,r in enumerate(R[k]) if strip(r['bare'])==w]
    return R[k][min(c)[1]] if c else None
N="""друг|P|amigo|m|amigos
подруга|P|amiga|f|amigas
брат|K|hermano|m|hermanos
сестра|K|hermana|f|hermanas
учитель|P|profesor|m|profesores
врач|P|médico|m|médicos
сосед|P|vecino|m|vecinos
соседка|P|vecina|f|vecinas
студент|P|estudiante|m|estudiantes
студентка|P|estudiante|f|estudiantes
девушка|P|chica|f|chicas
мальчик|P|niño|m|niños
кот|A|gato|m|gatos
собака|A|perro|m|perros
ресторан|L|restaurante|m|restaurantes
музей|L|museo|m|museos
театр|L|teatro|m|teatros
школа|L|colegio|m|colegios
город|L|ciudad|f|ciudades
магазин|L|tienda|f|tiendas
библиотека|L|biblioteca|f|bibliotecas
гостиница|L|hotel|m|hoteles
квартира|L|piso|m|pisos
комната|L|habitación|f|habitaciones
дом|L|casa|f|casas
парк|L|parque|m|parques
университет|L|universidad|f|universidades
здание|L|edificio|m|edificios
улица|O|calle|f|calles
площадь|O|plaza|f|plazas
вокзал|O|estación|f|estaciones
рынок|O|mercado|m|mercados
концерт|E|concierto|m|conciertos
экзамен|E|examen|m|exámenes
урок|E|clase|f|clases
книга|R|libro|m|libros
письмо|R|carta|f|cartas
машина|T|coche|m|coches
телефон|T|teléfono|m|teléfonos
словарь|R|diccionario|m|diccionarios
тетрадь|R|cuaderno|m|cuadernos
окно|T|ventana|f|ventanas
платье|T|vestido|m|vestidos
куртка|T|chaqueta|f|chaquetas
сумка|T|bolso|m|bolsos
зонт|T|paraguas|m|paraguas
песня|R|canción|f|canciones
фильм|R|película|f|películas"""
J="""новый|LOTEPR|nuevo|nueva|nuevos|nuevas
старый|LOTR|viejo|vieja|viejos|viejas
большой|LOTA|grande|grande|grandes|grandes
маленький|LOTAK|pequeño|pequeña|pequeños|pequeñas
красивый|LOTPA|bonito|bonita|bonitos|bonitas
интересный|LER|interesante|interesante|interesantes|interesantes
дорогой|LT|caro|cara|caros|caras
русский|LOPRE|ruso|rusa|rusos|rusas
хороший|LTEPAR|bueno|buena|buenos|buenas
первый|LER|^primer|^primera|^primeros|^primeras
молодой|P|joven|joven|jóvenes|jóvenes
чёрный|TA|negro|negra|negros|negras
синий|T|azul|azul|azules|azules
мой|PAKTR|*mi|*mi|*mis|*mis
твой|PAKTR|*tu|*tu|*tus|*tus
наш|PKLTROEA|*nuestro|*nuestra|*nuestros|*nuestras
этот|PLTROEA|*este|*esta|*estos|*estas"""
# frame: case | classes | number s/p/b | russian | spanish
F="""prep|L|b|Мы были в #.|Estuvimos en {}.
prep|O|b|Мы встретились на #.|Nos encontramos en {}.
prep|E|b|Вчера я был на #.|Ayer estuve en {}.
prep|PKR|b|Он рассказывал о #.|Hablaba de {}.
prep|PK|b|Я часто думаю о #.|Pienso mucho en {}.
acc|PKA|b|Я вижу #.|Veo a {}.
acc|TRL|b|Я вижу #.|Veo {}.
acc|TR|b|Она купила #.|Ha comprado {}.
acc|L|b|Завтра мы идём в #.|Mañana vamos a {}.
acc|O|s|Мы идём на #.|Vamos a {}.
acc|E|s|Я иду на #.|Voy a {}.
acc|PK|b|Он ждёт #.|Espera a {}.
acc|TR|b|Я ищу #.|Busco {}.
acc|PK|b|Вы знаете #?|¿Conoce a {}?
gen|PK|b|Это машина #.|Es el coche de {}.
gen|LO|b|Мы живём недалеко от #.|Vivimos cerca de {}.
gen|L|b|Она вернулась из #.|Ha vuelto de {}.
gen|PK|b|Это подарок для #.|Es un regalo para {}.
gen|PK|b|Вчера мы были у #.|Ayer estuvimos en casa de {}.
gen|E|s|После # мы пошли домой.|Después de {} nos fuimos a casa.
gen|LTRP|p|Здесь нет #.|Aquí no hay {bare}.
gen|L|p|В городе много #.|En la ciudad hay {many}.
dat|PK|b|Я позвонил #.|Llamé a {}.
dat|PK|b|Она помогает #.|Ayuda a {}.
dat|PK|b|Мы идём к #.|Vamos a casa de {}.
dat|O|b|Мы гуляли по #.|Paseamos por {}.
dat|PK|b|Он пишет #.|Escribe a {}.
dat|E|s|Я готовлюсь к #.|Me preparo para {}.
ins|PKA|b|Я гуляю с #.|Paseo con {}.
ins|PK|b|Она разговаривает с #.|Está hablando con {}.
ins|LO|b|Кафе рядом с #.|La cafetería está al lado de {}.
ins|LO|s|Мы встретились перед #.|Nos encontramos delante de {}.
ins|PK|b|Он гордится #.|Está orgulloso de {}.
ins|E|s|Перед # я пью кофе.|Antes de {} tomo café."""
bad=[]
def nf(w):
    r=get('nouns',w); f=[one(r[c]) for c in NC]
    if w=='зонт': pass
    if not all(f): bad.append((w,f))
    return f
ADJ=[f'decl_{g}_{c}' for g in ('m','f','n','pl') for c in ('nom','gen','dat','acc','inst','prep')]
NASH='наш на́шего на́шему наш на́шим на́шем|на́ша на́шей на́шей на́шу на́шей на́шей|на́ше на́шего на́шему на́ше на́шим на́шем|на́ши на́ших на́шим на́ши на́шими на́ших'
def af(w):
    if w=='наш': return NASH.replace('|',' ').split()
    r=get('adjectives',w); f=[one(r[c]) for c in ADJ]
    if not all(f): bad.append((w,f))
    return f
nouns=[]
for l in N.split('\n'):
    w,c,es,g,pl=l.split('|'); r=get('nouns',w); nouns.append([c,(r['gender'] or 'm')[0],nf(w),es,g,pl])
adjs=[[[c,[a,b,c2,d]],af(w)] for w,c,a,b,c2,d in (l.split('|') for l in J.split('\n'))]
V="""делать|hacer;говорить|hablar, decir;жить|vivir;знать|saber;работать|trabajar;читать|leer;писать|escribir;идти|ir a pie;ходить|ir a menudo;ехать|ir en transporte;ездить|ir a menudo en transporte;хотеть|querer;мочь|poder;любить|querer, gustar;видеть|ver;смотреть|mirar;слушать|escuchar;слышать|oír;думать|pensar;понимать|entender;учить|aprender;учиться|estudiar;есть|comer;пить|beber;спать|dormir;вставать|levantarse;ложиться|acostarse;готовить|cocinar;покупать|comprar;платить|pagar;искать|buscar;ждать|esperar;давать|dar;брать|coger;звонить|llamar;помогать|ayudar;отвечать|contestar;спрашивать|preguntar;играть|jugar;гулять|pasear;сидеть|estar sentado;стоять|estar de pie;лежать|estar tumbado;петь|cantar;танцевать|bailar;рисовать|dibujar;путешествовать|viajar;заниматься|estudiar, dedicarse;улыбаться|sonreír;бояться|tener miedo;просить|pedir;носить|llevar;мыть|lavar;открывать|abrir;закрывать|cerrar;забывать|olvidar;помнить|recordar;стараться|esforzarse"""
P="""сделать|hacer;сказать|decir;пойти|ir a pie;поехать|ir en transporte;прийти|venir a pie;приехать|venir en transporte;уйти|irse;написать|escribir;прочитать|leer;купить|comprar;взять|coger;дать|dar;понять|entender;найти|encontrar;забыть|olvidar;помочь|ayudar;позвонить|llamar;ответить|contestar;спросить|preguntar;встать|levantarse;лечь|acostarse;сесть|sentarse;начать|empezar;закончить|terminar;приготовить|cocinar;открыть|abrir;закрыть|cerrar;выучить|aprender;увидеть|ver;вернуться|volver;встретиться|verse, quedar;подождать|esperar;заплатить|pagar;рассказать|contar;показать|enseñar;узнать|enterarse;решить|decidir;остаться|quedarse;принести|traer;выпить|beber;съесть|comer"""
def vb(s,pf):
    o=[]
    for x in s.split(';'):
        w,es=x.split('|'); r=get('verbs',w); f=[one(r[c]) for c in VC]
        if not all(f[2:]): bad.append((w,f))
        o.append([tidy(r['accented']),es,pf,f[6:],f[2:6],f[:2]])
    return o
verbs=vb(V,0)+vb(P,1)
frames=[]
for l in F.split('\n'):
    c,cl,n,ru,es=l.split('|'); frames.append([c,cl,n,st.text(ru),es])
print('gaps',bad); st.report()
json.dump({'n':nouns,'a':adjs,'v':verbs,'f':frames},open(W+'/out/data/gym.json','w'),ensure_ascii=False,separators=(',',':'))
for v in verbs[:3]+verbs[-3:]: print(v)
print(nouns[0],adjs[0][0],len(verbs))
