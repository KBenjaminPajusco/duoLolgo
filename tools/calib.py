import sys
from PIL import Image,ImageDraw
M=14870
P=dict(blue=(3821,7901),gromp=(2110,8450),wolves=(3780,6443),raptors=(7000,5400),red=(7765,4020),krugs=(8482,2705),
rblue=(11031,6990),rgromp=(12703,6443),rwolves=(11008,8386),rraptors=(7852,9562),rred=(7101,10900),rkrugs=(6317,12146),
dragon=(9866,4414),baron=(5007,10471),crabB=(10500,5170),crabT=(4400,9600),
t1=(981,10441),t2=(1512,6699),t3=(1169,4287),m1=(5846,6396),m2=(5048,4812),m3=(3651,3696),b1=(10504,1029),b2=(6919,1483),b3=(4281,1253),
T1=(4318,13875),T2=(7943,13411),T3=(10481,13650),M1=(8955,8510),M2=(9767,10113),M3=(11134,11207),B1=(13866,4505),B2=(13327,8226),B3=(13624,10572),
n=(1748,2270),n2=(2177,1807),N=(12611,13084),N2=(13052,12612))
a=Image.open('app/img/map/rift.png').convert('RGB').resize((900,900)); b=Image.open('app/img/map/base.png').convert('RGB').resize((900,900))
s=Image.new('RGB',(1800,900))
for k,i in enumerate((a,b)):
    d=ImageDraw.Draw(i)
    for n,(x,y) in P.items():
        X,Y=x/M*900,900-y/M*900; d.ellipse((X-6,Y-6,X+6,Y+6),outline=(255,0,0),width=2); d.text((X+7,Y-5),n,fill=(255,255,0) if k==0 else (200,0,0))
    s.paste(i,(k*900,0))
s.save(sys.argv[1])
