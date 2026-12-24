import numpy as np,math,json,tifffile
from scipy.ndimage import map_coordinates,gaussian_filter,minimum_filter,grey_opening
KX,KZ=111320*math.cos(math.radians(41.4375)),111130
t=np.load('geo/dem/glo.npy').astype(float);n0,n1=3600,3600
# 1° karo N41 E031, sol ust 42N 31E
def glo(x,z,a=t):
  x=np.atleast_1d(x);z=np.atleast_1d(z);lon=np.asarray(x)/KX+31.7485;lat=41.4375-np.asarray(z)/KZ
  return map_coordinates(a,[(42-lat)*n0-1900,(lon-31)*n1-2550],order=1,mode='nearest')
el=np.load('elev.npy')
def eud(x,z):
  x=np.atleast_1d(x);z=np.atleast_1d(z);lon=np.asarray(x)/KX+31.7485;lat=41.4375-np.asarray(z)/KZ
  return map_coordinates(el,[(lat-41.4210)/(41.4540-41.4210)*73,(lon-31.7215)/(31.7755-31.7215)*89],order=1,mode='nearest')
