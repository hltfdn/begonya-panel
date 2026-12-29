# Logodaki yaprak, dal ve meyve motiflerinden arka planlar üretir.
import random,math
def leaf(x,y,s,r,c,o,cut):
    return f'<g transform="translate({x:.0f} {y:.0f}) rotate({r:.0f}) scale({s:.2f})" opacity="{o}"><path fill="{c}" d="M0 0C-46-34-52-112 0-190C52-112 46-34 0 0Z"/><path d="M0 14C-3-40 2-86 0-142" fill="none" stroke="{cut}" stroke-width="5" stroke-linecap="round"/><path d="M0-46L-20-74M0-46L20-74M0-84L-16-108M0-84L16-108" fill="none" stroke="{cut}" stroke-width="3" stroke-linecap="round"/></g>'
def branch(x,y,L,ang,s,cols,o,stem,cut,berry,seed,bend=.35):
    R=random.Random(seed); out=[];pts=[];a=math.radians(ang);n=9
    for i in range(n+1): pts.append((x,y,a)); x+=L/n*math.cos(a); y+=L/n*math.sin(a); a+=bend/n*2
    d=f'M{pts[0][0]:.0f} {pts[0][1]:.0f}'+''.join(f'L{p[0]:.0f} {p[1]:.0f}' for p in pts[1:])
    out.append(f'<path d="{d}" fill="none" stroke="{stem}" stroke-width="{7*s:.1f}" stroke-linejoin="round" stroke-linecap="round" opacity="{o}"/>')
    for i,(px,py,pa) in enumerate(pts[1:],1):
        side=1 if i%2 else -1; g=math.degrees(pa)+90
        out.append(leaf(px,py,s*R.uniform(.75,1.15)*(1.1-i*.05),g+side*R.uniform(38,58),cols[i%len(cols)],o,cut))
        if i%2==0:
            q=pa-side*1.1; k=R.uniform(55,85)*s; bx,by=px+k*math.cos(q),py+k*math.sin(q)
            out.append(f'<path d="M{px:.0f} {py:.0f}L{bx:.0f} {by:.0f}" stroke="{stem}" stroke-width="{3*s:.1f}" opacity="{o}"/><circle cx="{bx:.0f}" cy="{by:.0f}" r="{12*s:.1f}" fill="{berry}" opacity="{o}"/>')
    out.append(leaf(*pts[-1][:2],s*.8,math.degrees(pts[-1][2])+90,cols[0],o,cut)); return ''.join(out)
def scene(f,c1,c2,c3,cols,stem,berry,o,W=1920,H=1200):
    t=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{c1}"/><stop offset=".55" stop-color="{c2}"/><stop offset="1" stop-color="{c3}"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#g)"/>'
    for a in((-40,1240,900,-62,1.5,3),(330,1290,560,-80,1.0,8),(1960,-60,900,128,1.45,5),(1500,-70,520,80,.95,12),(1990,1130,820,-150,1.35,7),(-60,130,520,18,1.0,21)): t+=branch(a[0],a[1],a[2],a[3],a[4],cols,o,stem,c2,berry,a[5])
    open(f'app/bg/{f}.svg','w').write(t+'</svg>')
import os; os.makedirs('app/bg',exist_ok=True)
scene('botanik','#fdf3ec','#f7e3d8','#efd0c4',['#d9885a','#8b908c','#c94643','#e3a37f'],'#8b908c','#c94643',.62)
scene('begonya','#6d1a26','#97293a','#c4524a',['#d9885a','#b83b41','#e9a987','#7f1f2d'],'#eab99d','#f4d3bd',.6)
scene('adacayi','#dfe9e2','#bfd3c7','#9dbbad',['#5d8a78','#8fb3a1','#d9885a','#466f60'],'#466f60','#c94643',.6)
scene('gece','#141a22','#1d2731','#2c3440',['#3d4d5b','#a9524a','#52616e','#b97a55'],'#5d6d7a','#d56a5d',.55)
# karşılama alanı süsü (saydam)
t='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 220" preserveAspectRatio="xMaxYMid slice">'
for a in((720,250,520,-158,.85,4),(420,260,330,-70,.6,9),(730,20,420,165,.7,6)): t+=branch(*a[:5],['#e79a6b','#d8605a','#f0bb9b','#9a2b36'],.62,'#f2c9b0','#a32f38','#f8dccb',a[5])
open('app/bg/hero.svg','w').write(t+'</svg>')
