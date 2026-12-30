"""LMM Solfeo Aplicado - deterministic, editable PDF renderer. Python 3 + reportlab."""
from pathlib import Path
import json, math, os
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, Color, white
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
ROOT=Path(__file__).resolve().parent
FONT_DIR=Path(os.environ.get('LMM_FONT_DIR','/System/Library/Fonts/Supplemental'))
for name,file in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(FONT_DIR/file)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
INK=HexColor('#252723'); GRAY=HexColor('#686d67'); ORANGE=HexColor('#df670b'); PALE=HexColor('#fff3e7'); LINE=HexColor('#d7ddd5'); GREEN=HexColor('#265b4d')
W,H=595.28,841.89; M=40; CW=W-2*M
STYLE=ParagraphStyle('body',fontName='Body',fontSize=11,leading=14.5,textColor=INK,spaceAfter=8)
SMALL=ParagraphStyle('small',parent=STYLE,fontSize=9,leading=11.5)
HEAD=ParagraphStyle('head',parent=STYLE,fontName='Bold',fontSize=13,leading=16,textColor=GREEN)
GL=json.loads((ROOT/'music-glyphs.json').read_text())['glyphs']
DATA=json.loads((ROOT/'content.es.json').read_text())
OUT=ROOT.parent/'LMM-Solfeo-Aplicado-Ampliado.pdf'
c=canvas.Canvas(str(OUT),pagesize=(W,H)); c.setTitle('Solfeo Aplicado | Latin Music Mastery | Edición de revisión'); c.setAuthor('Latin Music Mastery'); c.setSubject('Manual de estudio, repertorio original y evaluaciones; edición 0.3')

def label(t,x,y,size=9,color=INK,bold=False,center=False):
    c.setFillColor(color); c.setFont('Bold' if bold else 'Body',size)
    (c.drawCentredString if center else c.drawString)(x,y,t)

def glyph(code,x,y,size=36):
    g=GL.get(str(code)); assert g is not None,hex(code)
    c.saveState(); c.translate(x,y); c.scale(size/1000,size/1000); c.setFillColor(INK)
    p=c.beginPath(); px=py=0
    for cmd in g['commands']:
        a=cmd['args']; k=cmd['command']
        if k=='moveTo': p.moveTo(*a); px,py=a
        elif k=='lineTo': p.lineTo(*a); px,py=a
        elif k=='quadraticCurveTo':
            qx,qy,ex,ey=a; p.curveTo(px+2*(qx-px)/3,py+2*(qy-py)/3,ex+2*(qx-ex)/3,ey+2*(qy-ey)/3,ex,ey); px,py=ex,ey
        elif k=='bezierCurveTo': p.curveTo(*a); px,py=a[-2:]
        elif k=='closePath': p.close()
        else: raise ValueError(k)
    c.drawPath(p,fill=1,stroke=0); c.restoreState()

def paragraph(text,y,style=STYLE,x=M,width=CW):
    p=Paragraph(text,style); _,h=p.wrap(width,700); p.drawOn(c,x,y-h); return y-h-7

def staff(x,y,width=430,clef='G',space=9):
    c.setLineWidth(.55); c.setStrokeColor(GRAY)
    for i in range(5): c.line(x,y+i*space,x+width,y+i*space)
    if clef=='G': glyph(0xe050,x+7,y+space,space*4)
    elif clef=='F': glyph(0xe062,x+7,y+space*3,space*4)
    elif clef=='C': glyph(0xe05c,x+7,y+space*2,space*4)
    elif clef=='T': glyph(0xe05c,x+7,y+space*3,space*4)
    elif clef=='S': glyph(0xe05c,x+7,y,space*4)
    elif clef=='P': glyph(0xe069,x+7,y+space*2,space*4)

LETTERS='CDEFGAB'
def degree(n): return int(n[-1])*7+LETTERS.index(n[0])
def note(n,x,y,clef='G',dur=4,space=9,head=None,acc=True,stem=True):
    base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]
    d=degree(n)-degree(base); ny=y+d*space/2
    head_code=head or (0xe0a2 if dur==1 else 0xe0a3 if dur==2 else 0xe0a4)
    ledger_center=x+GL[str(head_code)]['advance']*space*4/2000 if head_code==0xe0a2 else x+5
    c.setStrokeColor(INK); c.setLineWidth(.7)
    for k in range(-2,d-1,-2) if d<0 else range(10,d+1,2): c.line(ledger_center-9,y+k*space/2,ledger_center+9,y+k*space/2)
    accidental=n[1:-1]
    if accidental and acc: glyph({'b':0xe260,'#':0xe262,'n':0xe261,'##':0xe263,'bb':0xe264}[accidental],x-12,ny,space*3.5)
    glyph(head_code,x,ny,space*4)
    if dur!=1 and stem:
        sx=x+space*1.16; c.line(sx,ny+1,sx,ny+space*3.5)
        if dur>=8: glyph(0xe240+2*(int(math.log2(dur))-3),sx,ny+space*3.5,space*4)
    return ny

def sequence(notes,x,y,width=CW,clef='G',dur=1,labels=None,bars=None):
    staff(x,y,width,clef); start=x+55; dx=(width-75)/max(len(notes)-1,1)
    for i,n in enumerate(notes):
        nx=start+i*dx
        if n: note(n,nx,y,clef,dur)
        if labels: label(labels[i],nx+4,y-23,8,GRAY,center=True)
    if bars:
        for i in bars:
            xx=start+(i-.45)*dx; c.line(xx,y,xx,y+36)

HEADS={'normal':0xe0a4,'x':0xe0a9,'ornate-x':0xe0aa,'plus':0xe0af,'circled':0xe0e8,'slash':0xe100,'slashed':0xe0cf,'diamond':0xe0db,'triangle-down':0xe0c7,'triangle-up':0xe0be,'square':0xe1b3}

def diagram(b,y):
    kind=b['kind']; h=b.get('height',160); top=y; bottom=y-h
    if kind=='staves':
        rows=b['rows']; step=h/len(rows)
        for i,r in enumerate(rows):
            yy=top-i*step-65
            if r.get('title'): label(r['title'],M,top-i*step-10,9,GREEN,True)
            sequence(r['notes'],M,yy,CW,r.get('clef','G'),r.get('duration',1),r.get('labels'),r.get('bars'))
    elif kind=='staffmap':
        x=M+25; yy=top-100; staff(x,yy,265,'G',12)
        for i in range(5): label(str(i+1),x+290,yy+i*12-3,10,ORANGE,True)
        for i in range(4): label(str(i+1),x+335,yy+(i+.5)*12-3,10,GREEN,True)
        label('Líneas',x+277,yy+70,10,ORANGE); label('Espacios',x+328,yy+70,10,GREEN)
        label('Se cuentan de abajo hacia arriba.',x,yy-34,10)
    elif kind=='values':
        names=['Redonda','Blanca','Negra','Corchea','Semicorchea','Fusa','Semifusa','Garrapatea','Semigarrapatea']
        cols=[M,M+185,M+280,M+369,M+448]
        for title,x0 in zip(['FIGURA','NOTA','SILENCIO','FRACCIÓN','NEGRA = 60'],cols):label(title,x0,top-13,8,GRAY,True,center=x0!=M)
        def yrange(code):
            vals=[v for cmd in GL[str(code)]['commands'] for v in cmd['args'][1::2]]
            return min(vals),max(vals)
        for i,name in enumerate(names):
            cy=top-52-i*45;dur=2**i;size=25;xx=cols[1]-4
            label(name,M,cy-3,9.5)
            if i==0:glyph(0xe0a2,xx,cy,size)
            else:
                # Upward stem and matching upward flag, all contained in this row.
                flag=0xe240+2*(i-3) if i>=3 else None
                stem=29
                if flag is not None:stem=max(29,-yrange(flag)[0]*size/1000+2)
                if stem>38:size*=38/stem;stem=38
                hy=cy-stem/2;glyph(0xe0a3 if i==1 else 0xe0a4,xx,hy,size)
                sx=xx+GL[str(0xe0a4)]['advance']*size/1000-.6;c.setStrokeColor(INK);c.setLineWidth(.65);c.line(sx,hy,sx,hy+stem)
                if flag is not None:glyph(flag,sx,hy+stem,size)
            code=0xe4e3+i;lo,hi=yrange(code);rs=min(27,35*1000/max(1,hi-lo));ry=cy-(lo+hi)/2*rs/1000
            glyph(code,cols[2]-GL[str(code)]['advance']*rs/2000,ry,rs)
            if i<2:
                c.setStrokeColor(INK);c.setLineWidth(.6);c.line(cols[2]-12,ry,cols[2]+12,ry)
            label('1' if i==0 else f'1/{dur}',cols[3],cy-3,9,center=True);label(f'{4000/dur:g} ms',cols[4],cy-3,8.5,center=True)
            c.setStrokeColor(LINE);c.setLineWidth(.45);c.line(M,cy-22,M+CW,cy-22)
        label('Valores de referencia con negra = 60; no son duraciones fijas de las figuras.',M,top-h+6,8,GRAY)
    elif kind=='pyramid':
        for r in range(5):
            n=2**r; yy=top-35-r*61; label(str(n),M+8,yy,17,ORANGE,True)
            dx=min(33,420/n); start=M+65+(420-n*dx)/2
            for i in range(n): note('B4',start+i*dx,yy-18,'G',n,7)
        label('32 fusas = 64 semifusas = 128 garrapateas = 256 semigarrapateas',M+CW/2,top-h+14,10,GREEN,center=True)
    elif kind=='keyboard':
        # Full 88-key piano, A0..C8. White-key geometry follows MIDI pitch classes.
        whites=[m for m in range(21,109) if m%12 in (0,2,4,5,7,9,11)]; kw=CW/len(whites); yy=top-100
        for i,m in enumerate(whites):
            c.setFillColor(PALE if m==60 else white); c.setStrokeColor(GRAY); c.setLineWidth(.35); c.rect(M+i*kw,yy,kw,64,fill=1,stroke=1)
            if m%12==0: label('C'+str(m//12-1),M+i*kw+kw/2,yy-15,7,ORANGE if m==60 else GRAY,center=True)
        for m in range(22,108):
            if m%12 not in (0,2,4,5,7,9,11):
                idx=sum(1 for w in whites if w<m); c.setFillColor(INK); c.rect(M+idx*kw-kw*.3,yy+26,kw*.6,38,fill=1,stroke=0)
        label('A0 / La0',M,yy-35,9); label('C8 / Do8',M+CW-48,yy-35,9); label('C4 = Do central',M+CW/2,yy-35,10,ORANGE,True,True)
        sequence(['C4','D4','E4','F4','G4','A4','B4','C5'],M,yy-115,CW,'G',1)
        sequence(['C3','D3','E3','F3','G3','A3','B3','C4'],M,yy-215,CW,'F',1)
    elif kind=='stair':
        ns=['Do','Re','Mi','Fa','Sol','La','Si','Do']; heights=[0,2,4,5,7,9,11,12]; xx=M+25; yy=top-178
        for i,(n,k) in enumerate(zip(ns,heights)):
            x=xx+i*60; v=yy+k*10
            c.setStrokeColor(GREEN); c.setLineWidth(2); c.line(x,v,x+43,v)
            label(n,x+21,v+10,11,INK,True,True)
            if i<7:
                c.line(x+43,v,x+43,yy+heights[i+1]*10)
                label('ST' if heights[i+1]-k==1 else 'T',x+46,v-15,8,ORANGE,True)
    elif kind=='pedals':
        for i,n in enumerate(['Re','Do','Si','Mi','Fa','Sol','La']):
            x=M+65+i*60; yy=top-40
            label(n,x,yy+15,11,INK,True,True)
            c.setStrokeColor(GRAY); c.setLineWidth(1); c.line(x,yy,x,yy-60)
            for j in range(3): c.line(x-8,yy-j*30,x+8,yy-j*30)
            c.setFillColor(ORANGE); c.circle(x,yy-30,3.5,fill=1,stroke=0)
        label('Bemol',M,top-43,8); label('Natural',M,top-73,8); label('Sostenido',M,top-103,8)
        label('Pie izquierdo',M+125,top-135,10,GREEN,center=True); label('Pie derecho',M+365,top-135,10,GREEN,center=True)
    elif kind=='notation-signs':
        yy=top-75
        staff(M,yy,220,'G');note('G4',M+65,yy,dur=4);note('G4',M+150,yy,dur=4)
        c.setStrokeColor(INK);c.setLineWidth(1);pp=c.beginPath();pp.moveTo(M+68,yy+1);pp.curveTo(M+90,yy-15,M+132,yy-15,M+155,yy+1);c.drawPath(pp)
        label('Ligadura de prolongación',M,yy+58,10,GREEN,True)
        xx=M+270;staff(xx,yy,220,'G');note('C4',xx+65,yy,dur=4);note('D4',xx+115,yy,dur=4);note('E4',xx+170,yy,dur=4)
        pp=c.beginPath();pp.moveTo(xx+65,yy-20);pp.curveTo(xx+90,yy-40,xx+147,yy-40,xx+176,yy-13);c.drawPath(pp)
        label('Ligadura de fraseo',xx,yy+58,10,GREEN,True)
        yy=top-215;staff(M,yy,220,'G');ny=note('A4',M+80,yy,dur=4);c.setFillColor(INK);c.circle(M+95,ny,1.8,fill=1,stroke=0)
        label('Negra con puntillo',M,yy+58,10,GREEN,True);label('1 + 1/2 tiempos de negra',M,yy-30,9)
        xx=M+270;staff(xx,yy,220,'G');ny=note('A4',xx+80,yy,dur=4)
        for dx in [15,23]:c.circle(xx+80+dx,ny,1.8,fill=1,stroke=0)
        label('Negra con doble puntillo',xx,yy+58,10,GREEN,True);label('1 + 1/2 + 1/4 tiempos de negra',xx,yy-30,9)
        yy=top-365
        c.setStrokeColor(INK);c.line(M+25,yy,M+175,yy+12);c.line(M+25,yy,M+175,yy-12)
        c.line(M+285,yy+12,M+435,yy);c.line(M+285,yy-12,M+435,yy)
        label('Crescendo',M+95,yy-32,10,GREEN,True,True);label('Diminuendo',M+355,yy-32,10,GREEN,True,True)
    elif kind=='tuplets':
        for i,(count,normal) in enumerate(b['groups']):
            yy=top-85-i*120;staff(M,yy,CW,'P')
            start=M+70;end=M+CW-30;dx=(end-start)/max(count-1,1)
            for j in range(count):note('B4',start+j*dx,yy,'P',8,9)
            by=yy+63;c.setStrokeColor(INK);c.setLineWidth(.8);c.line(start,by-5,start,by);c.line(end,by-5,end,by)
            mid=(start+end)/2;c.line(start,by,mid-18,by);c.line(mid+18,by,end,by)
            label(f'{count}:{normal}',mid,by-3,10,INK,True,True)
            label(f'{count} corcheas en el tiempo de {normal} corcheas',M,yy-24,9,GREEN)
    elif kind=='legend':
        for i,r in enumerate(b['items']):
            col=i%2; row=i//2; x=M+col*(CW/2+6); yy=top-62-row*82
            staff(x,yy,75,'P',6)
            n=r['position'][0].upper()+r['position'][-1]; ny=note(n,x+40,yy,'P',4,6,HEADS[r['head']])
            if r.get('marcato'): glyph(0xe4ac,x+39,ny+27,24)
            p=Paragraph(escape(r['label']),SMALL); _,ph=p.wrap(160,55); p.drawOn(c,x+85,yy+25-ph)
            label(r['position'].upper(),x+85,yy-4,7,GRAY)
    elif kind=='intervals':
        for i,r in enumerate(b['rows']):
            yy=top-i*85-55; x=M
            label(r[0],x,yy+53,10,GREEN,True)
            sequence(r[1],x,yy,190,'G',1)
            label(r[2],x+220,yy+16,10)
    elif kind=='rhythm':
        yy=top-70; staff(M,yy,CW,'P'); start=M+65; bw=(CW-75)/len(b['bars'])
        label(b.get('meter','4/4'),M+29,yy+13,11,INK,True)
        for k,events in enumerate(b['bars']):
            t=0; x=start+k*bw
            for e in events:
                d=e['duration']; nx=x+5+t/4*(bw-8)
                if e.get('rest'): glyph(0xe4e3+int(math.log2(d)),nx,yy+18,32)
                else: note('B4',nx,yy,'P',d,9)
                t+=4/d
            assert abs(t-4)<1e-9,events
            c.setStrokeColor(INK); c.line(x+bw,yy,x+bw,yy+36)
            label(str(k+1),x+bw/2,yy-23,8,GRAY,center=True)
    else: raise ValueError(kind)
    return bottom-12

def block(b,y):
    typ=b['type']
    if typ=='p': return paragraph(b['text'],y)
    if typ=='h': return paragraph(b['text'],y-5,HEAD)
    if typ=='topic':
        c.bookmarkPage(b['anchor']);return paragraph(b['text'],y,ParagraphStyle('topic',fontName='Bold',fontSize=16,leading=19,textColor=GREEN))
    if typ=='small': return paragraph(b['text'],y,SMALL)
    if typ=='callout':
        p=Paragraph(b['text'],STYLE); _,h=p.wrap(CW-26,650)
        c.setFillColor(PALE); c.roundRect(M,y-h-23,CW,h+23,7,fill=1,stroke=0); p.drawOn(c,M+13,y-h-11); return y-h-35
    if typ=='table':
        rows=[[Paragraph(escape(str(v)),ParagraphStyle('th',parent=SMALL,textColor=white,fontName='Bold') if ri==0 else SMALL) for v in row] for ri,row in enumerate(b['rows'])]
        widths=[CW*v for v in b.get('widths',[1/len(rows[0])]*len(rows[0]))]
        t=Table(rows,colWidths=widths,hAlign='LEFT')
        t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),GREEN),('TEXTCOLOR',(0,0),(-1,0),white),('ROWBACKGROUNDS',(0,1),(-1,-1),[white,HexColor('#f4f6f1')]),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('LINEBELOW',(0,0),(-1,0),.6,GREEN)]))
        for p in rows[0]: p.style=ParagraphStyle('th',parent=SMALL,textColor=white,fontName='Bold')
        _,h=t.wrap(CW,700); t.drawOn(c,M,y-h); return y-h-14
    if typ=='diagram': return diagram(b,y)
    raise ValueError(typ)


# Semantic score renderer. Coordinates are points; pitches use scientific notation.
from fractions import Fraction
OLD_DIAGRAM=diagram
RAW_NOTE=note

def note(n,x,y,clef='G',dur=4,space=9,head=None,acc=True,stem=True):
    ny=RAW_NOTE(n,x,y,clef,dur,space,head,acc,False)
    base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]
    down=degree(n)-degree(base)>=4
    if dur!=1 and stem:
        sx=x if down else x+space*1.16; sy=ny-space*3.5 if down else ny+space*3.5
        c.setStrokeColor(INK);c.setLineWidth(.7);c.line(sx,ny-1 if down else ny+1,sx,sy)
        if dur>=8:glyph(0xe240+2*(int(math.log2(dur))-3)+(1 if down else 0),sx,sy,space*4)
    return ny

def curve(x1,y1,x2,y2,drop=12):
    p=c.beginPath();p.moveTo(x1,y1);p.curveTo(x1+(x2-x1)*.25,y1-drop,x2-(x2-x1)*.25,y2-drop,x2,y2);c.setStrokeColor(INK);c.setLineWidth(.8);c.drawPath(p)

def key_draw(fifths,x,y,clef='G',sp=8):
    pitches=(['F5','C5','G5','D5','A4','E5','B4'] if fifths>0 else ['B4','E5','A4','D5','G4','C5','F4'])
    base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]
    for i,n in enumerate(pitches[:abs(fifths)]):
        d=degree(n)-degree('E4')
        if clef=='F':d-=2
        if clef in ('C','T'):d-=1 if clef=='C' else 3
        glyph(0xe262 if fifths>0 else 0xe260,x+i*9,y+d*sp/2,sp*3.5)
    return abs(fifths)*9

def key_map(fifths):
    return {l:('#' if fifths>0 else 'b') for l in ('FCGDAEB' if fifths>0 else 'BEADGCF')[:abs(fifths)]}

def pitch_midi(n):
    return (int(n[-1])+1)*12+[0,2,4,5,7,9,11]['CDEFGAB'.index(n[0])]+n[1:-1].count('#')-n[1:-1].count('b')
def chromatic_name(v):
    return ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][v%12]+str(v//12-1)
def auxiliary_note(pitch,xx,yy,sp=7,clef='G'):
    base={'G':'E4','F':'G2','C':'F3','T':'D3','S':'C4','P':'E4'}[clef]
    ny=yy+(degree(pitch)-degree(base))*sp/2
    c.setLineWidth(.5);c.setStrokeColor(INK)
    d=degree(pitch)-degree(base)
    for k in range(-2,d-1,-2) if d<0 else range(10,d+1,2):c.line(xx-2,yy+k*sp/2,xx+10,yy+k*sp/2)
    glyph(0xe0a4,xx,ny,sp*3.5)
    acc=pitch[1:-1]
    if acc:glyph({'#':0xe262,'b':0xe260,'##':0xe263,'bb':0xe264}[acc],xx-11,ny,sp*3.2)
    return ny

def interval_path(card,top,height=120,compact=False):
    title=card.get('title') or {1:'Unísono',2:'Segunda',3:'Tercera',4:'Cuarta',5:'Quinta',6:'Sexta',7:'Séptima',8:'Octava'}[card['number']]+' '+card['quality']+' · '+str(card['semitones'])+' semitonos'
    label(title,M,top-8,8.5,GREEN,True)
    seq=card['path'];sp=6;sy=top-58
    # The explanatory stave is only as long as the chromatic path requires.
    ww=CW;staff(M,sy,ww,'G',sp)
    c.setStrokeColor(INK);c.setLineWidth(.6);c.line(M+CW-4,sy,M+CW-4,sy+4*sp);c.setLineWidth(1.5);c.line(M+CW,sy,M+CW,sy+4*sp)
    xs=[M+49+i*(ww-78)/max(1,len(seq)-1) for i in range(len(seq))]
    lows=[sy]
    for i,(pitch,xx) in enumerate(zip(seq,xs)):
        if i in (0,len(seq)-1):ny=note(pitch,xx,sy,'G',1,sp,acc=True)
        else:ny=auxiliary_note(pitch,xx,sy,sp)
        lows.append(ny)
    by=min(lows)-9
    if card['semitones']==0:
        label('Misma altura: 0 semitonos',M+49,by-10,7,GRAY)
    else:
        for i in range(len(xs)-1):
            a=xs[i]+5;z=xs[i+1]+1;c.setStrokeColor(GREEN);c.setLineWidth(.55);c.line(a,by,z,by);c.line(a,by+3,a,by);c.line(z,by,z,by+3);label('ST',(a+z)/2,by-9,7.3,GREEN,True,True)
        for i in range(0,len(xs)-2,2):
            a=xs[i]+4;z=xs[i+2]+2;tby=by-14;c.setStrokeColor(ORANGE);c.line(a,tby,z,tby);c.line(a,tby+2,a,tby);c.line(z,tby,z,tby+2);label('T',(a+z)/2,tby-8,6.3,ORANGE,True,True)

def engraving_pads(row):
    # The accidental glyph starts 12 units before the head. Keep another
    # five clear of the barline, including after a local key change.
    pads=[];fifths=row.get('key',0)
    for i,bar in enumerate(row.get('bars') or [row.get('events',[])]):
        fifths=row.get('keyChanges',{}).get(str(i),fifths)
        first=bar[0] if bar else {}
        pitch=first.get('pitch','')
        shown=pitch and not first.get('rest') and (first.get('showAcc') or
            pitch[1:-1].replace('n','')!=key_map(fifths).get(pitch[0],''))
        pad=row.get('notePadding',7)
        pads.append(max(pad,17) if shown and (i or row.get('repeatStart')) else pad)
    return pads

def engraving_gaps(events, sp=8, fifths=0):
    # A rhythmic space must also fit the head, dot and the next accidental.
    result=[];seen={};shown=[]
    for e in events:
        pitch=e.get("pitch", "")
        accidental=pitch[1:-1].replace('n','')
        slot=pitch[:1]+pitch[-1:]
        shown.append(bool(pitch) and not e.get('rest') and (e.get("showAcc") or accidental!=seen.get(slot,key_map(fifths).get(pitch[:1],""))))
        if not e.get('rest'):seen[slot]=accidental
    for i,e in enumerate(events):
        next_event=events[i+1] if i+1<len(events) else {}
        accidental=shown[i+1] if i+1<len(events) else False
        result.append(sp*(2.1 + (.65 if e.get('dot') or e.get('dots') else 0) + (1.1 if accidental else 0) + (.8 if next_event.get('grace') else 0)))
    return result

def engraving_widths(row):
    fifths=row.get('key',0);widths=[]
    for i,(bar,pad) in enumerate(zip(row['bars'],engraving_pads(row))):
        fifths=row.get('keyChanges',{}).get(str(i),fifths)
        widths.append(pad+11+sum(engraving_gaps(bar,row.get('space',8),fifths)))
    return widths

def articulation_y(row,index,staff_bottom,space):
    events=[e for bar in row.get('bars',[row.get('events',[])]) for e in bar]
    event=events[index];result=staff_bottom+space*4+14
    if event.get('mark') in ('staccato','tenuto') and not event.get('rest'):
        base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[row.get('clef','G')]
        beam=next((g for g in row.get('beams',[]) if len(g)>1 and index in g),None)
        group=[events[i] for i in beam] if beam else [event]
        down=sum(degree(e['pitch'])-degree(base) for e in group)/len(group)>=4
        ny=staff_bottom+(degree(event['pitch'])-degree(base))*space/2
        above=row.get('slursAbove') or down
        if above and not down:
            result=max(staff_bottom+(degree(e['pitch'])-degree(base))*space/2 for e in group)+space*4.5
        else:result=ny+(space if above else -space)
        # A dot inside the staff belongs in a space, never on a staff line.
        if staff_bottom<=result<=staff_bottom+4*space and abs((result-staff_bottom)/space-round((result-staff_bottom)/space))<.01:
            result+=space/2 if above else -space/2
        if event.get('mark')=='tenuto':result=max(result,staff_bottom+space*4+8) if above else min(result,staff_bottom-8)
        return result
    if event.get('mark') not in ('accent','marcato') or event.get('rest'):return result
    base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[row.get('clef','G')]
    beam=next((g for g in row.get('beams',[]) if len(g)>1 and index in g),None)
    group=[events[i] for i in beam] if beam else [event]
    heights=[staff_bottom+(degree(e['pitch'])-degree(base))*space/2 for e in group]
    down=sum(degree(e['pitch'])-degree(base) for e in group)/len(group)>=4
    upper=max(heights)+(space*3.5+1.5 if not down and event.get('dur',1)!=1 else 0)
    return max(result,upper+space*1.5)

def slur_geometry(row,pair,positions,staff_bottom,space):
    a,b=pair;xa,ya,_=positions[a];xb,yb,_=positions[b]
    tie=pair in row.get('ties',[])
    base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[row.get('clef','G')]
    events=[p[2] for p in positions]
    def down(i):
        beam=next((g for g in row.get('beams',[]) if len(g)>1 and i in g),None)
        group=[events[j] for j in beam] if beam else [events[i]]
        return sum(degree(e['pitch'])-degree(base) for e in group)/len(group)>=4
    if row.get('slurNearHeads'):
        # Prefer the side opposite the stems. Mixed pairs can connect below
        # their heads without sharing the space above the beam with a tuplet.
        side=1 if down(a) and down(b) else -1
        def endpoint(index,y):
            event=events[index]
            clearance=space*(.75 if event.get('mark') in ('staccato','tenuto') else .5)
            return y+side*clearance
        return (xa+(7 if tie else 4),endpoint(a,ya),xb+(1 if tie else 4),endpoint(b,yb),-side*space*1.25)
    above=bool(row.get('slursAbove')) or any(down(i) for i in range(a,b+1) if not events[i].get('rest'))
    if above:
        high=max(p[1]+(space*3.5 if not down(i) and p[2].get('dur')!=1 else 0) for i,p in enumerate(positions) if a<=i<=b and not p[2].get('rest'))
        marks=[articulation_y(row,i,staff_bottom,space)+5 for i in range(a,b+1) if events[i].get('mark') in ('staccato','tenuto')]
        sy=max([high+8]+marks)
        return (xa+(7 if tie else 3),sy,xb+(1 if tie else 7),sy,-9)
    return (xa+(7 if tie else 3),min(staff_bottom-5,ya-7),xb+(1 if tie else 7),min(staff_bottom-5,yb-7),10)

def score_row(r,top):
    sp=r.get('space',8);yy=top-r.get('topOffset',44 if r.get('compact') else 66);x=M;clef=r.get('clef','G'); fifths=r.get('key',0)
    if r.get('startBarNumber'):
        label(str(r['startBarNumber']),M,yy+sp*4+sp*.75,9,GREEN,True,True)
    if r.get('title'):label(r['title'],M,top-9,9,GREEN,True)
    event_count=len(r.get('events',[]))
    staff_width=CW
    staff(x,yy,staff_width,clef,sp)
    off=37+key_draw(fifths,M+32,yy,clef,sp)
    meter=r.get('meter')
    if meter and r.get('meterSymbol'):
        glyph(0xe08a if r['meterSymbol']=='common' else 0xe08b,M+off-2,yy+sp*2,sp*4);off+=23
    elif meter:
        a,b=map(int,meter.split('/')); size=sp*2.25
        label(str(a),M+off+5,yy+sp*3-size*.35,size,INK,True,True)
        label(str(b),M+off+5,yy+sp-size*.35,size,INK,True,True);off+=23
    if r.get('tempo'):label(r['tempo'],M+off,yy+sp*4+14,8,GRAY)
    start=M+off+12;end=M+staff_width
    if r.get('repeatStart'):
        # Mirror the closing sign after the clef, key and time signature.
        x=start-6
        c.setStrokeColor(INK);c.setLineWidth(2);c.line(x,yy,x,yy+sp*4)
        c.setLineWidth(.7);c.line(x+5,yy,x+5,yy+sp*4)
        c.setFillColor(INK)
        for dy in (sp*1.5,sp*2.5):c.circle(x+10,yy+dy,1.4,fill=1,stroke=0)
        start+=16
    positions=[]
    bars=r.get('bars')
    groups=bars or [r.get('events',[])]
    all_events=[e for group in groups for e in group]
    base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]
    low=min([yy]+[yy+(degree(e['pitch'])-degree(base))*sp/2 for e in all_events if e.get('pitch')])
    dynamic_y=min(yy-27,low-35) if any(r.get(k) for k in ('hairpin','hairpins','slurs','ties','ritardando')) else min(yy-22,low-18)
    adaptive=bool(bars) and not any(r.get(k) for k in ('noteOffsets','alignBeats','equivalentPair','centerWholeMeasures'))
    bar_weights=[1 for _ in groups]
    if r.get('proportionalBars'):
        bar_weights=[25+len(bar)*9+sum(5 for e in bar if e.get('pitch','')[1:-1]) for bar in groups]
    pads=engraving_pads(r)
    if adaptive:bar_weights=engraving_widths(r)
    changes=r.get('keyChanges',{})
    for bi,w in enumerate(bar_weights):
        if str(bi) in changes:bar_weights[bi]+=18+abs(changes[str(bi)])*9
    bounds=[start]
    for w in bar_weights:bounds.append(bounds[-1]+(end-start)*w/sum(bar_weights))
    for bi,evs in enumerate(groups):
        bw=bounds[bi+1]-bounds[bi];active={};left=bounds[bi];pad=pads[bi];usable=bw-((pad+11) if bars else 36)
        if str(bi) in changes:
            fifths=changes[str(bi)]
            signature_width=key_draw(fifths,left+8,yy,clef,sp)+18
            left+=signature_width;usable-=signature_width
            if r.get('signatureBeforeBarline'):
                c.setStrokeColor(INK);c.setLineWidth(.6);c.line(left,yy,left,yy+sp*4)
        weights=[max(.65,float(Fraction(4,e.get('dur',1)))*(1.5 if e.get('dot') else 1)) for e in evs]
        if r.get('alignBeats'):weights=[float(Fraction(4,e['dur'])*(Fraction(3,2) if e.get('dot') else 1)*(Fraction(e['tuplet'][1],e['tuplet'][0]) if e.get('tuplet') else 1)) for e in evs]
        if r.get('accidentalSpacing'):
            # Reserve engraving space before accidentals without changing note durations.
            weights=[max(1.3,w) for w in weights]
            seen={}
            for j,e in enumerate(evs):
                p=e.get('pitch')
                if not p:continue
                wanted=p[1:-1].replace('n','');slot=p[0]+p[-1]
                shown=wanted!=seen.get(slot,key_map(fifths).get(p[0],'')) or e.get('showAcc',False)
                if shown and j:weights[j-1]+=.8
                seen[slot]=wanted
        if adaptive:
            minimum=engraving_gaps(evs,sp,fifths);extra=max(0,usable-sum(minimum));ws=sum(weights) or 1
            weights=[gap+extra*w/ws for gap,w in zip(minimum,weights)]
        total=sum(weights) or 1;t=0
        for j,e in enumerate(evs):
            xx=left+pad+(t/total)*usable if bars else left+pad+j*usable/max(len(evs)-1,1)
            if r.get('noteOffsets'):
                xx=left+pad+r['noteOffsets'][bi][j]*usable
            if r.get("centerWholeMeasures") and bars and len(evs)==1 and e.get("dur",1)==1:
                xx=left+bw/2-4
            if r.get("equivalentPair"):xx=M+CW/2-55+j*110
            t+=weights[j];d=e.get('dur',1)
            if e.get('rest'):
                xx=left+bw/2-5 if e.get('measureRest') else xx
                glyph(0xe4e3+int(math.log2(d)),xx,yy+sp*(3 if d==1 else 2),sp*4);ny=yy+sp*2
            else:
                n=e.get('pitch','B4');acc=n[1:-1];natural=acc in ('','n'); desired='' if natural else acc
                prior=active.get(n[0]+n[-1],key_map(fifths).get(n[0],''))
                show=desired!=prior or e.get('showAcc',False)
                shown=n[0]+('n' if desired=='' and show else desired)+n[-1]
                ny=note(shown,xx,yy,clef,d,sp,acc=show,stem=not any(len(g)>1 and len(positions) in g for g in r.get('beams',[])));active[n[0]+n[-1]]=desired
            for chord_pitch in e.get('chordPitches',[]):note(chord_pitch,xx,yy,clef,d,sp,acc=True,stem=False)
            if e.get('grace'):
                gn=e['grace'];gy=yy+(degree(gn['pitch'])-degree({'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]))*sp/2;glyph(0xe0a4,xx-17,gy,sp*2.5)
                # small grace head and short stem are drawn in an isolated transform.
                c.setStrokeColor(INK);c.setLineWidth(.6);c.line(xx-11,gy,xx-11,gy+20);glyph(0xe240,xx-11,gy+20,sp*2.5)
                if gn.get('slash'):c.line(xx-16,gy+8,xx-6,gy+17)
                curve(xx-13,gy-4,xx+3,ny-4,6)
            if e.get('tuplet') and not r.get('tupletGroups'):
                a0,b0=e['tuplet'];label(str(a0),xx,yy+sp*4+12,8,INK,True)
            if e.get('dot') or e.get('dots'):
                c.setFillColor(INK)
                for k in range(e.get('dots',1)):c.circle(xx+sp*1.8+k*6,ny+(sp/2 if round((ny-yy)/(sp/2))%2==0 else 0),1.4,fill=1,stroke=0)
            if e.get('label'):label(e['label'],xx+4,yy-22,7,GRAY,center=True)
            mark=e.get('mark');my=yy+sp*4+14
            my=articulation_y(r,len(positions),yy,sp)
            if mark=='staccato':
                # A lone dot on the stem side aligns with that stem; head-side dots
                # remain centered on the head (including portato under a slur).
                base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]
                group=next((g for g in r.get('beams',[]) if len(g)>1 and len(positions) in g),None)
                evs=[ev for bar in r.get('bars',[r.get('events',[])]) for ev in bar]
                members=[evs[i] for i in group] if group else [e]
                down=sum(degree(ev['pitch'])-degree(base) for ev in members)/len(members)>=4
                mx=xx+sp*1.16 if r.get('slursAbove') and not down and e.get('dur')!=1 else xx+4
                c.setFillColor(INK);c.circle(mx,my,1.6,fill=1,stroke=0)
            elif mark=='tenuto':c.setStrokeColor(INK);c.line(xx,my,xx+9,my)
            elif mark=='accent':c.setStrokeColor(INK);c.line(xx,my+3,xx+10,my);c.line(xx+10,my,xx,my-3)
            elif mark=='marcato':c.setStrokeColor(INK);c.line(xx,my,xx+5,my+8);c.line(xx+5,my+8,xx+10,my)
            elif mark=='fermata':glyph(0xe4c0,xx-2,my,sp*3)
            elif mark in ('tr','turn','mordent','upper_mordent'):glyph({'tr':0xe566,'turn':0xe567,'mordent':0xe56d,'upper_mordent':0xe56c}[mark],xx,my,sp*3)
            elif mark:label(mark,xx,my,9,INK,True)
            if e.get('dynamic'):
                dx=xx
                for letter in e['dynamic']:
                    code={'p':0xe520,'m':0xe521,'f':0xe522,'r':0xe523,'s':0xe524,'z':0xe525}[letter];glyph(code,dx,dynamic_y,22);dx+=GL[str(code)]['advance']*22/1000
            if e.get('slashes'):
                # quarter-note stem, upper half; compact diagonal tremolo strokes.
                down=degree(e.get('pitch','B4'))-degree({'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef])>=4
                sx=xx if down else xx+sp*1.16;sy=ny-sp*2 if down else ny+sp*2
                for k in range(e['slashes']):
                    p=c.beginPath();p.moveTo(sx-5,sy+k*5);p.lineTo(sx+6,sy+k*5+5);p.lineTo(sx+6,sy+k*5+2);p.lineTo(sx-5,sy+k*5-3);p.close();c.setFillColor(INK);c.drawPath(p,fill=1,stroke=0)
            if not bars and not e.get('rest'):assert xx+sp*1.8<=end-10, ('Closing-bar clearance',r.get('title'),xx,end)
            positions.append((xx,ny,e))
        if bars and not (r.get('signatureBeforeBarline') and str(bi+1) in changes):c.setStrokeColor(INK);c.setLineWidth(.6);c.line(bounds[bi+1],yy,bounds[bi+1],yy+sp*4)
    if not bars:
        c.setStrokeColor(INK);c.setLineWidth(.6);c.line(end-4,yy,end-4,yy+sp*4);c.setLineWidth(1.5);c.line(end,yy,end,yy+sp*4)
    if r.get('durationEquivalence'):
        ex=(positions[0][0]+positions[1][0])/2+4;ey=yy+sp*2
        c.setFillColor(white);c.rect(ex-9,ey-8,18,16,fill=1,stroke=0)
        label('=',ex,ey-5,17,GREEN,True,True)
    if r.get('equivalentPair'):
        a=positions[0][0]+6;b=positions[1][0]+6;ay=min(p[1] for p in positions)-15
        c.setStrokeColor(GREEN);c.setLineWidth(.8);c.line(a,ay,b,ay)
        for xx,direction in ((a,1),(b,-1)):
            c.line(xx,ay,xx+direction*5,ay+3);c.line(xx,ay,xx+direction*5,ay-3)
        label('Misma altura · distinto nombre',(a+b)/2,ay-12,8,GREEN,True,True)
    for group in r.get('beams',[]):
        pts=[positions[i] for i in group]
        if len(pts)<2:continue
        base={'G':'E4','F':'G2','C':'F3','T':'D3','P':'E4','S':'C4'}[clef]
        down=sum(degree(p[2]['pitch'])-degree(base) for p in pts)/len(pts)>=4
        by=min(p[1] for p in pts)-sp*3.5 if down else max(p[1] for p in pts)+sp*3.5
        sx=[p[0] if down else p[0]+sp*1.16 for p in pts]
        c.setStrokeColor(INK);c.setLineWidth(.7)
        for xx,(_,ny,e) in zip(sx,pts):c.line(xx,ny,xx,by)
        counts=[int(math.log2(p[2]['dur']))-2 for p in pts]
        for level in range(1,max(counts)+1):
            by2=by+((level-1)*5 if down else -(level-1)*5);c.setLineWidth(3)
            for k in range(len(pts)):
                if counts[k]<level:continue
                left=k>0 and counts[k-1]>=level
                right=k+1<len(pts) and counts[k+1]>=level
                if right:c.line(sx[k],by2,sx[k+1],by2)
                elif not left:
                    direction=-1 if k==len(pts)-1 else 1
                    c.line(sx[k],by2,sx[k]+direction*7,by2)
        c.setLineWidth(.7)
    # Authored breath marks remain visible without changing measured note values.
    breath_ends={id(group[-1]):bounds[i+1]-5 for i,group in enumerate(groups) if group}
    for xx,ny,event in positions:
        if event.get('breath'):
            bx=breath_ends.get(id(event),xx+13) if event.get('breathAtBarEnd') else xx+13
            glyph(0xe4ce,bx,yy+sp*4+12,sp*3)
    for pair in r.get('slurs',[])+r.get('ties',[]):
        curve(*slur_geometry(r,pair,positions,yy,sp))
    hairpins=r.get('hairpins',[]) or ([{'kind':r['hairpin'],'from':r.get('hairpinFrom',0),'to':r.get('hairpinTo',len(positions)-1)}] if r.get('hairpin') else [])
    for hairpin in hairpins:
        first=hairpin['from'];last=hairpin['to']
        a=positions[first][0]+24;b=positions[last][0]-9;v=dynamic_y+5;c.setStrokeColor(INK);c.setLineWidth(.8)
        if hairpin['kind']=='cresc':c.line(a,v,b,v+5);c.line(a,v,b,v-5)
        else:c.line(a,v+5,b,v);c.line(a,v-5,b,v)
    if rit:=r.get('ritardando'):
        a=positions[rit['from']][0]+4
        resume=rit.get('resume')
        b=positions[resume][0]+4 if resume is not None else bounds[rit['toBar']]-3
        label('rit.',a,dynamic_y,10,INK,True)
        c.setStrokeColor(INK);c.setLineWidth(.8);c.setDash(4,3)
        c.line(a+19,dynamic_y+3,b-(5 if resume is not None else 0),dynamic_y+3)
        c.setDash()
        if resume is not None:label('a tempo',b,dynamic_y,10,INK,True)
    if r.get('scaleSteps'):
        for i,v in enumerate(r.get('intervals',[])):
            a=positions[i][0]+9;b=positions[i+1][0]-1
            by=min(yy-22,min(z[1] for z in positions)-18)
            c.setStrokeColor(GREEN if v=='S' else ORANGE);c.setLineWidth(.7)
            if v=='S':
                p=c.beginPath();p.moveTo(a,by);p.curveTo(a+(b-a)*.25,by-7,b-(b-a)*.25,by-7,b,by);c.drawPath(p)
            else:c.line(a,by+5,a,by);c.line(a,by,b,by);c.line(b,by,b,by+5)
            label({'S':'ST','T+S':'T + ST'}.get(v,v),(a+b)/2,by-17,7,GREEN if v=='S' else ORANGE,True,True)
    if r.get('intervals') and not r.get('scaleSteps'):
        for i,v in enumerate(r['intervals']):
            if i+1>=len(positions):break
            a=positions[i][0]+8;b=positions[i+1][0];by=min(yy-16,min(z[1] for z in positions)-12)
            c.setStrokeColor(GREEN);c.setLineWidth(.7)
            if v=='S':curve(a,by,b,by,5)
            else:c.line(a,by+3,a,by);c.line(a,by,b,by);c.line(b,by,b,by+3)
            if v=='T' and r.get('explainSemitones'):
                m1=pitch_midi(positions[i][2]['pitch']);m2=pitch_midi(positions[i+1][2]['pitch']);mid=(positions[i][0]+positions[i+1][0])/2
                auxiliary_note(chromatic_name((m1+m2)//2),mid,yy,sp,clef)
                label('ST',(a+mid)/2,by-10,7,GREEN,center=True);label('ST',(mid+b)/2,by-10,7,GREEN,center=True)
                label('T',(a+b)/2,by-22,7,ORANGE,True,True)
            else:label({'S':'ST','T+S':'T+ST'}.get(v,v),(a+b)/2,by-12,7,GREEN,True,True)
    tuplet_groups=list(r.get('tupletGroups',[]))
    if r.get('tuplet'):tuplet_groups.append(dict(indices=list(range(len(positions))),ratio=list(map(int,r['tuplet'].split(':')))))
    for group in tuplet_groups:
        pts=[positions[i] for i in group['indices']];a=pts[0][0];b=pts[-1][0]+8;mid=(a+b)/2
        down=sum(degree(v[2].get('pitch','B4'))-degree(base) for v in pts)/len(pts)>=4
        # Above down-stem groups the heads, not invisible up-stems, set clearance.
        by=max(yy+sp*4+7,max(v[1] for v in pts)+sp*(1.3 if down else 4.8))
        c.setStrokeColor(INK);c.setLineWidth(.65)
        path=c.beginPath();path.moveTo(a,by-3);path.curveTo(a+(b-a)*.2,by+5,mid-9,by+5,mid-5,by+5);c.drawPath(path)
        path=c.beginPath();path.moveTo(mid+5,by+5);path.curveTo(mid+9,by+5,b-(b-a)*.2,by+5,b,by-3);c.drawPath(path)
        label(str(group['ratio'][0]),mid,by+2,8,INK,True,True)
    for span in r.get('spans',[]):
        a=positions[span.get('from',0)][0];b=positions[span.get('to',len(positions)-1)][0]+10
        below=span.get('below',False);sy=yy-35 if below else yy+sp*4+15
        if not below and r.get('tempo'):sy+=15
        if not below and any(e.get('mark') in ('mordent','turn','tr') for _,_,e in positions):sy+=16
        label(span['text'],a,sy,9,INK,True);sw=pdfmetrics.stringWidth(span['text'],'Bold',9)+7
        c.setStrokeColor(INK);c.setLineWidth(.7);c.setDash(3,3);c.line(a+sw,sy+3,b,sy+3);c.setDash()
        if span.get('hook'):c.line(b,sy+3,b,sy+10 if below else sy-5)
    for a,b in r.get('gliss',[]):
        xa,ya,_=positions[a];xb,yb,_=positions[b];c.setStrokeColor(INK);c.setLineWidth(.8);c.line(xa+14,ya+1,xb-8,yb-1);label('gliss.',(xa+xb)/2,(ya+yb)/2+7,8)
    # Repeats/endings are attached to measured bars, including multi-pass endings.
    for bi,barstyle in r.get('barStyles',{}).items():
        xx=bounds[int(bi)+1]
        c.setStrokeColor(INK);c.setLineWidth(.7);c.line(xx-5,yy,xx-5,yy+sp*4)
        c.setLineWidth(.7 if barstyle=='double' else 2);c.line(xx,yy,xx,yy+sp*4)
        if barstyle=='repeat':
            for dy in (sp*1.5,sp*2.5):c.setFillColor(INK);c.circle(xx-10,yy+dy,1.4,fill=1,stroke=0)
    for ending in r.get('endings',[]):
        a=bounds[ending['from']];b=bounds[ending['to']+1];sy=yy+sp*4+20
        c.setStrokeColor(INK);c.setLineWidth(.7);c.line(a,sy-10,a,sy);c.line(a,sy,b,sy);label(ending['number']+'.',a+5,sy-10,8)
    for nav in r.get('nav',[]):
        nx=bounds[nav['bar']] if nav.get('where')=='start' else bounds[nav['bar']+1]-8
        ny=yy+sp*4+(34 if nav.get('symbol') and r.get('spans') else 18 if nav.get('symbol') else 29)
        if nav.get('symbol') in ('segno','coda'):
            size=32 if nav['symbol']=='coda' else 22
            if nav.get('text'):ny+=12
            glyph(0xe047 if nav['symbol']=='segno' else 0xe048,nx-size*.8 if nav.get('where')=='end' else nx,ny,size)
            if nav.get('text'):
                c.setFillColor(INK);c.setFont('Bold',9);c.drawRightString(nx-size*.8-4,ny-3,nav['text'])
        elif nav.get('where')=='end':
            c.setFillColor(INK);c.setFont('Bold',8);c.drawRightString(nx,ny,nav['text'])
        else:label(nav['text'],nx,ny,8,INK,True)
    if r.get('degreeLabels'):
        degree_y=min(yy-22,min(pos[1] for pos in positions)-16)
        for (xx,ny,event),text in zip(positions,r['degreeLabels']):
            label(text,xx+4,degree_y,9,ORANGE,True,True)
    if r.get('degreeNames'):
        for index, ((xx,ny,event),text) in enumerate(zip(positions,r['degreeNames'])):
            label(text,xx+4,degree_y-15-(index%2)*12,9,GREEN,True,True)
    if r.get('chordNoteLabels') or r.get('chordIntervals'):
        base_y=min(yy-22,min(pos[1] for pos in positions)-16)
        for (xx,ny,event),text in zip(positions,r.get('chordNoteLabels',[])):
            label(text,xx+4,base_y-13,7,GREEN,True,True)
        for level,span in enumerate(r.get('chordIntervals',[])):
            by=base_y-(27 if r.get('chordNoteLabels') else 14)-level*23
            for start,end in [(0,span['to']),(6,6-span['to'])]:
                a=positions[min(start,end)][0]+7;b=positions[max(start,end)][0]+1
                c.setStrokeColor(ORANGE);c.setLineWidth(.65)
                c.line(a,by+3,a,by);c.line(a,by,b,by);c.line(b,by,b,by+3)
                label(span['text'],(a+b)/2,by-10,6.5,GREEN,True,True)
    if r.get('caption'):label(r['caption'],M,yy-43,8,GRAY)

def arrow(a,b,color=ORANGE):
    x,y=a;u,v=b;c.setStrokeColor(color);c.setFillColor(color);c.setLineWidth(2);c.line(x,y,u,v)
    ang=math.atan2(v-y,u-x);p=c.beginPath();p.moveTo(u,v);p.lineTo(u-9*math.cos(ang-.4),v-9*math.sin(ang-.4));p.lineTo(u-9*math.cos(ang+.4),v-9*math.sin(ang+.4));p.close();c.drawPath(p,fill=1,stroke=0)

def hand(x,y,s=.65):
    # Original vector outline of a conducting hand holding a baton.
    c.saveState();c.translate(x,y);c.scale(s,s);c.setStrokeColor(GREEN);c.setLineWidth(1.5);c.setFillColor(PALE)
    p=c.beginPath();p.moveTo(-12,-18);p.lineTo(-15,0);p.curveTo(-28,10,-24,20,-18,16);p.lineTo(-10,9);p.lineTo(-9,33);p.curveTo(-9,41,-3,41,-3,33);p.lineTo(-2,14);p.lineTo(1,38);p.curveTo(2,44,8,43,8,36);p.lineTo(7,13);p.lineTo(12,32);p.curveTo(15,38,20,34,17,27);p.lineTo(12,9);p.lineTo(19,23);p.curveTo(23,27,27,23,23,15);p.lineTo(15,-9);p.lineTo(10,-18);p.close();c.drawPath(p,fill=1,stroke=1)
    c.setLineWidth(2);c.line(2,8,41,60);c.restoreState()

def diagram(b,y):
    kind=b['kind'];h=b.get('height',160);top=y
    if kind=='score':
        offset=0
        for i,r in enumerate(b['rows']):
            score_row(r,top-offset);offset+=b.get('rowHeights',[b.get('rowHeight',120)]*len(b['rows']))[i]
    elif kind=='interval-atlas-paths':
        for k,card in enumerate(b['cards']):interval_path(card,top-k*110,110,True)
    elif kind=='interval-walks':
        for k,card in enumerate(b['cards']):interval_path(card,top-k*b.get('rowHeight',123))
    elif kind=='interval-atlas':
        names={1:'Unísono',2:'Segunda',3:'Tercera',4:'Cuarta',5:'Quinta',6:'Sexta',7:'Séptima',8:'Octava'}
        cw=(CW-18)/2
        for k,card in enumerate(b['cards']):
            xx=M+(k%2)*(cw+18);tt=top-(k//2)*170
            c.setStrokeColor(LINE);c.setLineWidth(.65);c.rect(xx,tt-156,cw,151,fill=0,stroke=1)
            label(names[card['number']]+' '+card['quality'],xx+9,tt-21,10,GREEN,True)
            label(str(card['semitones'])+' semitonos = '+card['distance'],xx+9,tt-37,8,GRAY)
            for ri,(a,b0) in enumerate(card['examples']):
                sy=tt-87-ri*51;staff(xx+8,sy,cw-16,'G',5.5)
                for j,pitch in enumerate([a,b0,a]):note(pitch,xx+54+j*54,sy,'G',1,5.5,acc=True)
                # Bracket over the first pair shows the interval under discussion.
                by=sy+30;c.setStrokeColor(GREEN);c.setLineWidth(.6);c.line(xx+58,by,xx+112,by);c.line(xx+58,by-3,xx+58,by);c.line(xx+112,by-3,xx+112,by)
    elif kind=='enharmonic-keyboard':
        # White keys use aligned staff positions; black keys are labelled enharmonically.
        x0=M+60;kw=(CW-80)/8;ky=top-235;kh=94
        natural=['C4','D4','E4','F4','G4','A4','B4','C5']
        aliases=[['B#3','C##4','D##4','E#4','F##4','G##4','A##4','B#4'],['Dbb4','Ebb4','Fb4','Gbb4','Abb4','Bbb4','Cb5','Dbb5']]
        for ri,notes in enumerate([natural]+aliases):
            sy=top-55 if ri==0 else ky-72-(ri-1)*86
            staff(M,sy,CW,'G',7)
            for i,pitch in enumerate(notes):
                xx=x0+(i+.5)*kw;ny=note(pitch,xx-5,sy,'G',1,7,acc=True)
                label(pitch,xx,sy-27,7,GREEN,center=True)
                c.setStrokeColor(LINE);c.setLineWidth(.55)
                c.line(xx,ky+kh if ri==0 else ky,xx,sy-33 if ri==0 else sy+43)
        for i in range(8):
            c.setFillColor(white);c.setStrokeColor(INK);c.setLineWidth(.7);c.rect(x0+i*kw,ky,kw,kh,fill=1,stroke=1)
            label(['Do','Re','Mi','Fa','Sol','La','Si','Do'][i],x0+(i+.5)*kw,ky+10,8,GREEN,center=True)
        for i,names in [(0,('Do#','Reb')),(1,('Re#','Mib')),(3,('Fa#','Solb')),(4,('Sol#','Lab')),(5,('La#','Sib'))]:
            xx=x0+(i+1)*kw;c.setFillColor(INK);c.rect(xx-kw*.29,ky+kh*.42,kw*.58,kh*.58,fill=1,stroke=0)
            for j,name in enumerate(names):label(name,xx,ky+kh-16-j*13,6.4,white,center=True)
        # Left half of the next black key, clipped at the final C5 edge.
        c.setFillColor(INK);c.rect(x0+8*kw-kw*.29,ky+kh*.42,kw*.29,kh*.58,fill=1,stroke=0)
        label('Notas naturales',M,top-9,9,GREEN,True)
        label('Misma tecla: otras escrituras',M,ky-24,9,GREEN,True)
    elif kind=='thirds-map':
        sy=top-100;staff(M,sy,CW,'G',8)
        notes=['C4','D4','E4','F4','G4','A4','B4','C5','D5'];xs=[M+58+i*(CW-75)/8 for i in range(9)]
        for p0,xx in zip(notes,xs):note(p0,xx,sy,'G',1,8)
        for i in range(7):
            above=i in (0,3,4);by=sy+61+(i%3)*16 if above else sy-23-(i%3)*17
            a=xs[i]+4;z=xs[i+2]+5;c.setStrokeColor(GREEN);c.setLineWidth(.7);c.line(a,by,z,by);c.line(a,by,a,by-5 if above else by+5);c.line(z,by,z,by-5 if above else by+5)
            label('M' if above else 'm',(a+z)/2,by+3 if above else by-10,8,GREEN,True,True)
    elif kind=='harmonic-thirds':
        sy=top-65;staff(M,sy,CW,'G',8)
        low=['C4','D4','E4','F4','G4','A4','B4'];high=['E4','F4','G4','A4','B4','C5','D5']
        for i,(a,b0) in enumerate(zip(low,high)):
            xx=M+58+i*(CW-75)/7;note(a,xx,sy,'G',1,8);note(b0,xx,sy,'G',1,8);label('M' if i in (0,3,4) else 'm',xx+5,sy-25,8,GREEN,True,True)
    elif kind=='grand-study':
        u=b['upperRow'];l=b['lowerRow'];gap=105
        score_row(u,top);score_row(l,top-gap)
        y1=top-34;y2=top-gap-66
        c.setStrokeColor(INK);c.setLineWidth(.8);c.line(M,y1,M,y2)
        mid=(y1+y2)/2
        p=c.beginPath();p.moveTo(M-5,y1);p.curveTo(M-17,y1,M-7,mid+10,M-17,mid);p.curveTo(M-7,mid-10,M-17,y2,M-5,y2);c.drawPath(p)
        off=37+abs(u.get('key',0))*9+23;start=M+off+12;end=M+CW
        for i in range(1,len(u['bars'])+1):
            bx=start+(end-start)*i/len(u['bars']);c.setLineWidth(.45);c.line(bx,top-66,bx,top-gap-34)
            style=u.get('barStyles',{}).get(str(i-1))
            if style in ('final','repeat'):
                c.setLineWidth(.7);c.line(bx-5,top-34,bx-5,top-gap-66);c.setLineWidth(2);c.line(bx,top-34,bx,top-gap-66)
    elif kind=='rest-comparison':
        mode=b['mode'];colw=(CW-35)/2
        for j,title in enumerate(('Figuras de notas','Figuras de silencios')):
            label(title,M+j*(colw+35)+colw/2,top-16,12,GREEN,True,True)
        for i,(d,name) in enumerate(((1,'Redonda'),(2,'Blanca'),(4,'Negra'),(8,'Corcheas'))):
            yy=top-80-i*96
            n=d if mode=='equivalence' else (2 if d==8 else 1)
            for j in range(2):
                left=M+j*(colw+35);a=left+35;z=left+colw-9
                caption=(str(n)+' '+{1:'redonda',2:'blancas',4:'negras',8:'corcheas'}[d]) if mode=='equivalence' else name
                label(caption,left,yy+37,9,GREEN,True)
                if mode=='equivalence':
                    label('4',left+10,yy+10,13,INK,True,True);label('4',left+10,yy-5,13,INK,True,True)
                    c.setStrokeColor(GRAY);c.setLineWidth(.5)
                    for bx in (a-8,z+9):c.line(bx,yy-12,bx,yy+23)
                    c.setLineWidth(.65);c.line(z+5,yy-12,z+5,yy+23);c.setLineWidth(1.6);c.line(z+9,yy-12,z+9,yy+23)
                xs=[a+8+k*(z-a-16)/max(n-1,1) for k in range(n)] if n>1 else [(a+z)/2]
                if mode=='count':xs=[left+colw/2-24,left+colw/2+24] if n==2 else [left+colw/2-4]
                for nx in xs:
                    if j==0:note('G4',nx,yy-8,'G',d,8,stem=d!=8)
                    else:
                        ry=yy+8 if d in (1,2) else yy
                        glyph(0xe4e3+int(math.log2(d)),nx,ry,28)
                        if d in (1,2):
                            c.setStrokeColor(INK);c.setLineWidth(.5);c.line(nx-4,ry,nx+15,ry)
                if j==0 and d==8:
                    c.setStrokeColor(INK);c.setLineWidth(.7)
                    for nx in xs:c.line(nx+9.28,yy,nx+9.28,yy+27)
                    for k in range(0,n,2):c.setLineWidth(2.5);c.line(xs[k]+9.28,yy+27,xs[k+1]+9.28,yy+27)
                if mode=='equivalence':label('4 pulsos',left+colw/2,yy-30,9,GRAY,center=True)
                elif d==8:
                    for nx,t in zip(xs,('1','y')):label(t,nx+4,yy-27,10,INK,True,True)
                    label('Un pulso en dos mitades',left+colw/2,yy-43,8,GRAY,center=True)
                else:
                    beats=4//d
                    for k in range(beats):label(str(k+1),left+colw/2+(k-(beats-1)/2)*22,yy-27,10,INK,True,True)
    elif kind=='unit-grid':
        labels=['Unidad de compás','Unidad de tiempo','División del tiempo','Subdivisión siguiente']
        names={1:'redonda',2:'blanca',4:'negra',8:'corchea',16:'semicorchea',32:'fusa'}
        lw=125;cw=(CW-lw)/3
        for j,col in enumerate(b['columns']):
            xx=M+lw+j*cw;label(col['meter'],xx+cw/2,top-20,14,GREEN,True,True)
            for i,cell in enumerate(col['cells']):
                d=cell['dur'];n=cell['count']
                yy=top-72-i*76;start=xx+12;end=xx+cw-9
                c.setStrokeColor(GRAY);c.setLineWidth(.4);c.line(start,yy,end,yy)
                for bx in (start,end):c.line(bx,yy-5,bx,yy+27)
                xs=[start+9+k*(end-start-18)/max(1,n-1) for k in range(n)] if n>1 else [(start+end)/2-4]
                size=18 if n>=12 else 22;stemx=6.4*size/22
                for nx in xs:
                    glyph(0xe0a2 if d==1 else 0xe0a3 if d==2 else 0xe0a4,nx,yy,size)
                    if cell.get('dot'):c.setFillColor(INK);c.circle(nx+12,yy+2,1.2,fill=1,stroke=0)
                    if d>1:c.setStrokeColor(INK);c.setLineWidth(.6);c.line(nx+stemx,yy,nx+stemx,yy+24)
                if d>=8:
                    for group in range(0,n,d//4):
                        for level in range(int(math.log2(d))-2):
                            c.setLineWidth(2.2);c.line(xs[group]+stemx,yy+24-level*4,xs[group+d//4-1]+stemx,yy+24-level*4)
                label(str(n)+' '+names[d]+('s' if n>1 else '')+(' con puntillo' if cell.get('dot') else ''),xx+cw/2,yy-19,7.5,GRAY,False,True)
        for i,t in enumerate(labels):label(t,M,top-73-i*76,9,GREEN,True)
    elif kind=='staffmap':
        yy=top-106;xx=M+15;sw=290;staff(xx,yy,sw,'',12)
        label('Líneas',xx+sw+20,yy+75,10,ORANGE,True);label('Espacios',xx+sw+102,yy+75,10,GREEN,True)
        for i in range(5):
            c.setStrokeColor(ORANGE);c.setLineWidth(.7);c.line(xx+sw,yy+i*12,xx+sw+35,yy+i*12);label(str(i+1),xx+sw+44,yy+i*12-3,10,ORANGE,True)
        for i in range(4):
            sy=yy+(i+.5)*12;c.setStrokeColor(GREEN);c.setDash(1,2);c.line(xx+sw-16,sy,xx+sw+108,sy);c.setDash();label(str(i+1),xx+sw+119,sy-3,10,GREEN,True)
        label('Numeración de abajo hacia arriba. Cada guía verde señala un espacio.',M,yy-29,9)
    elif kind=='parts-map':
        yy=top-95;staff(M+25,yy,CW-50,'G',11);xx=M+180;ny=note('G4',xx,yy,dur=8,space=11)
        c.setFillColor(INK);c.circle(xx+20,ny,1.8,fill=1,stroke=0)
        for text,tx,ty,target in [('Cabeza',M+35,yy-46,(xx+4,ny)),('Plica',M+290,yy+14,(xx+12,ny+20)),('Corchete',M+255,yy+86,(xx+18,ny+33)),('Puntillo',M+305,yy-44,(xx+20,ny))]:
            label(text,tx,ty,10,GREEN,True)
            start=(tx-7,ty+3) if target[0]<tx else (tx+20,ty+14)
            arrow(start,target,GREEN)
        yy=top-220;staff(M+25,yy,CW-50,'G',11)
        for xx in (M+150,M+270):
            ny=note('G4',xx,yy,dur=8,space=11,stem=False);c.setStrokeColor(INK);c.setLineWidth(.8);c.line(xx+13,ny,xx+13,ny+38)
        c.setLineWidth(3);c.line(M+163,ny+38,M+283,ny+38);label('Barra de unión',M+315,ny+65,10,GREEN,True);arrow((M+330,ny+58),(M+233,ny+38),GREEN)
    elif kind=='pyramid':
        for r in range(5):
            n=2**r;ny=top-35-r*((h-77)/4)
            for i in range(n):
                xx=M+25+(i+.5)*(CW-50)/n;note('A4',xx-4,ny-12,dur=n,space=6)
                if r<4:
                    for child in (2*i,2*i+1):
                        cx=M+25+(child+.5)*(CW-50)/(2*n);c.setStrokeColor(GREEN);c.setLineWidth(.65);c.line(xx,ny-13,cx,ny-13-((h-77)/4-41))
            label(f'{n}',M,ny,10,ORANGE,True)
        label('Cada rama divide una duración en dos partes iguales.',M,top-h+4,10,GREEN)
    elif kind=='conduct':
        count=b['count'];cx=M+CW/2;cy=top-125
        coords={2:[(cx,cy-60),(cx,cy+65)],3:[(cx,cy-60),(cx+100,cy-5),(cx,cy+65)],4:[(cx,cy-60),(cx-105,cy-5),(cx+105,cy-5),(cx,cy+65)]}[count]
        start=(cx,cy+40)
        for i,(xx,yy) in enumerate(coords):
            # Offset the final ascent slightly so the up and down trajectories remain visible.
            a=start if i==0 else coords[i-1];bpos=(xx-9 if i==count-1 else xx,yy);ang=math.atan2(bpos[1]-a[1],bpos[0]-a[0]);arrow((a[0]+14*math.cos(ang),a[1]+14*math.sin(ang)),(bpos[0]-16*math.cos(ang),bpos[1]-16*math.sin(ang)))
            c.setFillColor(GREEN);c.circle(xx,yy,12,fill=1,stroke=0);label(str(i+1),xx,yy-4,11,white,True,True)
        hand(cx+145,cy+15);label('Mano derecha: vista de quien dirige',M+CW/2,top-h+17,9,GRAY,center=True)
    elif kind=='keys':
        for i,r in enumerate(b['rows']):
            yy=top-70-i*85;label(r['title'],M,yy+51,9,GREEN,True);staff(M,yy,CW,'G',8);key_draw(r['key'],M+40,yy,'G',8);note(r['tonic'],M+180,yy,dur=1,space=8,acc=False);label(r.get('caption',''),M+220,yy+12,9)
    elif kind=='grand':
        sy=top-64;fy=sy-107;staff(M+20,sy,CW-20,'G',8);staff(M+20,fy,CW-20,'F',8)
        c.setStrokeColor(INK);c.setLineWidth(1);c.line(M+20,fy,M+20,sy+32)
        p=c.beginPath();xx=M+12;mid=(fy+sy+32)/2;p.moveTo(xx,sy+36);p.curveTo(xx-22,sy+24,xx+4,mid+15,xx-14,mid);p.curveTo(xx+4,mid-15,xx-22,fy+10,xx,fy-4);c.drawPath(p)
        upper=b['upper'];lower=b['lower'];dx=(CW-95)/len(upper)
        for i,(a,z) in enumerate(zip(upper,lower)):
            xx=M+72+i*dx;note(a,xx,sy,'G',b.get('dur',1),8);note(z,xx,fy,'F',b.get('dur',1),8)
            if b.get('bars'):c.line(xx+dx-10,fy,xx+dx-10,sy+32)
        if b.get('meter'):
            for yy in (sy,fy):label('4',M+56,yy+17.7,18,INK,True,True);label('4',M+56,yy+1.7,18,INK,True,True)
        c.setStrokeColor(INK);c.setLineWidth(.7);c.line(M+CW-4,fy,M+CW-4,sy+32);c.setLineWidth(1.7);c.line(M+CW,fy,M+CW,sy+32)
    elif kind=='navigation':
        mode=b['mode'];yy=top-80;staff(M,yy,CW,'G',8);start=M+55;bw=(CW-55)/4
        for i in range(4):
            xx=start+i*bw;note(['C4','D4','E4','C4'][i],xx+20,yy,dur=1,space=8);label(str(i+1),xx+25,yy-22,8,GRAY)
            c.setStrokeColor(INK);c.setLineWidth(.7);c.line(xx+bw,yy,xx+bw,yy+32)
        if mode=='bars':
            for i in (1,2,3):
                xx=start+(i+1)*bw;c.setLineWidth(.7);c.line(xx-5,yy,xx-5,yy+32)
                if i>=2:c.setLineWidth(2);c.line(xx,yy,xx,yy+32)
                if i==3:
                    for dy in (12,20):c.setFillColor(INK);c.circle(xx-11,yy+dy,1.5,fill=1,stroke=0)
            label('Simple',start+40,yy+51,9);label('Doble',start+bw+30,yy+51,9);label('Final',start+2*bw+40,yy+51,9);label('Repetición',start+3*bw+20,yy+51,9)
        elif mode=='endings':
            for bi,txt in [(2,'1.'),(3,'2.')]:
                xx=start+bi*bw;c.setLineWidth(.8);c.line(xx,yy+47,xx,yy+61);c.line(xx,yy+61,xx+bw,yy+61);label(txt,xx+6,yy+49,9)
            c.setLineWidth(2);c.line(start,yy,start,yy+32);c.setLineWidth(.7);c.line(start+5,yy,start+5,yy+32)
            for dy in (12,20):c.setFillColor(INK);c.circle(start+11,yy+dy,1.5,fill=1,stroke=0)
            xx=start+3*bw;c.setLineWidth(.7);c.line(xx-4,yy,xx-4,yy+32);c.setLineWidth(2);c.line(xx,yy,xx,yy+32)
            for dy in (12,20):c.circle(xx-10,yy+dy,1.5,fill=1,stroke=0)
        else:
            if mode.startswith('DS'):glyph(0xe047,start+12,yy+51,26)
            if 'Coda' in mode:
                glyph(0xe048,start+bw+64,yy+54,23);label('a Coda',start+bw+13,yy+52,8);glyph(0xe048,start+3*bw+15,yy+54,23)
            else:label('Fine',start+bw+25,yy+53,9)
            label(mode.replace('DS','D.S.').replace('DC','D.C.').replace('Fine',' al Fine').replace('Coda',' al Coda'),start+(3 if 'Fine' in mode else 2)*bw+8,yy-39,9,GREEN,True)
    elif kind=='blank':
        for i in range(b.get('count',2)):
            yy=top-60-i*90;staff(M,yy,CW,b.get('clef','G'),8)
            for j in range(1,5):c.line(M+j*CW/4,yy,M+j*CW/4,yy+32)
    else:return OLD_DIAGRAM(b,y)
    return y-h-10

for idx,page in enumerate(DATA['pages']):
    n=idx+1;c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0)
    if page.get('cover'):
        c.setFillColor(GREEN);c.rect(0,0,W,H,fill=1,stroke=0)
        label('LATIN MUSIC MASTERY',M,H-78,13,white,True)
        label('SOLFEO',M,H-240,54,white,True);label('APLICADO',M,H-302,54,white,True)
        label('Lectura y comprensión',M,H-365,23,white);label('del lenguaje musical',M,H-397,23,white)
        for i in range(5):c.setStrokeColor(HexColor('#a2baab'));c.setLineWidth(.5);c.line(M,245+i*13,W-M,245+i*13)
        for i,j in enumerate([0,1,2,3,4,5,6,7]):
            c.setFillColor(HexColor('#ffb976'));c.ellipse(M+35+i*55,249+j*6.5,M+46+i*55,256+j*6.5,fill=1,stroke=0)
        label('MANUAL DE ESTUDIO',M,151,12,white,True)
        label('Teoría · lectura · escritura · entonación',M,124,11,white)
        label('Dirección pedagógica: Raffy Pérez',M,82,10,white)
        label('Edición de trabajo 0.3 · Octubre de 2026',M,61,9,HexColor('#c9ddd1'))
        c.drawImage(str(ROOT/'lmm-horizontal-logo.png'),W-M-220,64,width=220,height=220*338/3022,mask='auto')
    else:
        label('LMM  /  SOLFEO APLICADO',M,H-32,8,GREEN,True);label(page.get('section','SOLFEO APLICADO').upper(),M,H-65,8,ORANGE,True)
        title=Paragraph(escape(page['title']),ParagraphStyle('title',fontName='Bold',fontSize=20,leading=23,textColor=INK));_,th=title.wrap(CW,150);title.drawOn(c,M,H-73-th);y=H-88-th
        c.bookmarkPage(page['id'])
        for alias in page.get('aliases',[]):c.bookmarkPage(alias['id'])
        c.addOutlineEntry(page['title'],page['id'],level=0,closed=False)
        for bi,b in enumerate(page['blocks']):
            if bi and page['blocks'][bi-1]['type'] not in ('h','topic'):y-=page.get('blockGap',0)
            y=block(b,y)
            if y<53:raise RuntimeError(f'Overflow page {n}: {page["title"]} y={y:.1f} block={b.get("kind",b.get("text",""))[:40]}')
        c.setStrokeColor(LINE);c.line(M,48,W-M,48);label('Latin Music Mastery · Solfeo Aplicado',M,32,8,GRAY);label(str(n),W-M-15,32,9,GREEN,True)
    c.showPage()
c.setTitle('Solfeo Aplicado - Manual de estudio');c.setAuthor('Latin Music Mastery');c.setSubject('Lectura, escritura y teoría musical. Edición de trabajo 0.3.');c.save();print(f'{OUT}: {len(DATA["pages"])} páginas')
