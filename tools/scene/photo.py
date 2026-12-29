# lays the untouched photo into the rendered frame at full sharpness
import cv2,json,os,sys,numpy as np
r=cv2.imread(sys.argv[1]);h,w=r.shape[:2];q=np.float32([[a*w,b*h] for a,b in json.load(open(sys.argv[1]+'.json'))])
seen=np.load(sys.argv[1]+'.npy')
if not seen.any():cv2.imwrite(sys.argv[2],r);sys.exit()
pad=max(h,w);r=cv2.copyMakeBorder(r,pad,pad,pad,pad,cv2.BORDER_CONSTANT);q+=pad      # the photo may still be partly outside the picture
p=cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)),'photo.png'));ph,pw=p.shape[:2]
p=p.astype(np.float32)/255;g=np.linspace(1.0,.93,ph)[:,None,None]*np.linspace(1.0,.95,pw)[None,:,None]
p=p*g*np.float32([.90,.955,1.0]);e=np.minimum(1,.72+np.arange(ph)/60)[:,None,None];p=p*e
X,Y=np.meshgrid(np.linspace(0,1,pw),np.linspace(0,1,ph));gl=np.clip(1-np.abs((X+Y*.55)-1.12)/.13,0,1)**2*.05;p=p+gl[...,None]*np.float32([.75,.9,1])
m=cv2.resize(seen.astype(np.float32)/255,(pw,ph));p=p*m[...,None]
s=4;M=cv2.getPerspectiveTransform(np.float32([[0,ph],[pw,ph],[pw,0],[0,0]]),(q-q.min(0)+4)*s);bw,bh=(q.max(0)-q.min(0)+8).astype(int)
W=cv2.warpPerspective(np.clip(p,0,1),M,(bw*s,bh*s),flags=cv2.INTER_AREA);A=cv2.warpPerspective(m,M,(bw*s,bh*s))
W=cv2.resize(W,(bw,bh),interpolation=cv2.INTER_AREA);A=cv2.resize(A,(bw,bh),interpolation=cv2.INTER_AREA)[...,None]
o=q.min(0)-4;x,y=int(o[0]),int(o[1]);S=np.float32([[1,0,o[0]-x],[0,1,o[1]-y]]);W=cv2.warpAffine(W,S,(bw,bh));A=cv2.warpAffine(A,S,(bw,bh))[...,None]
R=r[y:y+bh,x:x+bw].astype(np.float32)/255;r[y:y+bh,x:x+bw]=(np.clip(W+R*(1-A),0,1)*255).astype(np.uint8);cv2.imwrite(sys.argv[2],r[pad:-pad,pad:-pad])
