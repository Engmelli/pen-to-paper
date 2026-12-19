const saffron='#e97322',sand='#ffd6a3',sky='#cfecff',apple='#218e68';
const strokes={
'0':'M30 3 Q5 -2 3 34 Q2 62 21 60 Q38 58 40 32 Q42 2 26 2',
'1':'M5 16 L23 2 L20 59 M4 59 L36 59',
'2':'M1 16 Q7 -2 25 3 Q45 10 31 28 L2 57 Q25 53 42 57',
'3':'M3 9 Q22 -3 34 5 Q46 20 14 28 Q43 24 38 42 Q35 62 10 57 L1 50',
'4':'M23 1 L0 40 L42 39 M31 16 L28 61',
'5':'M40 2 L9 3 L5 28 Q27 15 37 31 Q45 49 24 58 Q10 62 1 51',
'6':'M34 2 Q7 6 4 36 Q2 61 22 59 Q42 58 39 38 Q32 19 6 34',
'7':'M1 5 L41 2 Q22 32 13 60 M9 30 L33 29',
'8':'M26 31 Q2 26 6 11 Q14 -3 32 4 Q49 18 19 30 Q-2 39 5 53 Q17 65 36 53 Q45 40 24 30',
'9':'M36 17 Q33 -2 16 3 Q-1 10 5 27 Q16 43 36 22 Q33 53 9 59',
'+':'M3 33 L40 31 M23 12 L20 52','=':'M1 23 L41 22 M1 40 L41 39','<':'M38 8 L3 33 L38 53','>':'M4 10 L39 34 L2 54','–':'M4 32 L38 31',
'a':'M36 28 Q21 11 7 31 Q-6 60 13 58 Q28 59 36 28 L35 52 Q36 61 42 56',
'b':'M9 0 L5 57 Q10 23 28 23 Q42 21 39 40 Q34 60 8 57',
'c':'M37 27 Q23 14 9 29 Q-3 45 10 56 Q22 64 39 51',
'd':'M36 28 Q19 15 6 34 Q-1 52 10 58 Q28 62 37 25 L40 0 L35 55',
'e':'M5 42 Q37 43 37 29 Q30 14 11 29 Q-3 44 9 56 Q23 65 42 52',
's':'M38 25 Q23 17 9 25 Q0 35 24 40 Q45 47 31 55 Q15 63 3 55',
't':'M23 6 L18 45 Q16 65 37 54 M3 25 L37 24',
'x':'M4 23 L36 58 M38 23 L3 57',
'y':'M6 23 L6 42 Q9 58 25 47 L37 24 Q33 83 10 75 L2 69',
'z':'M5 25 L39 25 L3 57 L39 57',
'(':'M32 0 Q0 29 26 65',')':'M14 0 Q43 34 10 65',',':'M23 53 L14 69',
'?':'M1 14 Q8 -2 27 3 Q47 10 33 27 Q17 36 20 45 M20 57 L20 59',
'→':'M1 31 L47 30 M34 13 L49 30 L34 48','←':'M49 30 L1 31 M17 14 L1 31 L17 48','∞':'M23 33 Q2 3 1 35 Q4 59 24 33 Q48 3 48 31 Q48 60 23 33'};
const paths={};
for(let [c,d] of Object.entries(strokes)){
 let el=document.createElementNS("http://www.w3.org/2000/svg","path");el.setAttribute('d',d);
 let L=el.getTotalLength(),coords=[];for(let i=0;i<=100;i++){let {x,y}=el.getPointAtLength(L*i/100);coords.push([x,y])}paths[c]=coords;
}
function soft(a){return cl(a)*.65+.35*ease(a)}
function opacity(f,body){if(f<.001)return;local(()=>{g.globalAlpha*=cl(f);body()})}
function penTip(x,y,scale=1){
 local(()=>{g.translate(x,y);g.rotate(-.99);g.scale(scale,scale);
 poly([[2,5],[35,-9],[162,-9],[162,18],[35,19]],'#122e5020');
 poly([[0,0],[30,-12],[30,12]],'#e5c193');poly([[0,0],[12,-5],[12,5]],pen);
 rect(28,-12,128,24,'#ffbb32',5,pen,2.4);line(35,-6,135,-6,'#fff2bd',4);line(32,8,135,8,'#db8221',4);rect(137,-12,18,24,pen,3);rect(154,-11,20,22,'#ed866f',4,pen,2)})
}
function inkWidth(a){return a===' '?24:'(),'.includes(a)?31:'→←'.includes(a)?69:57}
function handwritten(s,x,y,size,color,progress=1,tip=true,maxWidth=Infinity){
 let arr=[...String(s)],span=arr.reduce((q,a)=>q+inkWidth(a),0),scale=Math.min(size/60,maxWidth/span),offset=-span/2,pt;
 local(()=>{g.translate(x,y);g.scale(scale,scale);g.translate(0,-31);
 for(let j=0;j<arr.length;j++){
 let ch=arr[j],w=inkWidth(ch),p=cl((progress*span-offset-span/2)/w);
 if(p>0&&ch!==' '){
 let X=offset+(w-41)/2,a=paths[ch];
 if(a){g.strokeStyle=color;g.lineWidth=5.75;g.beginPath();let prev;
 for(let k=0;k<=Math.round(100*p);k++){
 let [h,v]=a[k];if(!prev||Math.hypot(h-prev[0],v-prev[1])>6)g.moveTo(X+h,v);else g.lineTo(X+h,v);prev=[h,v];pt=[x+(X+h)*scale,y+(v-31)*scale]
 }g.stroke()
 }else if(p>.22)litText(ch,offset+w/2,30,78,color,w)}
 offset+=w;
 }});
 if(tip&&progress<.99&&pt)penTip(...pt,.79)
}
function scrawl(s,x,y,size,col,age,span=.65,tip=true,mw=1100){if(age>=0)handwritten(s,x,y,size,col,soft(age/span),tip,mw)}
function swish(x1,y1,x2,y2,t,c=lit,width=6,bend=0,tip=true){
 if(t<=0)return;let end;g.beginPath();g.strokeStyle=c;g.lineWidth=width;
 for(let i=0;i<=38;i++){let f=i/38*cl(t),x=mix(x1,x2,f),y=mix(y1,y2,f)+4*f*(1-f)*bend;g.lineTo(x,y);end=[x,y]}g.stroke();if(t<1&&tip)penTip(...end,.9)
}
