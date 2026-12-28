import cv2,numpy as np,json,os
from scipy import ndimage as nd
from PIL import Image
im=np.array(Image.open('/root/site/assets/homepage.jpg').convert('RGB'));H,W=im.shape[:2];S=W/1200
os.makedirs('/root/site/assets/cut',exist_ok=True)
def P(*pts):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[x*S,y*S] for x,y in pts],np.int32)],1);return m>0
R,G,B=[im[...,k].astype(int) for k in range(3)]
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
dil=lambda m,r:cv2.dilate(m.astype(np.uint8),el(r))>0
ero=lambda m,r:cv2.erode(m.astype(np.uint8),el(r))>0
ink=~((R>188)&(G>188)&(B>225)&(abs(R-G)<26))
peach=(R>200)&(R-B>55)&(G>120)
green=G-(R+B)/2
def keep(m,frac=.02,mn=200):
    l,n=nd.label(m);a=np.bincount(l.ravel());a[0]=0;return (a>=max(mn,a.max()*frac))[l]
def shape(poly,test,close=3,frac=.02,mn=200):
    m=keep(test&poly,frac,mn);m=dil(m,close);m=nd.binary_fill_holes(m);return ero(m,close)|(test&poly&m)
def soft(m,r=2.2):
    g=cv2.GaussianBlur(m.astype(np.float32),(0,0),r);return np.clip((g-.5)*2.2+.5,0,1)
K=.62;meta={}
def save(name,rgb,art,margin=9,shadow=True,tint=None):
    paper=soft(dil(art,margin),4) if margin else np.zeros((H,W),np.float32)
    a=soft(art,1.0)[...,None]
    col=rgb*a+np.array([255,253,248])*(1-a); al=paper if margin else a[...,0]
    ys,xs=np.where(al>.02);pd=26
    x0,x1,y0,y1=max(0,xs.min()-pd),min(W,xs.max()+pd),max(0,ys.min()-pd),min(H,ys.max()+pd)
    c=col[y0:y1,x0:x1];l=al[y0:y1,x0:x1]
    if shadow:
        sh=np.roll(cv2.GaussianBlur(l,(0,0),9),9,0)*.42
        oa=l+sh*(1-l);c=(c*l[...,None]+np.array([14,14,48])*(sh*(1-l))[...,None])/np.maximum(oa,1e-4)[...,None];l=oa
    out(name,c,l,x0,y0,x1,y1)
def out(name,c,l,x0,y0,x1,y1):
    o=np.dstack([np.clip(c,0,255),l*255]).astype(np.uint8)
    w,h=round((x1-x0)*K),round((y1-y0)*K)
    Image.fromarray(o,'RGBA').resize((w,h),Image.LANCZOS).save(f'/root/site/assets/cut/{name}.webp',quality=88,method=6)
    meta[name]=[round(v/S,1) for v in(x0,y0,x1-x0,y1-y0)]
# --- shared repairs
fz=P((210,0),(600,0),(600,250),(440,285),(410,277),(330,234),(287,213),(262,180),(215,130))
line=fz&(green>8)&(R<175)
bedimg=cv2.inpaint(im,(dil(line,2)*255).astype(np.uint8),4,cv2.INPAINT_TELEA)
bed=P((32,82),(90,77),(130,77),(450,93),(449,130),(445,280),(440,467),(256,474),(256,428),(33,428))
bedimg[P((33,428),(256,430),(256,474),(33,474))]=[38,40,96];bedimg[P((33,465),(256,465),(256,474),(33,476))]=[75,79,180];save('bed',bedimg,bed|P((33,420),(258,420),(258,474),(33,476)))
wel=P((12,434),(17,430),(100,427),(255,430),(260,436),(257,512),(180,510),(18,505))
w=im.copy();w[P((20,436),(250,440),(248,497),(24,497))]=255;save('welcome',w,wel,7)
def lines(name,*poly):
    p=P(*poly);a=np.clip((green-6)/42,0,1)*p*keep(p&(green>8),.002,40);hull=nd.binary_fill_holes(dil(a>.3,9));hull=ero(hull,7)
    a=np.maximum(a,cv2.dilate(a,el(2))*.85)
    hs=soft(hull,3);gl=cv2.GaussianBlur(a.astype(np.float32),(0,0),7)*.5
    base=hs*.62;c=np.array([30,38,96])*np.ones((H,W,1));al=base
    c=c*(1-gl[...,None])+np.array([120,235,205])*gl[...,None];al=al+gl*(1-al)
    c=c*(1-a[...,None])+np.array([178,250,226])*a[...,None];al=al*(1-a)+a
    ys,xs=np.where(al>.03);d=8;x0,x1,y0,y1=max(0,xs.min()-d),xs.max()+d,max(0,ys.min()-d),ys.max()+d
    out(name,c[y0:y1,x0:x1],al[y0:y1,x0:x1],x0,y0,x1,y1)
lines('goggle',(215,0),(455,0),(455,75),(425,99),(350,99),(348,142),(306,150),(268,106),(235,100),(215,60))
lines('eel',(215,110),(262,110),(305,165),(340,208),(400,224),(440,243),(447,280),(410,280),(330,235),(285,212),(215,130))
lines('scaly',(352,108),(430,108),(430,78),(600,78),(600,250),(470,250),(438,241),(420,235),(405,178),(352,150))
save('logo',im,shape(P((10,0),(165,0),(165,72),(10,72)),ink,6),7)
lp=shape(P((444,335),(455,325),(545,306),(570,378),(601,400),(601,436),(565,440),(545,452),(512,468),(498,464),(468,424),(445,350)),ink,5,.2);save('laptop',im,lp)
jp=P((455,434),(508,473),(568,449),(601,432),(604,470),(601,520),(586,560),(582,575),(582,603),(596,610),(618,650),(618,690),(600,740),(600,835),(560,790),(440,790),(446,700),(446,425))
jt=((255-R)>22)&jp
ell=np.zeros((H,W),np.uint8);cv2.ellipse(ell,(int(529*S),int(478*S)),(int(68*S),int(56*S)),0,180,360,1,-1)
j=im.copy();cov=(ell>0)&(dil(lp,6)|(R+G+B>740));j[cov]=[196,204,238];jp&=~dil(lp,4)
save('jelly',j,shape(jp,jt,4,.01,300)|(ell>0),7)
stars=dil(peach&P((605,275),(790,275),(790,352),(605,352)),1);sm=keep(stars,0,60)
fimg=cv2.inpaint(im,(dil(sm,3)*255).astype(np.uint8),5,cv2.INPAINT_TELEA)
fp=P((600,392),(618,384),(632,372),(640,330),(622,318),(650,258),(700,238),(740,246),(775,262),(775,330),(805,398),(790,410),(805,460),(785,470),(783,500),(806,540),(790,590),(760,655),(740,645),(722,672),(735,698),(778,748),(700,816),(672,800),(688,716),(640,692),(596,640),(600,606),(582,606),(584,570),(625,548),(620,528),(596,510))
fr,fg,fb=[fimg[...,k].astype(int) for k in range(3)]
fink=~((fr>170)&(fg>170)&(fb>225)&(abs(fr-fg)<30))
fig=shape(fp,fink,5);save('figure',fimg,fig)
save('crown',im,sm,4)
sign=shape(P((824,403),(832,400),(940,391),(1000,387),(1117,376),(1122,490),(975,500),(972,596),(925,596),(925,503),(826,506)),ink,3)|P((927,495),(946,495),(958,594),(944,594))
ep=P((721,116),(788,109),(788,88),(816,88),(818,80),(842,80),(843,92),(876,95),(882,103),(930,101),(944,260),(957,390),(970,505),(721,505))
e=im.copy();e[dil(fig,10)|dil(sign,4)|dil(sm,8)|P((721,245),(810,300),(830,380),(970,370),(970,505),(721,505))&(ink|dil(fig,14))&~P((885,250),(925,250),(925,393),(885,393))&~P((945,300),(970,300),(970,393),(938,393))]=[255,253,248]
e[P((728,215),(880,330),(890,505),(728,505))]=[255,253,248]
# soft haze inside the easel page is dropped to paper white
save('easel',e,ep)
save('sign',im,sign,8)
fi={'insta':[(866,698),(895,664),(1040,638),(1110,630),(1120,692),(1060,694),(985,724),(868,716)],
'twit':[(963,726),(1035,694),(1120,698),(1138,725),(1120,750),(1030,748),(990,770),(984,752)],
'email':[(876,750),(900,743),(985,757),(1030,773),(1062,763),(1055,790),(1076,815),(985,822),(930,802),(878,775)]}
nn=(abs(R-36)+abs(G-36)+abs(B-66))>75;allf=np.zeros((H,W),bool)
fm={}
for k,p in fi.items(): fm[k]=shape(P(*p),nn,3,.05);allf|=fm[k]
pim=im.copy();pim[dil(allf,7)]=[37,37,68]
pp=P((750,660),(800,625),(800,498),(1180,498),(1180,846),(750,846))&~dil(sign,3)
save('pool',pim,shape(pp,(R<240),3,.01,400),6)
for k in fm:save(k,im,fm[k],5)
ph=im.copy();t=P((408,680),(446,680),(446,747),(412,747))&((B>85)|(R>60));
ph[dil(t&P((418,680),(446,680),(446,747),(414,747)),2)&P((418,680),(444,680),(446,747),(412,747))]=[37,37,68]
save('phones',ph,shape(P((255,484),(443,484),(444,748),(420,750),(255,756)),ink,4))
save('bottle',im,shape(P((25,518),(234,518),(236,562),(150,640),(140,712),(25,712)),ink,4,.002,150),7)
meta={k:[float(q) for q in v] for k,v in meta.items()}
json.dump(meta,open('/root/tools/meta.json','w'));print(meta)
# contact sheet
sh=Image.new('RGB',(1500,1250),(45,50,110));x=y=rh=0
for k in meta:
    i=Image.open(f'/root/site/assets/cut/{k}.webp');i.thumbnail((370,400))
    if x+i.width>1500:x=0;y+=rh;rh=0
    sh.paste(i,(x,y),i);x+=i.width+4;rh=max(rh,i.height)
sh.save('/root/shots/sheet.png')

# pixel sprites made from the same three fish
spr={}
lab={'insta':P((925,672),(1012,652),(1012,680),(925,700)),'twit':P((1026,706),(1082,706),(1082,738),(1026,738)),'email':P((914,766),(978,766),(978,792),(914,792))}
def sprite(m,src,w):
    ys,xs=np.where(m);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    h=max(3,round(w*(y1-y0)/(x1-x0)));a=cv2.resize(m[y0:y1,x0:x1].astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)
    c=src[y0:y1,x0:x1].astype(np.float32)*m[y0:y1,x0:x1,None];c=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA)/np.maximum(a,.01)[...,None];l=c.mean(2)
    rows=[]
    for y in range(h):
        r=''
        for x in range(w):
            v=0 if a[y,x]<.42 else 1 if l[y,x]<135 else 2 if l[y,x]<178 else 3 if y>h*.42 else 4
            r+='.1234'[v]
        rows.append(r)
    return rows
for k in fm:
    s2=im.copy();s2[lab[k]&fm[k]]=[245,196,135]
    m=ero(fm[k],2)
    spr[k]=sprite(m,s2,{'insta':44,'twit':30,'email':34}[k])
    print('\n'.join(spr[k]))
json.dump(spr,open('/root/tools/spr.json','w'))
