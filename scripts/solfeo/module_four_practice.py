"""Measured, non-graded singing routines, shared by all fifteen tonalities."""
import re

def build_practices(d, book, api):
    tr, para, diagram, keyname, seq = (api[k] for k in ('tr','para','diagram','keyname','seq'))
    def octave(p, n=1):
        return re.sub(r'-?\d+$', lambda m: str(int(m[0])+n), p)
    def event(p,duration=4):
        return {'pitch':p,'dur':duration}
    def degree(p):
        return int(re.search(r'-?\d+$',p)[0])*7+'CDEFGAB'.index(p[0])
    def measured(title,bars,per_line=3):
        rows=[];heights=[]
        # Three bars per system leave room for accidentals and readable eighth notes.
        for at in range(0,len(bars),per_line):
            part=bars[at:at+per_line]
            pitches=[e['pitch'] for bar in part for e in bar]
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
            if at+per_line>=len(bars):r['barStyles'][str(len(part)-1)]='final'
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
    # Indices run from the lowest to the highest of four chord tones.
    # Seven bars of quarters alternate direction, then the root lasts four beats.
    contours=[
        '0123 2101 2321 0210 1232 1012 3212',
        '0212 3210 1232 1012 3121 0232 1201',
        '0121 2321 0201 2123 2102 1201 2321',
        '0123 2102 3210 2321 0232 1020 1232',
    ]
    # For high roots, start on the second pitch of an inversion. No octave
    # folding within a phrase. The accompaniment and the staff use one voicing.
    inverted=[
        '1232 1012 3101 2321 0121 3212 3210',
        '1321 0123 2121 0121 3231 0123 2123',
        '1012 3212 3101 2323 1210 1231 0123',
        '1231 0123 1012 3101 3210 1231 0123',
    ]
    chordModels=[]
    for i,chord in enumerate(d['chords']):
        dominant=i%2==1
        tones=list(chord)
        if degree(tones[0])<degree('B3'):
            tones=[octave(p) for p in tones]
        root=tones[0]
        pattern=contours[i]
        if degree(tones[-1])>degree('F5'):
            # Fifth below the root for triads, seventh below it for V7.
            bass=tones[3 if dominant else 2]
            tones=[octave(bass,-1),*tones[:3]]
            pattern=inverted[i]
        bars=[[event(tones[int(j)]) for j in bar] for bar in pattern.split()]
        bars.append([event(root,1)])
        key=keyname(d,i>=2);keyEn=keyname(d,i>=2,True)
        title=tr(f'V7 de {key}' if dominant else f'Tríada {"menor" if i==2 else "mayor"} · {key}',f'V7 of {keyEn}' if dominant else f'{"Minor" if i==2 else "Major"} triad · {keyEn}')
        opening=[n['pitch'] for n in bars[0]]
        chordModels.extend([para(f'<b>{title}.</b> Comienza cantando {seq(opening)}. Sigue los cambios de dirección hasta volver a {seq([root])}.',
                                f'<b>{api["translations"].get(title,title)}.</b> Start by singing {seq(opening,True)}. Follow the changes of direction back to {seq([root],True)}.'),measured(title,bars,4)])
    result.append(page('Variaciones de arpegios de tríadas y dominantes','Triad and dominant seventh arpeggio variations',
        'Escucha y canta cada arpegio en ocho compases de 4/4. Alterna los ascensos y descensos sin perder el pulso. Canta cuatro negras por compás y sostén la redonda final durante cuatro tiempos.',
        'Listen to each eight-bar arpeggio in 4/4, then sing it. Alternate upward and downward motion with a steady beat. Sing four quarter notes per bar and hold the final whole note for four beats.',chordModels))
    # Keep each opening cue immediately above its own two systems.
    result[-1]['layout']='full-width'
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
