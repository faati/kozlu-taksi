import json,subprocess,time,sys
import numpy as np
lat0,lat1,lon0,lon1=41.4210,41.4540,31.7215,31.7755
ny,nx=74,90
pts=[(lat0+(lat1-lat0)*j/(ny-1),lon0+(lon1-lon0)*i/(nx-1)) for j in range(ny) for i in range(nx)]
out=[]
ds=sys.argv[1]
for k in range(0,len(pts),100):
  loc='|'.join(f'{a:.5f},{b:.5f}' for a,b in pts[k:k+100])
  for t in range(6):
    r=subprocess.run(['curl','-s','-m','30','-X','POST',f'https://api.opentopodata.org/v1/{ds}','--data-urlencode','locations='+loc,'--data','interpolation=cubic'],capture_output=True,text=True).stdout
    try:
      d=json.loads(r); assert d['status']=='OK';break
    except Exception: print(k,r[:200]);time.sleep(3)
  out+=[p['elevation'] or 0 for p in d['results']];time.sleep(1.05)
a=np.array(out).reshape(ny,nx);np.save('elev.npy',a);print(a.shape,a.min(),a.max())
