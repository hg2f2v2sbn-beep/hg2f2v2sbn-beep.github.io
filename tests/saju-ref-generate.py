import warnings,json,random;warnings.filterwarnings('ignore')
from astropy.time import Time
from astropy.coordinates import get_sun, GeocentricTrueEcliptic
from astropy.utils import iers; iers.conf.auto_download=False
import numpy as np
from korean_lunar_calendar import KoreanLunarCalendar as K
def lon(jd):
    t=Time(jd,format='jd',scale='utc');return get_sun(t).transform_to(GeocentricTrueEcliptic(equinox=t)).lon.deg
def term(year,target):
    # 근사 시작: 춘분(0도) 3/20 기준 하루 0.9856도
    d0=Time(f'{year}-03-20T00:00:00',scale='utc').jd+((target-0)%360)/0.98565
    jd=d0
    for _ in range(8):
        diff=((target-lon(jd)+180)%360)-180; jd+=diff/0.98565
    return jd
out={'jie':[]}
# 절(월 시작) 12개: 소한285(1월) 입춘315 경칩345 청명15 입하45 망종75 소서105 입추135 백로165 한로195 입동225 대설255
targets=[285,315,345,15,45,75,105,135,165,195,225,255]
for y in range(1962,2050):
    if y in (1987,1988):continue
    for i,tg in enumerate(targets):
        yy=y
        jd=term(yy,tg)
        t=Time(jd,format='jd',scale='utc')+9/24
        out['jie'].append({'y':y,'tg':tg,'kst':t.iso[:19]})
random.seed(7);days=[]
c=K()
for _ in range(1500):
    y=random.randint(1901,2049);m=random.randint(1,12);d=random.randint(1,28)
    c.setSolarDate(y,m,d);g=c.getGapJaString().split()
    days.append({'y':y,'m':m,'d':d,'gapja':g})
out['days']=days
lun=[]
for _ in range(1500):
    y=random.randint(1901,2049);m=random.randint(1,12);d=random.randint(1,29)
    for leap in (False,True):
        if c.setLunarDate(y,m,d,leap):
            lun.append({'y':y,'m':m,'d':d,'leap':leap,'solar':c.SolarIsoFormat()})
out['lunar']=lun
json.dump(out,open('ref.json','w'),ensure_ascii=False)
print(len(out['jie']),len(days),len(lun),days[0],lun[0],out['jie'][1])
