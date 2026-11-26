"""Measured, non-graded singing routines, shared by all fifteen tonalities."""
import re

def build_practices(d, book, api):
    tr, para, diagram, keyname, seq = (api[k] for k in ('tr','para','diagram','keyname','seq'))
    def octave(p, n=1):
        return re.sub(r'-?\d+$', lambda m: str(int(m[0])+n), p)
    def event(p,duration=4):
        return {'pitch':p,'dur':duration}
    def measured(title,bars,labels=None):
        rows=[];heights=[]
        # Three bars per system leave room for accidentals and readable eighth notes.
        for at in range(0,len(bars),3):
            part=bars[at:at+3]
            pitches=[e['pitch'] for bar in part for e in bar]
            degree=lambda p:int(re.search(r'-?\d+$',p)[0])*7+'CDEFGAB'.index(p[0])
            relative=[degree(p)-degree('E4') for p in pitches]
            top=max(62,max(relative)*3.4+36)
            height=top+max(45,-min(relative)*3.4+28)
            beams=[];index=0
            for bar in part:
                for j in range(len(bar)-1):
                    if bar[j]['dur']==bar[j+1]['dur']==8:
                        beams.append([index+j,index+j+1])
                index+=len(bar)
            r={'key':d['fifths'],'space':6.8,'topOffset':top,'bars':part,'centerWholeMeasures':True,
               'proportionalBars':True,'accidentalSpacing':True,'notePadding':20,'beams':beams,'barStyles':{}}
            if at==0:r.update(meter='4/4',title=title)
            if at+3>=len(bars):r['barStyles'][str(len(part)-1)]='final'
            rows.append(r);heights.append(height)
        block=diagram(book,d,rows,heights,continuous=True)
        book['vectors'][block['vector']]['minDisplayWidth']=1100
        return block
    def pack(pitches,durations):
        bars=[];bar=[];beats=0
        for p,v in zip(pitches,durations):
            bar.append(event(p,v));beats+=4/v
            if beats==4:bars.append(bar);bar=[];beats=0
            assert beats<4
        assert not bar
        return bars
    def page(es,en,description,english,models):
        return {'title':tr(es,en),'blocks':[para(description,english)]+models}
    result=[]
    forms=[('major','mayor','major'),('natural','menor natural','natural minor'),('harmonic','menor armónica','harmonic minor'),('melodic','menor melódica','melodic minor')]
    rhythm=[2,4,8,8,2,4,8,8]
    for form,es,en in forms:
        up=d['notes'][form];down=list(reversed(d['notes']['natural' if form=='melodic' else form]))
        bars=pack(up,rhythm)+pack(down,list(reversed(rhythm)))+[[event(up[0],1)]]
        key=keyname(d,form!='major');keyEn=keyname(d,form!='major',True)
        title=tr(f'{key} {es.removeprefix("menor ")}' if form!='major' else f'{key} · variación rítmica',f'{keyEn} · {en.removesuffix(" minor")}' if form!='major' else f'{keyEn} · rhythmic variation')
        result.append(page(title,api['translations'].get(title,title),
            'Canta la escala ascendente y descendente respetando las figuras: blanca = 2 tiempos, negra = 1 y corchea = medio tiempo. Marca cuatro pulsos por compás. El descenso refleja el ritmo del ascenso; termina sosteniendo la tónica durante cuatro tiempos. Escucha, canta con el modelo y repite sin él. No hay preguntas ni calificación.'+(' Al descender, VI y VII vuelven a la menor natural.' if form=='melodic' else ''),
            'Sing the scale up and down, respecting the values: half note = 2 beats, quarter = 1, eighth = half a beat. Keep four beats per bar. The descent mirrors the ascending rhythm; finish by holding the tonic for four beats. Listen, sing with the model, then repeat alone. No questions or grading.'+(' Descending, VI and VII return to natural minor.' if form=='melodic' else ''),
            [measured(title,bars)]))
    chordModels=[]
    for i,chord in enumerate(d['chords']):
        dominant=i%2==1
        base=chord if dominant else chord[:3]
        stream=[octave(base[j%len(base)],j//len(base)) for j in range(12)]
        starts=range(len(base)+1)
        up=[stream[start:start+4] for start in starts]
        degree=lambda p:int(re.search(r'-?\d+$',p)[0])*7+'CDEFGAB'.index(p[0])
        # Preserve every group; the approved upper limit takes priority over the low floor.
        while max(degree(p) for bar in up for p in bar)>degree('C6'):
            up=[[octave(p,-1) for p in bar] for bar in up]
            base=[octave(p,-1) for p in base]
        down=[list(reversed(bar)) for bar in reversed(up)]
        bars=[[event(p) for p in bar] for bar in up+down]+[[event(base[0],1)]]
        key=keyname(d,i>=2);keyEn=keyname(d,i>=2,True)
        title=tr(f'V7 de {key}' if dominant else f'Tríada {"menor" if i==2 else "mayor"} · {key}',f'V7 of {keyEn}' if dominant else f'{"Minor" if i==2 else "Major"} triad · {keyEn}')
        chordModels.extend([para(f'<b>{title}.</b> Canta primero el arpegio de referencia: {seq(chord)}. Después practica los grupos de negras escritos abajo, ascendiendo y descendiendo. Cierra en la misma fundamental inicial.',
                                f'<b>{api["translations"].get(title,title)}.</b> First sing the reference arpeggio: {seq(chord,True)}. Then practise the written quarter-note groups up and down. Finish on the original root.'),measured(title,bars)])
    result.append(page('Progresiones de tríadas y dominantes','Triad and dominant progressions',
        'Cuatro notas por compás, todas negras. Desplaza el grupo por los componentes del acorde hasta el registro superior; vuelve invirtiendo el recorrido. Practica por separado la tríada mayor, V7 mayor, la tríada menor y V7 menor. La última redonda cierra en la fundamental.',
        'Four quarter notes per bar. Shift the group through the chord tones into the upper register, then reverse the route. Practise the major triad, major V7, minor triad and minor V7 separately. The final whole note closes on the root.',chordModels))
    groups=[]
    for form,es,en in forms:
        ascending=d['notes'][form];descending=d['notes']['natural' if form=='melodic' else form]
        up=[ascending[i:i+4] for i in range(5)]
        down=[list(reversed(descending[i:i+4])) for i in reversed(range(5))]
        bars=[[event(p) for p in bar] for bar in up+down]+[[event(ascending[0],1)]]
        title=tr(f'Grupos de cuatro · {keyname(d,form!="major")} · {es}',f'Groups of four · {keyname(d,form!="major",True)} · {en}')
        groups.append(measured(title,bars))
    result.append(page('Progresión por cuartas: cuatro grados consecutivos','Progression in fourths: four consecutive degrees',
        'Canta cuatro grados seguidos en negras y comienza cada compás un grado más arriba: I–II–III–IV; II–III–IV–V; III–IV–V–VI; IV–V–VI–VII; V–VI–VII–VIII. Desciende invirtiendo esos grupos hasta I y sostén la tónica final. Son grupos que abarcan una cuarta, no saltos entre todas las notas. Practica la mayor y las tres formas menores; la melódica baja natural.',
        'Sing four consecutive degrees in quarter notes, starting each bar one degree higher: I–II–III–IV; II–III–IV–V; III–IV–V–VI; IV–V–VI–VII; V–VI–VII–VIII. Reverse these groups to descend to I and hold the final tonic. Each group spans a fourth; the notes move by step. Practise major and the three minor forms; melodic minor descends naturally.',groups))
    return result
