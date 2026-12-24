import json,sys,math,os
d=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'temel.json'),encoding='utf-8'))
def blds():
    for k,f in enumerate(d['bld']):
        x=z=0;p=[]
        for i in range(3,len(f),2):
            x+=f[i];z+=f[i+1];p.append((x/10,z/10))
        yield k,f[0],f[1],f[2]>>2,p
if __name__=='__main__':
    x0,x1,z0,z1=map(float,sys.argv[1:5])
    for k,l,t,r,p in blds():
        cx=sum(a for a,b in p)/len(p);cz=sum(b for a,b in p)/len(p)
        if x0<cx<x1 and z0<cz<z1:
            e=[math.dist(p[i],p[(i+1)%len(p)]) for i in range(len(p))]
            print(k,f'({cx:.0f},{cz:.0f}) L{l} t{t} r{r} n{len(p)}',' '.join(f'{v:.0f}' for v in e))
